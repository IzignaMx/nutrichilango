import importlib.util
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path

spec = importlib.util.spec_from_file_location("audit_status", Path(__file__).with_name("price-audit-status.py"))
audit_status = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit_status)

NOW = datetime(2026, 11, 29, 6, 0, tzinfo=timezone.utc)
META = {"checkedAt": "2026-11-29T05:16:19.123456+00:00", "catalogChanged": False,
        "sources": [{"source": "Profeco QQP", "status": "metadata-verified",
                     "coverageEnd": "2026-10-31", "archiveUrl": "https://datos.profeco.gob.mx/docs/qqp/2026.rar",
                     "archiveBytesReported": 74665761, "publicationEligible": False}]}
ARCHIVE = {"checkedAt": "2026-11-29T05:16:20+00:00", "status": "sample-inspected",
           "sourceUrl": META["sources"][0]["archiveUrl"], "archiveBytes": 74665761,
           "periodEnd": "2026-10-31", "catalogChanged": False, "publicationEligible": False,
           "rowsExamined": 550742, "cdmxRows": 115562, "validSyntaxRows": 115562, "rejectedRows": 0}


class StatusTest(unittest.TestCase):
    def test_cache_date_comes_from_new_metadata_not_old_archive(self):
        data = audit_status.build_status(META, {**ARCHIVE, "cacheReused": True, "checkedAt": "2026-11-28T10:00:00+00:00"}, NOW)
        self.assertEqual(data, {"schemaVersion": 1, "source": "Profeco QQP",
                                "checkedAt": "2026-11-29T05:16:19.123Z", "coverageEnd": "2026-10-31",
                                "mode": "validated-cache", "catalogChanged": False})

    def test_failed_or_inconsistent_archive_is_not_publishable(self):
        for changes in [{"status": "unavailable"}, {"periodEnd": "2026-09-30"},
                        {"rejectedRows": 1}, {"publicationEligible": True}, {"cdmxRows": 0}]:
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                audit_status.build_status(META, {**ARCHIVE, **changes}, NOW)

    def test_validate_rejects_future_dates_extra_fields_and_bad_coverage(self):
        good = audit_status.build_status(META, ARCHIVE, NOW)
        for changes in [{"checkedAt": "2027-01-01T00:00:00.000Z"},
                        {"coverageEnd": "2026-11-30"}, {"extra": "unexpected"}, {"catalogChanged": True}]:
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                audit_status.validate({**good, **changes}, NOW)

    def test_older_run_never_overwrites_newer_status(self):
        good = audit_status.build_status(META, ARCHIVE, NOW)
        old = {**good, "checkedAt": "2026-11-28T05:16:19.123Z"}
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "price-audit-status.json"
            audit_status.write_if_newer(target, good, NOW)
            audit_status.write_if_newer(target, old, NOW)
            self.assertEqual(audit_status.read_status(target, NOW), good)


if __name__ == "__main__":
    unittest.main()
