package example.parcels.legacy;

import static org.junit.Assert.assertEquals;

import example.parcels.Tariff;
import org.junit.Ignore;
import org.junit.Test;

public class PriceTests {
    @Test
    public void testPrice() {
        assertEquals(550, Tariff.priceCents(1, false));
    }

    @Test
    public void testPrice1000() {
        assertEquals(550, Tariff.priceCents(1000, false));
    }

    @Test
    public void testPrice1001() {
        assertEquals(790, Tariff.priceCents(1001, false));
    }

    @Test
    public void weight_is_correct() {
        assertEquals(1785, Tariff.priceCents(10000, true));
    }

    @Ignore
    @Test
    public void testCashOnDelivery() {
        // Tariff.cashOnDelivery() is gone since the new contracts
    }
}
