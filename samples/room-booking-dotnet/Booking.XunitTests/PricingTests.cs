using Xunit;

namespace Booking.XunitTests;

[Trait("Category", "Pricing")]
public class PricingTests
{
    private readonly Room _room = new("101", beds: 1, nightlyRate: 100m);

    private static Stay Nights(int count) => new(new DateOnly(2026, 3, 1), new DateOnly(2026, 3, 1).AddDays(count));

    [Theory]
    [InlineData(1, 100)]
    [InlineData(6, 600)]
    [InlineData(7, 630)]
    [InlineData(14, 1260)]
    public void Price_includes_the_weekly_discount(int nights, decimal expected)
    {
        Assert.Equal(expected, _room.PriceFor(Nights(nights)));
    }

    [Fact(DisplayName = "A stay of zero nights is refused")]
    public void Zero_nights()
    {
        Assert.Throws<ArgumentException>(() => _room.Book(Nights(0), guests: 1));
    }

    [Fact(Skip = "Needs the tourist tax table for 2027")]
    public void Tourist_tax_is_added_per_guest()
    {
    }

    public class SeasonalRates
    {
        public static TheoryData<int, decimal> Seasons => new() { { 1, 100m }, { 3, 300m } };

        [Theory]
        [MemberData(nameof(Seasons))]
        [Trait("Category", "Slow")]
        public void Rate_is_flat_until_seasons_exist(int nights, decimal expected)
        {
            var room = new Room("102", beds: 1, nightlyRate: 100m);
            Assert.Equal(expected, room.PriceFor(Nights(nights)));
        }
    }
}
