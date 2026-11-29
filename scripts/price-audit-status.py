"""Produce and preserve a minimal public audit status, never price observations."""
import json
import re
import sys
from datetime import date, datetime, timezone
from pathlib import Path

KEYS = {"schemaVersion", "source", "checkedAt", "coverageEnd", "mode", "catalogChanged"}
MAX_BYTES = 4096


def utc_timestamp(value):
    try:
        parsed = datetime.fromisoformat(value)
    except (TypeError, ValueError) as error:
        raise ValueError("Invalid audit time") from error
    if parsed.tzinfo != timezone.utc:
        raise ValueError("Audit time must be UTC")
    return parsed


def validate(data, now):
    if not isinstance(data, dict) or set(data) != KEYS or type(data["schemaVersion"]) is not int or data["schemaVersion"] != 1:
        raise ValueError("Invalid public status schema")
    if data["source"] != "Profeco QQP" or data["mode"] not in ("live", "validated-cache") or data["catalogChanged"] is not False:
        raise ValueError("Invalid public status content")
    if not isinstance(data["checkedAt"], str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z", data["checkedAt"]):
        raise ValueError("Invalid public time format")
    checked = utc_timestamp(data["checkedAt"])
    if not isinstance(data["coverageEnd"], str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", data["coverageEnd"]):
        raise ValueError("Invalid public coverage")
    if date.fromisoformat(data["coverageEnd"]) > checked.date() or checked > now:
        raise ValueError("Future audit or coverage")
    return data


def build_status(metadata, archive, now):
    if metadata.get("catalogChanged") is not False or not isinstance(metadata.get("sources"), list) or len(metadata["sources"]) != 1:
        raise ValueError("Invalid metadata report")
    source = metadata["sources"][0]
    checked = utc_timestamp(metadata["checkedAt"])
    archive_checked = utc_timestamp(archive["checkedAt"])
    reused = archive.get("cacheReused") is True
    if (source.get("source") != "Profeco QQP" or source.get("status") != "metadata-verified"
            or source.get("publicationEligible") is not False or archive.get("status") != "sample-inspected"
            or archive.get("catalogChanged") is not False or archive.get("publicationEligible") is not False
            or archive.get("periodEnd") != source.get("coverageEnd")
            or archive.get("sourceUrl") != source.get("archiveUrl")
            or archive.get("archiveBytes") != source.get("archiveBytesReported")
            or archive_checked > now or (not reused and archive_checked < checked)):
        raise ValueError("Unverified or inconsistent audit")
    counts = [archive.get(key) for key in ("rowsExamined", "cdmxRows", "validSyntaxRows", "rejectedRows")]
    if not all(type(value) is int for value in counts) or not 0 < counts[1] == counts[2] <= counts[0] <= 1_500_000 or counts[3] != 0:
        raise ValueError("Audit contains rejected or missing local rows")
    return validate({"schemaVersion": 1, "source": "Profeco QQP",
                     "checkedAt": checked.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
                     "coverageEnd": source["coverageEnd"],
                     "mode": "validated-cache" if reused else "live", "catalogChanged": False}, now)


def read_status(path, now):
    with Path(path).open("rb") as stream:
        raw = stream.read(MAX_BYTES + 1)
    if not raw or len(raw) > MAX_BYTES:
        raise ValueError("Empty or oversized public status")
    return validate(json.loads(raw), now)


def write_if_newer(path, candidate, now):
    path = Path(path)
    validate(candidate, now)
    if path.exists() and read_status(path, now)["checkedAt"] >= candidate["checkedAt"]:
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(candidate, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return True


def main(args):
    now = datetime.now(timezone.utc)
    mode, *paths = args
    if mode == "create":
        metadata, archive, output = map(Path, paths)
        data = build_status(json.loads(metadata.read_text()), json.loads(archive.read_text()), now)
        write_if_newer(output, data, now)
    elif mode == "update":
        candidate, target = paths
        write_if_newer(target, read_status(candidate, now), now)
    elif mode == "validate":
        read_status(paths[0], now)
    else:
        raise ValueError("Unknown status operation")


if __name__ == "__main__":
    main(sys.argv[1:])
