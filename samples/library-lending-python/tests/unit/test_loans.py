from datetime import date, timedelta
from decimal import Decimal

import pytest

from lending.loans import LoanError, Member, fine_for


@pytest.mark.smoke
def test_borrowed_book_is_due_in_three_weeks(desk, adult, today):
    """The due date is what gets printed on the member's receipt."""
    loan = desk.borrow(adult, "BK-1001", "book", today)

    assert loan.due == date(2026, 3, 23)
    assert desk.count_for(adult) == 1


@pytest.mark.parametrize(
    ("kind", "days"),
    [
        ("book", 21),
        ("dvd", 7),
        pytest.param("magazine", 3, id="short loan"),
    ],
)
def test_loan_period_depends_on_item_kind(desk, adult, today, kind, days):
    loan = desk.borrow(adult, "X-1", kind, today)

    assert loan.due - today == timedelta(days=days)


class TestBorrowingLimits:
    """Reasons the desk refuses a loan."""

    def test_item_already_on_loan(self, desk, adult, junior, today):
        desk.borrow(adult, "BK-1001", "book", today)

        with pytest.raises(LoanError, match="already on loan"):
            desk.borrow(junior, "BK-1001", "book", today)

    @pytest.mark.parametrize("junior, limit", [(True, 4), (False, 10)])
    def test_member_cannot_exceed_loan_limit(self, desk, today, junior, limit):
        member = Member("Noor Madeup", junior=junior)
        for number in range(limit):
            desk.borrow(member, f"BK-{number}", "book", today)

        with pytest.raises(LoanError, match="loan limit"):
            desk.borrow(member, "BK-one-more", "book", today)

    @pytest.mark.fines
    def test_unpaid_fines_block_new_loans(self, desk, today):
        member = Member("Ravi Placeholder", fines_owed=Decimal("10.00"))

        with pytest.raises(LoanError, match="fines"):
            desk.borrow(member, "BK-1001", "book", today)

    def test_reference_books_stay_in_the_library(self, desk, adult, today):
        with pytest.raises(LoanError, match="cannot be borrowed"):
            desk.borrow(adult, "RF-7", "reference", today)


class TestRenewals:
    def test_renewal_extends_from_the_due_date(self, desk, adult, today):
        first_due = desk.borrow(adult, "DV-3", "dvd", today).due

        assert desk.renew("DV-3", today).due == first_due + timedelta(days=7)

    def test_third_renewal_is_refused(self, desk, adult, today):
        desk.borrow(adult, "DV-3", "dvd", today)
        desk.renew("DV-3", today)
        desk.renew("DV-3", today)

        with pytest.raises(LoanError, match="no renewals left"):
            desk.renew("DV-3", today)

    class TestWithWaitingMember:
        def test_hold_prevents_renewal(self, desk, adult, junior, today):
            desk.borrow(adult, "BK-1001", "book", today)
            desk.place_hold(junior, "BK-1001")

            with pytest.raises(LoanError, match="waiting"):
                desk.renew("BK-1001", today)


@pytest.mark.fines
@pytest.mark.parametrize("days_late", [0, -5])
@pytest.mark.parametrize("due", [date(2026, 2, 28), date(2026, 12, 31)])
def test_no_fine_when_returned_in_time(due, days_late):
    assert fine_for(due, due + timedelta(days=days_late)) == 0


@pytest.mark.fines
def test_fine_is_capped(today):
    assert fine_for(today, today + timedelta(days=400)) == Decimal("10.00")


@pytest.mark.skip(reason="Waiting for the library to decide on a grace period")
def test_first_day_late_is_free(today):
    assert fine_for(today, today + timedelta(days=1)) == 0
