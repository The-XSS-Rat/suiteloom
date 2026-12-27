from datetime import timedelta
from decimal import Decimal

import pytest

from lending.catalogue import is_valid_isbn13, search
from lending.loans import LendingDesk, Member, fine_for


def test_it_works(desk, adult, today):
    desk.borrow(adult, "BK-1", "book", today)


def test_temp():
    print(LendingDesk())


@pytest.mark.sanity
def test_isbn():
    assert is_valid_isbn13("978-0-00-000000-2")
    assert not is_valid_isbn13("978-0-00-000000-3")


@pytest.mark.catalog
def test_searchCatalogue():
    books = [{"title": "The Paper Lighthouse", "author": "Mila Notreal"}]
    assert search(books, "lighthouse") == books


def test_renewal_is_free(today):
    # was about renewals once
    assert fine_for(today, today + timedelta(days=400)) == Decimal("10.00")


def test_LIB_482_junior_limit(desk, today):
    member = Member("Junior", junior=True)
    for n in range(4):
        desk.borrow(member, str(n), "book", today)
    assert desk.count_for(member) == 4


# def test_member_card_expiry():
#     assert Member("x").card_expires == date(2022, 1, 1)
