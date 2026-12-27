package example.parcels;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import example.parcels.Parcel.State;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;

@DisplayName("A parcel")
class ParcelTest {
    private Parcel parcel;

    @BeforeEach
    void register() {
        parcel = new Parcel("BE00001234", 850);
    }

    @Test
    @Tag("smoke")
    @DisplayName("keeps its full history on the way to the customer")
    void recordsHistory() {
        parcel.moveTo(State.IN_TRANSIT);
        parcel.moveTo(State.OUT_FOR_DELIVERY);
        parcel.moveTo(State.DELIVERED);

        assertEquals(
            List.of(State.REGISTERED, State.IN_TRANSIT, State.OUT_FOR_DELIVERY, State.DELIVERED),
            parcel.history());
    }

    @ParameterizedTest(name = "code \"{0}\" is refused")
    @ValueSource(strings = {"", "BE123", "be00001234", "BE0000123X"})
    void refusesMalformedCodes(String code) {
        assertThrows(IllegalArgumentException.class, () -> new Parcel(code, 100));
    }

    @Nested
    @DisplayName("once delivered")
    class Delivered {
        @BeforeEach
        void deliver() {
            parcel.moveTo(State.IN_TRANSIT);
            parcel.moveTo(State.OUT_FOR_DELIVERY);
            parcel.moveTo(State.DELIVERED);
        }

        @ParameterizedTest
        @EnumSource(State.class)
        void cannotChangeAnyMore(State next) {
            assertThrows(IllegalStateException.class, () -> parcel.moveTo(next));
        }
    }

    @Test
    @Disabled("Return labels arrive in the next release")
    void customerCanReturnADeliveredParcel() {
        parcel.moveTo(State.RETURNED);
    }
}
