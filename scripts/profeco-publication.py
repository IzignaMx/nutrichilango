"""Publish the four approved exact QQP identities, not unmatched catalog estimates."""
import importlib.util
import json
import os
import re
import sys
from datetime import date, datetime, timezone
from decimal import Decimal
from pathlib import Path

def load_module(name, path):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(path))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

audit_status = load_module("audit_status", "price-audit-status.py")
reader = load_module("reader", "inspect-profeco-archive.py")
IDENTITIES = {v["id"]: (k, v["amount"], v["unit"]) for k, v in reader.MAPPED_CANDIDATES.items()}
MAX_BYTES = 8_388_608
ROW_KEYS = {"identity", "recordNumber", "product", "brand", "presentation", "amount", "unit",
            "price", "observedDate", "store", "chain", "address", "borough", "state"}

def read(path):
    with Path(path).open("rb") as stream:
        raw = stream.read(MAX_BYTES + 1)
    if not raw or len(raw) > MAX_BYTES:
        raise ValueError("Invalid publication size")
    return json.loads(raw)

def validate(data, now):
    if set(data) != {"status", "sourceUrl", "archiveSha256", "member", "memberSha256", "rows", "evidenceRun"}:
        raise ValueError("Invalid publication schema")
    status = audit_status.validate(data["status"], now)
    end = date.fromisoformat(status["coverageEnd"])
    start = end.replace(day=1 if end.day <= 15 else 16)
    if data["sourceUrl"] != f"{reader.BASE}{end.year}.rar" or data["member"] != f"{end.year}/{end.month:02d}-{end.year}_Q{1 if end.day <= 15 else 2}.csv":
        raise ValueError("Invalid publication source")
    if not all(isinstance(data[k], str) and re.fullmatch(r"[0-9a-f]{64}", data[k]) for k in ("archiveSha256", "memberSha256")):
        raise ValueError("Invalid archive hashes")
    if type(data["evidenceRun"]) is not int or data["evidenceRun"] <= 0:
        raise ValueError("Invalid evidence run")
    rows = data["rows"]
    if not isinstance(rows, list) or not 0 < len(rows) <= 4 * reader.MAX_MAPPED_ROWS:
        raise ValueError("Invalid publication rows")
    keys, numbers, identities = set(), set(), set()
    for row in rows:
        if not isinstance(row, dict) or set(row) != ROW_KEYS or row["identity"] not in IDENTITIES:
            raise ValueError("Invalid mapped identity")
        identity, amount, unit = IDENTITIES[row["identity"]]
        if tuple(row[k] for k in ("product", "brand", "presentation")) != identity or row["amount"] != amount or row["unit"] != unit:
            raise ValueError("Invalid mapped presentation")
        if not all(isinstance(row[k], str) and 0 < len(row[k].strip()) <= 512 for k in ("store", "chain", "address", "borough", "state")) or reader.normalize(row["state"]) not in {"CIUDAD DE MEXICO", "DISTRITO FEDERAL"}:
            raise ValueError("Invalid establishment")
        observed = date.fromisoformat(row["observedDate"])
        price = Decimal(str(row["price"]))
        if not start <= observed <= end or not price.is_finite() or not 0 < price < Decimal("1000000000") or price.as_tuple().exponent < -2:
            raise ValueError("Invalid observation")
        n = row["recordNumber"]
        key = tuple(row[k] for k in ("identity", "chain", "store", "address", "borough", "state", "observedDate"))
        if type(n) is not int or not 2 <= n <= reader.MAX_PERIOD_ROWS + 1 or n in numbers or key in keys:
            raise ValueError("Duplicate or invalid record")
        keys.add(key)
        numbers.add(n)
        identities.add(row["identity"])
    if identities != set(IDENTITIES):
        raise ValueError("Incomplete approved identities")
    return data

def same_archive(data, archive):
    return all(data[k] == archive[k] for k in ("sourceUrl", "archiveSha256", "member", "memberSha256"))

def build(metadata, archive, previous, now, evidence_run):
    status = audit_status.build_status(metadata, archive, now)
    source = metadata["sources"][0]
    if source.get("coverageStatus") != "within-review-window":
        raise ValueError("Stale source coverage")
    if archive.get("cacheReused") is True:
        if previous is None or not same_archive(validate(previous, now), archive):
            raise ValueError("Cache has no matching published observations")
        return validate({**previous, "status": status}, now)
    rows = []
    for identity, (raw_identity, amount, unit) in IDENTITIES.items():
        summary = archive["mappedCandidateAudit"][identity]
        records = archive["mappedCandidateEvidence"][identity]
        if summary["conflictedGroups"] or summary["missingStoreIdentity"] or summary["invalidPricePrecision"] or summary["unconflictedGroups"] != len(records):
            raise ValueError("Incomplete or conflicting mapped evidence")
        for record in records:
            fields = record["rawFields"]
            if reader.parse_observation_date(fields["fecha_registro"]).isoformat() != record["observedDate"]:
                raise ValueError("Inconsistent observation date")
            price = Decimal(fields["precio"])
            if not price.is_finite() or price.as_tuple().exponent < -2:
                raise ValueError("Invalid price precision")
            rows.append(dict(identity=identity, recordNumber=record["recordNumber"], product=fields["producto"],
                             brand=fields["marca"], presentation=fields["presentacion"], amount=amount, unit=unit,
                             price=float(price), observedDate=record["observedDate"], store=fields["nombre_comercial"],
                             chain=fields["cadena_comercial"], address=fields["direccion"], borough=fields["municipio"], state=fields["estado"]))
    result = {k: archive[k] for k in ("sourceUrl", "archiveSha256", "member", "memberSha256")}
    return validate({**result, "status": status, "rows": rows, "evidenceRun": evidence_run}, now)

def write(path, data):
    raw = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    if len(raw.encode()) > MAX_BYTES:
        raise ValueError("Publication exceeds size cap")
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(raw, encoding="utf-8")

def main(args):
    now = datetime.now(timezone.utc)
    mode, *paths = args
    if mode == "validate":
        validate(read(paths[0]), now)
    elif mode == "reuse":
        data, archive = map(read, paths)
        if not same_archive(validate(data, now), archive):
            raise ValueError("Prior publication doesn't match cache")
    elif mode == "create":
        metadata, archive, previous, target = paths
        report = read(archive)
        old = read(previous) if report.get("cacheReused") is True else None
        write(target, build(read(metadata), report, old, now, int(os.environ['GITHUB_RUN_ID'])))
    elif mode == "update":
        candidate, target = paths
        data = validate(read(candidate), now)
        path = Path(target)
        if path.exists():
            old = validate(read(path), now)
            if old["status"]["checkedAt"] >= data["status"]["checkedAt"]:
                return
            if old["status"]["coverageEnd"] > data["status"]["coverageEnd"]:
                raise ValueError("Coverage regressed")
        write(path, data)
    else:
        raise ValueError("Unknown publication operation")

if __name__ == "__main__":
    main(sys.argv[1:])
