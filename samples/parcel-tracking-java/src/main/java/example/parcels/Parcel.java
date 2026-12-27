package example.parcels;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** A parcel that moves through a fixed set of states. */
public final class Parcel {
    public enum State { REGISTERED, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED, RETURNED }

    private static final Map<State, Set<State>> NEXT = Map.of(
        State.REGISTERED, Set.of(State.IN_TRANSIT),
        State.IN_TRANSIT, Set.of(State.IN_TRANSIT, State.OUT_FOR_DELIVERY, State.RETURNED),
        State.OUT_FOR_DELIVERY, Set.of(State.DELIVERED, State.IN_TRANSIT),
        State.DELIVERED, Set.of(),
        State.RETURNED, Set.of());

    private final String code;
    private final int grams;
    private final List<State> history = new ArrayList<>(List.of(State.REGISTERED));

    public Parcel(String code, int grams) {
        if (!code.matches("[A-Z]{2}\\d{8}")) throw new IllegalArgumentException("Invalid code: " + code);
        if (grams <= 0 || grams > 30_000) throw new IllegalArgumentException("Weight must be 1 g to 30 kg");
        this.code = code;
        this.grams = grams;
    }

    public void moveTo(State next) {
        if (!NEXT.get(state()).contains(next)) {
            throw new IllegalStateException(state() + " cannot become " + next);
        }
        history.add(next);
    }

    public State state() { return history.get(history.size() - 1); }
    public List<State> history() { return List.copyOf(history); }
    public String code() { return code; }
    public int grams() { return grams; }
}
