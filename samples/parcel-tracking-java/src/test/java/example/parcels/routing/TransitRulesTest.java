package example.parcels.routing;

import static org.testng.Assert.assertEquals;
import static org.testng.Assert.expectThrows;

import example.parcels.Parcel;
import example.parcels.Parcel.State;
import org.testng.annotations.DataProvider;
import org.testng.annotations.Test;

@Test(groups = "routing")
public class TransitRulesTest {
    @DataProvider
    public Object[][] skippedSteps() {
        return new Object[][] {{State.OUT_FOR_DELIVERY}, {State.DELIVERED}, {State.RETURNED}};
    }

    @Test(dataProvider = "skippedSteps", description = "A registered parcel must reach a depot first")
    public void cannotSkipTheDepot(State next) {
        Parcel parcel = new Parcel("FR11112222", 2_400);
        expectThrows(IllegalStateException.class, () -> parcel.moveTo(next));
    }

    @Test(groups = {"smoke"})
    public void failedDeliveryGoesBackToTheDepot() {
        Parcel parcel = new Parcel("FR11112222", 2_400);
        parcel.moveTo(State.IN_TRANSIT);
        parcel.moveTo(State.OUT_FOR_DELIVERY);
        parcel.moveTo(State.IN_TRANSIT);
        assertEquals(parcel.state(), State.IN_TRANSIT);
    }

    @Test(enabled = false)
    public void lostParcelIsWrittenOffAfterThirtyDays() {
    }
}
