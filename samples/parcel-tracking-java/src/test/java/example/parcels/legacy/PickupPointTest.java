package example.parcels.legacy;

import org.junit.Ignore;
import org.junit.Test;

@Ignore("Pickup points were sold in 2020")
public class PickupPointTest {
    @Test
    public void parcelWaitsFourteenDays() {
        // assertEquals(14, new PickupPoint("Station").daysKept());
    }

    @Test
    public void customerShowsBarcode() {
        // assertTrue(new PickupPoint("Station").scan("BE00001234"));
    }
}
