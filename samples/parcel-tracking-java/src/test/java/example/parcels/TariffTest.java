package example.parcels;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

@Tag("pricing")
class TariffTest {
    @ParameterizedTest(name = "{0} g, express {1}: {2} cents")
    @CsvSource({
        "1,     false, 550",
        "1000,  false, 550",
        "1001,  false, 790",
        "10000, true,  1785",
        "30000, true,  2835",
    })
    void pricePerWeightBand(int grams, boolean express, int cents) {
        assertEquals(cents, Tariff.priceCents(grams, express));
    }

    @RepeatedTest(5)
    void expressAlwaysCostsMore() {
        int grams = 1 + (int) (Math.random() * 30_000);
        assertTrue(Tariff.priceCents(grams, true) > Tariff.priceCents(grams, false));
    }
}
