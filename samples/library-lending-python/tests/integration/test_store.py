import pytest

from lending.loans import LendingDesk, Member
from lending.store import LoanStore


@pytest.mark.integration
def test_loans_survive_a_restart(tmp_path, desk, adult, today):
    LoanStore(tmp_path / "loans.db").save(desk.borrow(adult, "BK-1001", "book", today))

    assert LoanStore(tmp_path / "loans.db").barcodes() == ["BK-1001"]


@pytest.mark.db
def test_delete(tmp_path, today):
    store = LoanStore(tmp_path / "loans.db")
    store.save(LendingDesk().borrow(Member("Test"), "1", "book", today))
    store.delete("1")
    assert store.barcodes() == []
