from datetime import date

import pytest

from lending.loans import LendingDesk, Member


@pytest.fixture
def today():
    return date(2026, 3, 2)


@pytest.fixture
def desk():
    return LendingDesk()


@pytest.fixture
def adult():
    return Member("Amara Fictional")


@pytest.fixture
def junior():
    return Member("Teo Invented", junior=True)
