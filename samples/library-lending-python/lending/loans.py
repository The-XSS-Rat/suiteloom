"""Borrowing rules for a small public library."""

from dataclasses import dataclass, field
from datetime import date, timedelta
from decimal import Decimal

LOAN_DAYS = {"book": 21, "dvd": 7, "magazine": 3}
MAX_RENEWALS = 2
DAILY_FINE = Decimal("0.25")
MAX_FINE = Decimal("10.00")


class LoanError(Exception):
    """A loan that the library's rules do not allow."""


@dataclass
class Member:
    name: str
    junior: bool = False
    fines_owed: Decimal = Decimal("0")

    @property
    def loan_limit(self) -> int:
        return 4 if self.junior else 10


@dataclass
class Loan:
    member: Member
    barcode: str
    kind: str
    due: date
    renewals: int = 0


@dataclass
class LendingDesk:
    loans: dict[str, Loan] = field(default_factory=dict)
    holds: dict[str, list[Member]] = field(default_factory=dict)

    def borrow(self, member: Member, barcode: str, kind: str, today: date) -> Loan:
        if kind not in LOAN_DAYS:
            raise LoanError(f"{kind} items cannot be borrowed")
        if barcode in self.loans:
            raise LoanError(f"{barcode} is already on loan")
        if member.fines_owed >= MAX_FINE:
            raise LoanError("fines must be paid first")
        if self.count_for(member) >= member.loan_limit:
            raise LoanError("loan limit reached")
        queue = self.holds.get(barcode, [])
        if queue and queue[0] is not member:
            raise LoanError(f"{barcode} is on hold for another member")
        if queue:
            queue.pop(0)
        loan = Loan(member, barcode, kind, today + timedelta(days=LOAN_DAYS[kind]))
        self.loans[barcode] = loan
        return loan

    def renew(self, barcode: str, today: date) -> Loan:
        loan = self.loans[barcode]
        if self.holds.get(barcode):
            raise LoanError("another member is waiting")
        if loan.renewals >= MAX_RENEWALS:
            raise LoanError("no renewals left")
        loan.due = max(loan.due, today) + timedelta(days=LOAN_DAYS[loan.kind])
        loan.renewals += 1
        return loan

    def give_back(self, barcode: str, today: date) -> Decimal:
        loan = self.loans.pop(barcode)
        fine = fine_for(loan.due, today)
        loan.member.fines_owed += fine
        return fine

    def place_hold(self, member: Member, barcode: str) -> int:
        queue = self.holds.setdefault(barcode, [])
        if member in queue:
            raise LoanError("hold already placed")
        queue.append(member)
        return len(queue)

    def count_for(self, member: Member) -> int:
        return sum(loan.member is member for loan in self.loans.values())


def fine_for(due: date, returned: date) -> Decimal:
    days_late = max((returned - due).days, 0)
    return min(days_late * DAILY_FINE, MAX_FINE)
