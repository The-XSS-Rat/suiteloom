namespace Booking;

public record Stay(DateOnly Arrival, DateOnly Departure)
{
    public int Nights => Departure.DayNumber - Arrival.DayNumber;

    public bool Overlaps(Stay other) => Arrival < other.Departure && other.Arrival < Departure;
}

public class Room(string number, int beds, decimal nightlyRate)
{
    private readonly List<Stay> _stays = [];

    public string Number { get; } = number;
    public int Beds { get; } = beds;

    public IReadOnlyList<Stay> Stays => _stays;

    public bool IsFree(Stay stay) => !_stays.Any(stay.Overlaps);

    public decimal Book(Stay stay, int guests)
    {
        if (stay.Nights < 1) throw new ArgumentException("A stay is at least one night");
        if (guests < 1 || guests > Beds) throw new ArgumentOutOfRangeException(nameof(guests));
        if (_stays.Any(stay.Overlaps)) throw new InvalidOperationException($"Room {Number} is taken");
        _stays.Add(stay);
        return PriceFor(stay);
    }

    /// <summary>Seven nights or more get 10% off.</summary>
    public decimal PriceFor(Stay stay)
    {
        var price = stay.Nights * nightlyRate;
        return stay.Nights >= 7 ? price * 0.9m : price;
    }
}
