package example.parcels;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import example.parcels.Parcel.State;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

// New version of ParcelTest, not finished
class ParcelTest2 {
    @Test
    @Tag("Smoke")
    void testHistory() {
        Parcel p = new Parcel("BE00001234", 850);
        p.moveTo(State.IN_TRANSIT);
        p.moveTo(State.OUT_FOR_DELIVERY);
        p.moveTo(State.DELIVERED);
        assertEquals(4, p.history().size());
    }

    @Test
    void test_invalid_code() {
        assertThrows(IllegalArgumentException.class, () -> new Parcel("BE123", 100));
    }

    @Test
    void test_invalid_code2() {
        assertThrows(IllegalArgumentException.class, () -> new Parcel("be00001234", 100));
    }

    @Test
    void test3() {
        new Parcel("BE00001234", 850);
    }

    @Test
    @Disabled("fails on the build server, look at this after the holidays (2022)")
    void inTransitTwice() {
        Parcel p = new Parcel("BE00001234", 850);
        p.moveTo(State.IN_TRANSIT);
        p.moveTo(State.IN_TRANSIT);
        assertEquals(State.IN_TRANSIT, p.state());
    }
}
