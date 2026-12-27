"""Loads the catalogue and searches it."""

import csv
from pathlib import Path


def is_valid_isbn13(isbn: str) -> bool:
    digits = isbn.replace("-", "")
    if len(digits) != 13 or not digits.isdigit():
        return False
    return sum(int(d) * (3 if i % 2 else 1) for i, d in enumerate(digits)) % 10 == 0


def load_catalogue(path: Path) -> list[dict[str, str]]:
    with path.open(newline="", encoding="utf-8") as handle:
        rows = list(csv.DictReader(handle))
    for number, row in enumerate(rows, start=2):
        if not is_valid_isbn13(row["isbn"]):
            raise ValueError(f"line {number}: invalid ISBN {row['isbn']}")
    return rows


def search(catalogue: list[dict[str, str]], words: str) -> list[dict[str, str]]:
    wanted = words.casefold().split()
    return [
        row for row in catalogue
        if all(word in f"{row['title']} {row['author']}".casefold() for word in wanted)
    ]
