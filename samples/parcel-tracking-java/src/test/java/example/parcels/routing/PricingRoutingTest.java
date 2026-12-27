package example.parcels.routing;

import static org.testng.Assert.assertEquals;

import example.parcels.Tariff;
import org.testng.annotations.Test;

public class PricingRoutingTest {
    @Test(groups = {"Pricing", "smoke-tests"})
    public void expressPrice() {
        assertEquals(Tariff.priceCents(10_000, true), 1_785);
    }
}
