# SPDX-License-Identifier: AGPL-3.0-or-later
"""QA-only checker for a synthetic Android speech timing CSV.

Acceptance timestamps must be recorded from a physical tap and audible onset
using the same clock; a TTS API callback is not an acceptable timestamp source.

This tool performs no device measurement and never establishes a real-hardware
PASS. It evaluates only the supplied timing values.
"""

import argparse
import csv
import re
import sys
from decimal import Decimal
from itertools import islice
from pathlib import Path


EXPECTED_HEADER = ["sample_id", "activation_ms", "audible_onset_ms"]
EXPECTED_IDS = set(range(1, 21))
TIME_PATTERN = re.compile(r"[0-9]{1,12}(?:\.[0-9]{1,3})?")
ID_PATTERN = re.compile(r"[0-9]{1,2}")
P95_THRESHOLD_MS = Decimal("800")


class ValidationError(Exception):
    """Raised when the CSV cannot be evaluated safely."""


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Evaluate the synthetic Android speech timing acceptance rule.",
        allow_abbrev=False,
    )
    parser.add_argument("csv_path", help="Path to the synthetic timing CSV")
    return parser.parse_args()


def parse_time(value: str, field_name: str, row_number: int) -> Decimal:
    text = value.strip()
    if not TIME_PATTERN.fullmatch(text):
        raise ValidationError(
            f"invalid {field_name} at CSV row {row_number}: "
            "expected an unsigned decimal with at most 12 integer digits "
            "and 3 fractional digits"
        )
    return Decimal(text)


def parse_sample_id(value: str, row_number: int) -> int:
    if not ID_PATTERN.fullmatch(value):
        raise ValidationError(f"non-integer sample ID at CSV row {row_number}")

    sample_id = int(value)
    if sample_id not in EXPECTED_IDS:
        raise ValidationError(f"unknown sample ID at CSV row {row_number}")
    return sample_id


def read_rows(csv_path: Path) -> list[list[str]]:
    try:
        with csv_path.open("r", encoding="utf-8", newline="") as source:
            reader = csv.reader(source, strict=True)
            # Read at most one row beyond the expected header and sample set.
            rows = list(islice(reader, len(EXPECTED_IDS) + 2))
    except csv.Error as exc:
        raise ValidationError(f"malformed CSV: {exc}") from exc
    except UnicodeError as exc:
        raise ValidationError("CSV must be valid UTF-8") from exc
    except OSError as exc:
        raise ValidationError("cannot read the supplied CSV") from exc

    if len(rows) > len(EXPECTED_IDS) + 1:
        raise ValidationError("too many sample rows; expected exactly 20")

    if not rows:
        raise ValidationError("missing CSV header")

    if rows[0] != EXPECTED_HEADER:
        raise ValidationError(
            "CSV header must be exactly: sample_id,activation_ms,audible_onset_ms"
        )

    for row_number, row in enumerate(rows[1:], start=2):
        if len(row) != 3:
            raise ValidationError(
                f"CSV row {row_number} must contain exactly 3 columns"
            )

    return rows[1:]


def validate_ids(rows: list[list[str]]) -> None:
    seen: set[int] = set()

    for row_number, row in enumerate(rows, start=2):
        sample_id = parse_sample_id(row[0], row_number)
        if sample_id in seen:
            raise ValidationError(f"duplicate sample ID at CSV row {row_number}")
        seen.add(sample_id)

    missing = sorted(EXPECTED_IDS - seen)
    if missing:
        raise ValidationError(
            "missing sample IDs: " + ", ".join(str(value) for value in missing)
        )


def calculate_latencies(
    rows: list[list[str]],
) -> tuple[list[Decimal], list[int]]:
    latencies: list[Decimal] = []
    failed_sample_ids: list[int] = []

    for row_number, row in enumerate(rows, start=2):
        sample_id = parse_sample_id(row[0], row_number)
        activation_ms = parse_time(row[1], "activation_ms", row_number)
        onset_text = row[2].strip()

        if not onset_text:
            failed_sample_ids.append(sample_id)
            continue

        audible_onset_ms = parse_time(
            onset_text, "audible_onset_ms", row_number
        )
        if audible_onset_ms < activation_ms:
            raise ValidationError(
                f"audible onset precedes activation at CSV row {row_number}"
            )

        latencies.append(audible_onset_ms - activation_ms)

    return latencies, failed_sample_ids


def format_decimal(value: Decimal) -> str:
    text = format(value, "f")
    if "." in text:
        text = text.rstrip("0").rstrip(".")
    return text


def report_failure(failed_sample_ids: list[int]) -> int:
    identifiers = ", ".join(str(value) for value in sorted(failed_sample_ids))
    print(f"FAIL: missing audible onset for sample IDs: {identifiers}")
    return 1


def report_result(latencies: list[Decimal]) -> int:
    ordered = sorted(latencies)

    # With exactly 20 samples, nearest-rank p95 is the 19th sorted value.
    p95 = ordered[18]
    maximum = ordered[-1]
    passed = p95 <= P95_THRESHOLD_MS
    status = "PASS" if passed else "FAIL"

    print(
        f"{status}: p95={format_decimal(p95)} ms; "
        f"max={format_decimal(maximum)} ms"
    )
    return 0 if passed else 1


def main() -> int:
    args = parse_args()

    try:
        rows = read_rows(Path(args.csv_path))
        validate_ids(rows)
        latencies, failed_sample_ids = calculate_latencies(rows)
    except ValidationError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2

    if failed_sample_ids:
        return report_failure(failed_sample_ids)

    return report_result(latencies)


if __name__ == "__main__":
    sys.exit(main())
