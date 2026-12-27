import unittest
from datetime import date

from lending.loans import LendingDesk, LoanError, Member


class DeskTestCase(unittest.TestCase):
    """Shared set-up for tests that need a desk and two members."""

    def setUp(self):
        self.today = date(2026, 3, 2)
        self.desk = LendingDesk()
        self.first = Member("Ines Example")
        self.second = Member("Kofi Sample")


class HoldQueueTest(DeskTestCase):
    def test_members_queue_in_order(self):
        """Holds are served first come, first served."""
        self.assertEqual(self.desk.place_hold(self.first, "BK-9"), 1)
        self.assertEqual(self.desk.place_hold(self.second, "BK-9"), 2)

    def test_same_member_cannot_queue_twice(self):
        self.desk.place_hold(self.first, "BK-9")
        with self.assertRaisesRegex(LoanError, "already placed"):
            self.desk.place_hold(self.first, "BK-9")

    def test_held_item_goes_to_the_next_in_line(self):
        self.desk.place_hold(self.first, "BK-9")
        with self.assertRaises(LoanError):
            self.desk.borrow(self.second, "BK-9", "book", self.today)

        self.desk.borrow(self.first, "BK-9", "book", self.today)
        self.assertEqual(self.desk.holds["BK-9"], [])

    @unittest.skip("Hold expiry is not built yet")
    def test_uncollected_hold_expires_after_a_week(self):
        self.fail("not implemented")


if __name__ == "__main__":
    unittest.main()
