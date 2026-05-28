package com.travelplanner;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;
import com.travelplanner.algorithm.Dijkstra;
import com.travelplanner.algorithm.PathFinder;
import com.travelplanner.service.GraphService;

import java.io.*;
import java.net.InetSocketAddress;
import java.nio.file.*;
import java.util.*;

/**
 * Standalone HTTP server using JDK's built-in com.sun.net.httpserver.
 * No Maven, no Spring Boot, no external dependencies.
 * Serves the REST API and static frontend files.
 */
public class StandaloneServer {

    private static final int PORT = 8080;
    private static final GraphService graphService = new GraphService();

    // MIME type mapping for static files
    private static final Map<String, String> MIME_TYPES = Map.ofEntries(
        Map.entry(".html", "text/html; charset=UTF-8"),
        Map.entry(".css", "text/css; charset=UTF-8"),
        Map.entry(".js", "application/javascript; charset=UTF-8"),
        Map.entry(".json", "application/json; charset=UTF-8"),
        Map.entry(".png", "image/png"),
        Map.entry(".jpg", "image/jpeg"),
        Map.entry(".jpeg", "image/jpeg"),
        Map.entry(".gif", "image/gif"),
        Map.entry(".svg", "image/svg+xml"),
        Map.entry(".ico", "image/x-icon"),
        Map.entry(".webp", "image/webp"),
        Map.entry(".woff", "font/woff"),
        Map.entry(".woff2", "font/woff2"),
        Map.entry(".ttf", "font/ttf")
    );

    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

        // API endpoints
        server.createContext("/api/nodes", new NodesHandler());
        server.createContext("/api/plan", new PlanHandler());
        server.createContext("/api/bfs", new BfsHandler());
        server.createContext("/api/dfs", new DfsHandler());

        // Static file serving (catch-all)
        server.createContext("/", new StaticFileHandler());

        server.setExecutor(null); // default executor
        server.start();

