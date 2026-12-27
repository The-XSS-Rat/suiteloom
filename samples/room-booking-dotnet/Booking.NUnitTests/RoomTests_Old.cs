using NUnit.Framework;

namespace Booking.NUnitTests;

public class RoomTests_Old
{
    [Test, Category("smoke")]
    public void Test1()
    {
        var room = new Room("1", 2, 80m);
        room.Book(new Stay(new DateOnly(2026, 5, 4), new DateOnly(2026, 5, 11)), 2);
        var price = room.Book(new Stay(new DateOnly(2026, 5, 11), new DateOnly(2026, 5, 13)), 1);
        Assert.That(price, Is.EqualTo(160m));
    }

    [Test]
    public void BookingWorks()
    {
        new Room("1", 2, 80m).Book(new Stay(new DateOnly(2026, 5, 4), new DateOnly(2026, 5, 5)), 1);
    }

    [Test]
    public void testWeeklyDiscount()
    {
        var room = new Room("1", 1, 100m);
        Assert.That(room.PriceFor(new Stay(new DateOnly(2026, 3, 1), new DateOnly(2026, 3, 8))), Is.EqualTo(630m));
    }

    [Test]
    public void testNoWeeklyDiscount()
    {
        var room = new Room("1", 1, 100m);
        Assert.That(room.PriceFor(new Stay(new DateOnly(2026, 3, 1), new DateOnly(2026, 3, 7))), Is.EqualTo(600m));
    }

    [Test, Ignore("TODO fix")]
    public void Cancel()
    {
        Assert.Fail();
    }
}
