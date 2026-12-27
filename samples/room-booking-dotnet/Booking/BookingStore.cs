using System.Text.Json;

namespace Booking;

/// <summary>Keeps the stays of one room in a JSON file.</summary>
public class BookingStore(string path)
{
    public void Save(IEnumerable<Stay> stays) => File.WriteAllText(path, JsonSerializer.Serialize(stays));

    public List<Stay> Load()
    {
        if (!File.Exists(path)) return [];
        return JsonSerializer.Deserialize<List<Stay>>(File.ReadAllText(path)) ?? [];
    }

    public int RemoveStaysBefore(DateOnly day)
    {
        var stays = Load();
        var removed = stays.RemoveAll(stay => stay.Departure < day);
        Save(stays);
        return removed;
    }
}