        System.out.println("===========================================");
        System.out.println("  Wanderlust Travel Planner is running!");
        System.out.println("  Open: http://localhost:" + PORT);
        System.out.println("===========================================");
    }

    // ──────────────── JSON Utilities ────────────────

    /** Simple JSON builder — no external libraries needed */
    private static String toJson(Map<String, Object> map) {
        StringBuilder sb = new StringBuilder("{");
        Iterator<Map.Entry<String, Object>> it = map.entrySet().iterator();
        while (it.hasNext()) {
            Map.Entry<String, Object> entry = it.next();
            sb.append("\"").append(escapeJson(entry.getKey())).append("\":");
            sb.append(valueToJson(entry.getValue()));
            if (it.hasNext()) sb.append(",");
        }
        sb.append("}");
        return sb.toString();
    }

    private static String listToJson(List<?> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            sb.append(valueToJson(list.get(i)));
            if (i < list.size() - 1) sb.append(",");
        }
        sb.append("]");
        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    private static String valueToJson(Object value) {
        if (value == null) return "null";
        if (value instanceof String) return "\"" + escapeJson((String) value) + "\"";
        if (value instanceof Number) return value.toString();
        if (value instanceof Boolean) return value.toString();
        if (value instanceof Map) return toJson((Map<String, Object>) value);
        if (value instanceof List) return listToJson((List<?>) value);
        return "\"" + escapeJson(value.toString()) + "\"";
    }

    private static String escapeJson(String s) {
        return s.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }

    /** Parse a simple JSON object from a string (handles nested objects/arrays for our API) */
    private static Map<String, Object> parseJson(String json) {
        json = json.trim();
        if (!json.startsWith("{") || !json.endsWith("}")) return new HashMap<>();
        json = json.substring(1, json.length() - 1).trim();

        Map<String, Object> map = new HashMap<>();
        int i = 0;
        while (i < json.length()) {
            // skip whitespace
            while (i < json.length() && Character.isWhitespace(json.charAt(i))) i++;
            if (i >= json.length()) break;

            // parse key
            if (json.charAt(i) != '"') break;
            int keyStart = i + 1;
            int keyEnd = json.indexOf('"', keyStart);
            String key = json.substring(keyStart, keyEnd);
            i = keyEnd + 1;

            // skip colon
            while (i < json.length() && (json.charAt(i) == ':' || Character.isWhitespace(json.charAt(i)))) i++;

            // parse value
            Object value;
            if (i < json.length() && json.charAt(i) == '"') {
                // string value
                int valStart = i + 1;
                int valEnd = findEndOfString(json, valStart);
                value = json.substring(valStart, valEnd);
                i = valEnd + 1;
            } else if (i < json.length() && json.charAt(i) == '[') {
                // array value
                int arrEnd = findMatchingBracket(json, i, '[', ']');
                String arrStr = json.substring(i + 1, arrEnd).trim();
                List<String> arr = new ArrayList<>();
                if (!arrStr.isEmpty()) {
                    // parse array of strings
                    int j = 0;
                    while (j < arrStr.length()) {
                        while (j < arrStr.length() && Character.isWhitespace(arrStr.charAt(j))) j++;
                        if (j >= arrStr.length()) break;
                        if (arrStr.charAt(j) == '"') {
                            int sStart = j + 1;
                            int sEnd = findEndOfString(arrStr, sStart);
                            arr.add(arrStr.substring(sStart, sEnd));
                            j = sEnd + 1;
                        } else {
                            j++;
                        }
                        while (j < arrStr.length() && (arrStr.charAt(j) == ',' || Character.isWhitespace(arrStr.charAt(j)))) j++;
                    }
                }
                value = arr;
                i = arrEnd + 1;
            } else if (i < json.length() && json.charAt(i) == 'n') {
                value = null;
                i += 4; // null
            } else if (i < json.length() && (json.charAt(i) == 't' || json.charAt(i) == 'f')) {
                boolean bval = json.charAt(i) == 't';
                i += bval ? 4 : 5;
                value = bval;
            } else {
                // number
                int numStart = i;
                while (i < json.length() && (Character.isDigit(json.charAt(i)) || json.charAt(i) == '.' || json.charAt(i) == '-' || json.charAt(i) == 'E' || json.charAt(i) == 'e')) i++;
                String numStr = json.substring(numStart, i);
                if (numStr.contains(".")) {
                    value = Double.parseDouble(numStr);
                } else {
                    try {
                        value = Long.parseLong(numStr);
                    } catch (NumberFormatException e) {
                        value = Double.parseDouble(numStr);
                    }
                }
            }

            map.put(key, value);

            // skip comma
            while (i < json.length() && (json.charAt(i) == ',' || Character.isWhitespace(json.charAt(i)))) i++;
        }
        return map;
    }

    private static int findEndOfString(String s, int start) {
        int i = start;
        while (i < s.length()) {
            if (s.charAt(i) == '\\') {
                i += 2;
            } else if (s.charAt(i) == '"') {
                return i;
            } else {
                i++;
            }
        }
        return s.length();
    }

    private static int findMatchingBracket(String s, int start, char open, char close) {
        int depth = 0;
        for (int i = start; i < s.length(); i++) {
            if (s.charAt(i) == open) depth++;
            else if (s.charAt(i) == close) {
                depth--;
                if (depth == 0) return i;
            }
        }
        return s.length() - 1;
    }

    /** Send JSON response */
    private static void sendJson(HttpExchange exchange, int code, String json) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        byte[] bytes = json.getBytes("UTF-8");
        exchange.sendResponseHeaders(code, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }

    /** Read request body as string */
    private static String readBody(HttpExchange exchange) throws IOException {
        try (InputStream is = exchange.getRequestBody();
             ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
            byte[] buf = new byte[1024];
            int len;
            while ((len = is.read(buf)) != -1) {
                bos.write(buf, 0, len);
            }
            return bos.toString("UTF-8");
        }
    }

    /** Parse query string into a map */
    private static Map<String, String> parseQuery(String query) {
        Map<String, String> params = new HashMap<>();
        if (query == null || query.isEmpty()) return params;
        for (String pair : query.split("&")) {
            String[] kv = pair.split("=", 2);
            if (kv.length == 2) {
                params.put(kv[0], kv[1]);
            }
        }
        return params;
    }

    // ──────────────── API Handlers ────────────────

    static class NodesHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(405, -1);
                return;
            }
            Map<String, Object> result = graphService.getGraphNodes();
            sendJson(exchange, 200, toJson(result));
        }
    }

    static class PlanHandler implements HttpHandler {
        @Override
        @SuppressWarnings("unchecked")
        public void handle(HttpExchange exchange) throws IOException {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
                exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "POST, OPTIONS");
                exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(405, -1);
                return;
            }

            String body = readBody(exchange);
            Map<String, Object> request = parseJson(body);

            String source = (String) request.get("source");
            String target = (String) request.get("target");
            String mode = request.get("mode") != null ? (String) request.get("mode") : "time";
            double budget = Double.MAX_VALUE;
            if (request.get("budget") != null) {
                budget = ((Number) request.get("budget")).doubleValue();
            }
            List<String> stopovers = null;
            if (request.get("stopovers") != null) {
                stopovers = (List<String>) request.get("stopovers");
            }

            Dijkstra.Result result = graphService.findShortestPath(source, target, mode, budget, stopovers);

            Map<String, Object> response = new HashMap<>();
            if (result == null) {
                response.put("error", "No route found");
                sendJson(exchange, 200, toJson(response));
                return;
            }

            response.put("path", result.path);
            response.put("totalDistance", result.totalDistance);
            response.put("totalTime", result.totalTime);
            response.put("totalCost", result.totalCost);

            List<Map<String, Object>> steps = new ArrayList<>();
            List<String> path = result.path;
            for (int i = 0; i < path.size() - 1; i++) {
                String from = path.get(i);
                String to = path.get(i + 1);
                Map<String, Object> step = new HashMap<>();
                step.put("from", graphService.getNodeName(from));
                step.put("to", graphService.getNodeName(to));
                steps.add(step);
            }
            response.put("steps", steps);

            sendJson(exchange, 200, toJson(response));
        }
    }

    static class BfsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(405, -1);
                return;
            }
            Map<String, String> params = parseQuery(exchange.getRequestURI().getQuery());
            String source = params.get("source");
            String target = params.get("target");
            List<String> path = graphService.bfsPath(source, target);
            sendJson(exchange, 200, listToJson(path));
        }
    }

    static class DfsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(405, -1);
                return;
            }
            Map<String, String> params = parseQuery(exchange.getRequestURI().getQuery());
            String source = params.get("source");
            String target = params.get("target");
            List<String> path = graphService.dfsPath(source, target);
            sendJson(exchange, 200, listToJson(path));
        }
    }

    // ──────────────── Static File Handler ────────────────

    static class StaticFileHandler implements HttpHandler {
        private final Path staticRoot;

        StaticFileHandler() {
            // Look for static files relative to the working directory
            this.staticRoot = Paths.get("src", "main", "resources", "static");
        }

        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String uriPath = exchange.getRequestURI().getPath();

            // Default to index.html
            if (uriPath.equals("/")) {
                uriPath = "/index.html";
            }

            // Prevent path traversal
            Path filePath = staticRoot.resolve(uriPath.substring(1)).normalize();
            if (!filePath.startsWith(staticRoot)) {
                exchange.sendResponseHeaders(403, -1);
                return;
            }

            if (!Files.exists(filePath) || Files.isDirectory(filePath)) {
                // Try appending index.html for directories
                if (Files.isDirectory(filePath)) {
                    filePath = filePath.resolve("index.html");
                }
                if (!Files.exists(filePath)) {
                    String notFound = "404 Not Found";
                    exchange.sendResponseHeaders(404, notFound.length());
                    try (OutputStream os = exchange.getResponseBody()) {
                        os.write(notFound.getBytes());
                    }
                    return;
                }
            }

            // Determine MIME type
            String fileName = filePath.getFileName().toString();
            String ext = fileName.contains(".") ? fileName.substring(fileName.lastIndexOf(".")) : "";
            String mimeType = MIME_TYPES.getOrDefault(ext, "application/octet-stream");

            exchange.getResponseHeaders().set("Content-Type", mimeType);
            exchange.getResponseHeaders().set("Cache-Control", "no-cache");

            byte[] fileBytes = Files.readAllBytes(filePath);
            exchange.sendResponseHeaders(200, fileBytes.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(fileBytes);
            }
        }
    }
}
