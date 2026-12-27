"""Keeps loans in a SQLite file, so they survive a restart."""

import sqlite3
from contextlib import closing
from datetime import date
from pathlib import Path

from lending.loans import Loan


class LoanStore:
    def __init__(self, path: Path):
        self.path = path
        with closing(self._connect()) as db, db:
            db.execute(
                "CREATE TABLE IF NOT EXISTS loans"
                " (barcode TEXT PRIMARY KEY, member TEXT NOT NULL, kind TEXT NOT NULL, due TEXT NOT NULL)"
            )

    def save(self, loan: Loan) -> None:
        with closing(self._connect()) as db, db:
            db.execute(
                "INSERT OR REPLACE INTO loans VALUES (?, ?, ?, ?)",
                (loan.barcode, loan.member.name, loan.kind, loan.due.isoformat()),
            )

    def delete(self, barcode: str) -> None:
        with closing(self._connect()) as db, db:
            db.execute("DELETE FROM loans WHERE barcode = ?", (barcode,))

    def barcodes(self) -> list[str]:
        with closing(self._connect()) as db:
            return [row[0] for row in db.execute("SELECT barcode FROM loans ORDER BY barcode")]

    def overdue(self, today: date) -> list[str]:
        with closing(self._connect()) as db:
            rows = db.execute("SELECT barcode FROM loans WHERE due < ? ORDER BY due", (today.isoformat(),))
            return [row[0] for row in rows]

    def _connect(self) -> sqlite3.Connection:
        return sqlite3.connect(self.path)
