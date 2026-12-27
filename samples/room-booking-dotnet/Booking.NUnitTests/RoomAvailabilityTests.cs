using NUnit.Framework;

namespace Booking.NUnitTests;

[TestFixture]
[Category("Availability")]
public class RoomAvailabilityTests
{
    private Room _room = null!;

    [SetUp]
    public void BookOneWeekInMay()
    {
        _room = new Room("204", beds: 2, nightlyRate: 80m);
        _room.Book(new Stay(new DateOnly(2026, 5, 4), new DateOnly(2026, 5, 11)), guests: 2);
    }

    [Test, Category("Smoke")]
    [Description("Guests leave in the morning and arrive in the afternoon")]
    public void New_guests_can_arrive_on_departure_day()
    {
        var next = new Stay(new DateOnly(2026, 5, 11), new DateOnly(2026, 5, 13));

        Assert.That(_room.Book(next, guests: 1), Is.EqualTo(160m));
    }

    [TestCase(1, 5, TestName = "Overlap at the start")]
    [TestCase(10, 14, TestName = "Overlap at the end")]
    [TestCase(6, 8)]
    [TestCase(1, 20)]
    public void Overlapping_stays_are_refused(int from, int to)
    {
        var stay = new Stay(new DateOnly(2026, 5, from), new DateOnly(2026, 5, to));

        Assert.Throws<InvalidOperationException>(() => _room.Book(stay, guests: 1));
    }

    [TestCaseSource(nameof(InvalidGuestCounts))]
    public void Guest_count_must_fit_the_beds(int guests)
    {
        var stay = new Stay(new DateOnly(2026, 6, 1), new DateOnly(2026, 6, 2));

        Assert.Throws<ArgumentOutOfRangeException>(() => _room.Book(stay, guests));
    }

    private static IEnumerable<int> InvalidGuestCounts() => [-1, 0, 3];

    [Test]
    [Ignore("Overbooking policy is still being discussed")]
    public void Overbooking_moves_guests_to_another_room() => Assert.Fail();
}
