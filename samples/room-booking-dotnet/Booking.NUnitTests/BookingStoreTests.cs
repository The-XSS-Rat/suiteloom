using NUnit.Framework;

namespace Booking.NUnitTests;

[Category("Integration")]
public class BookingStoreTests
{
    [Test]
    public void Stays_are_read_back_from_disk()
    {
        var path = Path.GetTempFileName();
        try
        {
            var stay = new Stay(new DateOnly(2026, 5, 4), new DateOnly(2026, 5, 11));
            new BookingStore(path).Save([stay]);

            Assert.That(new BookingStore(path).Load(), Is.EqualTo(new[] { stay }));
        }
        finally
        {
            File.Delete(path);
        }
    }
}
