using Xunit;

namespace Booking.XunitTests;

public class MiscTests
{
    [Fact]
    [Trait("category", "smoke")]
    public void seven_nights_630()
    {
        var room = new Room("101", 1, 100m);
        Assert.Equal(630m, room.PriceFor(new Stay(new DateOnly(2026, 3, 1), new DateOnly(2026, 3, 8))));
    }

    [Fact]
    public void Overlap_IsRefused_NEW()
    {
        var room = new Room("204", 2, 80m);
        room.Book(new Stay(new DateOnly(2026, 5, 4), new DateOnly(2026, 5, 11)), 2);
        Assert.Throws<InvalidOperationException>(
            () => room.Book(new Stay(new DateOnly(2026, 5, 6), new DateOnly(2026, 5, 8)), 1));
    }
}
