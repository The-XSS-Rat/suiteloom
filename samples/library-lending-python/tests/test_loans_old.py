# TODO: merge into unit/test_loans.py
from datetime import date, timedelta
from decimal import Decimal

import pytest

from lending.loans import LendingDesk, LoanError, Member, fine_for


class TestLoans:
    def setup_method(self):
        self.d = LendingDesk()
        self.m = Member("Test Test")

    @pytest.mark.Smoke
    def test1(self):
        l = self.d.borrow(self.m, "123", "book", date(2021, 6, 1))
        assert l.due == date(2021, 6, 22)
        assert self.d.count_for(self.m) == 1

    def test2(self):
        self.d.borrow(self.m, "123", "book", date(2021, 6, 1))
        with pytest.raises(LoanError):
            self.d.borrow(Member("Other"), "123", "book", date(2021, 6, 1))

    @pytest.mark.P1
    def testBorrowDVD(self):
        l = self.d.borrow(self.m, "123", "dvd", date(2021, 6, 1))
        assert l.due == date(2021, 6, 8)

    @pytest.mark.p1
    def test_borrow_dvd_2(self):
        l = self.d.borrow(self.m, "124", "dvd", date(2021, 6, 1))
        assert l.due == date(2021, 6, 8)

    # flaky?? works on my machine
    @pytest.mark.skip(reason="temporarily disabled 2021-09-14")
    def test_renew(self):
        self.d.borrow(self.m, "123", "book", date(2021, 6, 1))
        assert self.d.renew("123", date(2021, 6, 1)).renewals == 1

    @pytest.mark.skip
    def test_renew_twice(self):
        self.d.borrow(self.m, "123", "book", date(2021, 6, 1))
        self.d.renew("123", date(2021, 6, 1))
        assert self.d.renew("123", date(2021, 6, 1)).renewals == 2


def test_fines():
    assert fine_for(date(2021, 6, 1), date(2021, 6, 1) + timedelta(days=400)) == Decimal("10.00")
