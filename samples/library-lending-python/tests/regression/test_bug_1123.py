"""BUG-1123: fine was 100.00 for a book returned a year late."""

from datetime import date
from decimal import Decimal

import pytest

from lending.loans import fine_for


@pytest.mark.regression
def test_bug_1123():
    assert fine_for(date(2020, 1, 1), date(2021, 2, 4)) == Decimal("10.00")


@pytest.mark.regression
@pytest.mark.skip(reason="re-enable after release 3.2")
def test_bug_1123_negative():
    assert fine_for(date(2020, 1, 2), date(2020, 1, 1)) == 0
