from datetime import date, timedelta
from decimal import Decimal

import pytest

from lending.loans import LoanError, Member, fine_for


@pytest.mark.smoke_test
def test_borrowed_book_is_due_in_three_weeks(desk, adult, today):
    """The due date is what gets printed on the member's receipt."""
    loan = desk.borrow(adult, "BK-1001", "book", today)

    assert loan.due == date(2026, 3, 23)
    assert desk.count_for(adult) == 1


class TestBorrowingLimits:
    def test_item_already_on_loan(self, desk, adult, junior, today):
        desk.borrow(adult, "BK-1001", "book", today)

        with pytest.raises(LoanError, match="already on loan"):
            desk.borrow(junior, "BK-1001", "book", today)

    @pytest.mark.fine
    def test_unpaid_fines_block_new_loans_v2(self, desk, today):
        member = Member("Ravi Placeholder", fines_owed=Decimal("12.50"))

        with pytest.raises(LoanError, match="fines"):
            desk.borrow(member, "BK-1002", "book", today)


@pytest.mark.fines
def test_fine_just_below_the_cap(today):
    assert fine_for(today, today + timedelta(days=39)) == Decimal("9.75")


@pytest.mark.fines
def test_fine_exactly_at_the_cap(today):
    assert fine_for(today, today + timedelta(days=40)) == Decimal("10.00")
