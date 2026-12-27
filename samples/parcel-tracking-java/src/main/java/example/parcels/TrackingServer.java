package example.parcels;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** GET /parcels/{code} returns the state, POST /parcels/{code}/{state} changes it. */
public final class TrackingServer implements AutoCloseable {
    private final Map<String, Parcel> parcels = new ConcurrentHashMap<>();
    private final HttpServer server;

    public TrackingServer(int port) throws IOException {
        server = HttpServer.create(new InetSocketAddress("localhost", port), 0);
        server.createContext("/parcels/", this::handle);
        server.start();
    }

    public void register(Parcel parcel) {
        parcels.put(parcel.code(), parcel);
    }

    public int port() {
        return server.getAddress().getPort();
    }

    private void handle(HttpExchange exchange) throws IOException {
        String[] parts = exchange.getRequestURI().getPath().split("/");
        Parcel parcel = parts.length > 2 ? parcels.get(parts[2]) : null;
        if (parcel == null) {
            respond(exchange, 404, "Unknown parcel");
        } else if (exchange.getRequestMethod().equals("GET")) {
            respond(exchange, 200, parcel.state().name());
        } else if (parts.length < 4) {
            respond(exchange, 400, "Name the new state");
        } else {
            move(exchange, parcel, parts[3]);
        }
    }

    private void move(HttpExchange exchange, Parcel parcel, String state) throws IOException {
        try {
            parcel.moveTo(Parcel.State.valueOf(state));
            respond(exchange, 200, parcel.state().name());
        } catch (IllegalArgumentException unknownState) {
            respond(exchange, 400, "Unknown state");
        } catch (IllegalStateException notAllowed) {
            respond(exchange, 409, notAllowed.getMessage());
        }
    }

    private static void respond(HttpExchange exchange, int status, String text) throws IOException {
        byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(status, bytes.length);
        try (var out = exchange.getResponseBody()) {
            out.write(bytes);
        }
    }

    @Override
    public void close() {
        server.stop(0);
    }
}
