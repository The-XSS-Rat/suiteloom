package example.parcels.http;

import static org.junit.jupiter.api.Assertions.assertEquals;

import example.parcels.Parcel;
import example.parcels.TrackingServer;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@Tag("api")
class TrackingServerTest {
    private TrackingServer server;

    @BeforeEach
    void start() throws Exception {
        server = new TrackingServer(0);
        server.register(new Parcel("BE00001234", 850));
    }

    @AfterEach
    void stop() {
        server.close();
    }

    @Test
    void showsTheCurrentState() throws Exception {
        HttpResponse<String> response = send("GET", "/parcels/BE00001234");
        assertEquals(200, response.statusCode());
        assertEquals("REGISTERED", response.body());
    }

    @Test
    void refusesToSkipTheDepot() throws Exception {
        assertEquals(409, send("POST", "/parcels/BE00001234/DELIVERED").statusCode());
    }

    private HttpResponse<String> send(String method, String path) throws Exception {
        URI uri = URI.create("http://localhost:" + server.port() + path);
        HttpRequest request = HttpRequest.newBuilder(uri)
            .method(method, HttpRequest.BodyPublishers.noBody())
            .build();
        return HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());
    }
}
