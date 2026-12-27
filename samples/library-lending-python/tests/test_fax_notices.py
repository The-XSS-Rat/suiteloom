"""Overdue notices by fax."""

import pytest

fax = pytest.importorskip("lending.fax", reason="fax support was removed")


@pytest.mark.smoke
def test_overdue_notice_is_faxed(adult):
    assert fax.send_notice(adult, number="000-0000") == "queued"


def test_fax_is_retried_when_line_is_busy(adult):
    assert fax.send_notice(adult, number="busy").attempts == 3


def test_no_fax_number(adult):
    with pytest.raises(ValueError):
        fax.send_notice(adult, number="")
