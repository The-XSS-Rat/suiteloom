import pytest

from lending.loans import LoanError, Member


@pytest.mark.slow
def test_adult_limit_is_ten(desk, today):
    member = Member("Adult Test")
    for n in range(10):
        desk.borrow(member, f"BK-{n}", "book", today)
    with pytest.raises(LoanError):
        desk.borrow(member, "BK-11", "book", today)
