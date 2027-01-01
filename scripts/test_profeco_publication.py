import copy
import importlib.util
import json
import unittest
from pathlib import Path
from test_price_audit_status import META, ARCHIVE, NOW

spec = importlib.util.spec_from_file_location("publication", Path(__file__).with_name("profeco-publication.py"))
publication = importlib.util.module_from_spec(spec)
spec.loader.exec_module(publication)

SEED = json.loads((Path(__file__).parent.parent / "src/data/prices/profeco-observations.json").read_text())
META = copy.deepcopy(META)
META["sources"][0]["coverageStatus"] = "within-review-window"
ARCHIVE = {**ARCHIVE, **{k: SEED[k] for k in ("sourceUrl", "archiveSha256", "member", "memberSha256")},
           "mappedCandidateAudit": {}, "mappedCandidateEvidence": {}}
for identity in publication.IDENTITIES:
    rows = [row for row in SEED["rows"] if row["identity"] == identity]
    ARCHIVE["mappedCandidateAudit"][identity] = {"conflictedGroups": 0, "missingStoreIdentity": 0,
                                                  "invalidPricePrecision": 0, "unconflictedGroups": len(rows)}
    ARCHIVE["mappedCandidateEvidence"][identity] = [
        {"recordNumber": row["recordNumber"], "observedDate": row["observedDate"],
         "rawFields": dict(producto=row["product"], marca=row["brand"], presentacion=row["presentation"],
                           precio=str(row["price"]), fecha_registro=row["observedDate"], nombre_comercial=row["store"],
                           cadena_comercial=row["chain"], direccion=row["address"], municipio=row["borough"], estado=row["state"])}
        for row in rows
    ]

class PublicationTest(unittest.TestCase):
    def test_live_exact_and_cached_republish_same_rows(self):
        data = publication.build(META, ARCHIVE, None, NOW, 123)
        self.assertEqual(data["rows"], SEED["rows"])
        new_meta = {**META, "checkedAt": "2026-11-29T05:17:19.123456+00:00"}
        reused = publication.build(new_meta, {**ARCHIVE, "cacheReused": True}, data, NOW, 124)
        self.assertEqual(reused["rows"], data["rows"])
        self.assertEqual(reused["evidenceRun"], 123)
        self.assertEqual(reused["status"]["checkedAt"], "2026-11-29T05:17:19.123Z")

    def test_stale_source_blocks_live_and_cache_without_refreshing_history(self):
        previous = publication.build(META, ARCHIVE, None, NOW, 123)
        original = copy.deepcopy(previous)
        now = NOW.replace(month=12, day=28)
        source = {**META["sources"][0], "coverageStatus": "review-stale", "coverageAgeDays": 58,
                  "coverageReviewThresholdDays": 45, "publisherUpdatedDate": "2026-11-25"}
        metadata = {**META, "checkedAt": now.isoformat(), "sources": [source]}
        for cached in (False, True):
            archive = {**ARCHIVE, "cacheReused": True} if cached else {**ARCHIVE, "checkedAt": now.isoformat()}
            with self.subTest(cached=cached), self.assertRaisesRegex(ValueError, "Stale source coverage"):
                publication.build(metadata, archive, previous, now, 124)
            self.assertEqual(previous, original)

    def test_missing_conflicting_or_invalid_evidence_fails_closed(self):
        for change in ("conflict", "missing", "duplicate", "wrong-presentation"):
            bad = copy.deepcopy(ARCHIVE)
            identity = next(iter(publication.IDENTITIES))
            if change == "conflict":
                bad["mappedCandidateAudit"][identity]["conflictedGroups"] = 1
            elif change == "missing":
                bad["mappedCandidateEvidence"][identity].pop()
            elif change == "duplicate":
                bad["mappedCandidateEvidence"][identity][1] = bad["mappedCandidateEvidence"][identity][0]
            else:
                bad["mappedCandidateEvidence"][identity][0]["rawFields"]["presentacion"] = "500 ml"
            with self.subTest(change=change), self.assertRaises(ValueError):
                publication.build(META, bad, None, NOW, 123)

    def test_cache_without_same_archive_rejected(self):
        data = publication.build(META, ARCHIVE, None, NOW, 123)
        with self.assertRaises(ValueError):
            publication.build(META, {**ARCHIVE, "cacheReused": True, "archiveSha256": "a" * 64}, data, NOW, 124)
        with self.assertRaises(ValueError):
            publication.build(META, {**ARCHIVE, "cacheReused": True}, None, NOW, 124)
