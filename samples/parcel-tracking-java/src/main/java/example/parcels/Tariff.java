package example.parcels;

public final class Tariff {
    private Tariff() {}

    /** Price in cents: a base per weight band, plus half again for express. */
    public static int priceCents(int grams, boolean express) {
        int base = grams <= 1_000 ? 550 : grams <= 5_000 ? 790 : grams <= 10_000 ? 1_190 : 1_890;
        return express ? base + base / 2 : base;
    }

    /** Extra cents for places that need a ferry. */
    public static int islandSurchargeCents(String postcode) {
        return postcode.startsWith("IS") ? 650 : 0;
    }
}
