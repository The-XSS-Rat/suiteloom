package example.parcels.legacy;

import static org.junit.Assert.assertEquals;

import example.parcels.Parcel;
import org.junit.Ignore;
import org.junit.Test;

public class ParcelWeightTest {
    @Test
    public void acceptsTheHeaviestAllowedParcel() {
        assertEquals(30_000, new Parcel("NL87654321", 30_000).grams());
    }

    @Test(expected = IllegalArgumentException.class)
    public void refusesOneGramTooMany() {
        new Parcel("NL87654321", 30_001);
    }

    @Ignore("Pallets are handled by another system")
    @Test
    public void acceptsPallets() {
        new Parcel("NL87654321", 400_000);
    }
}
