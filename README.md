# Wanderlust Travel Planner 🌍✨

Wanderlust is a comprehensive, full-stack travel routing application designed to help users find the optimal travel paths across major European cities. Built from the ground up without relying on heavy frontend frameworks, it combines a highly performant **Java/Spring Boot** graph-processing backend with a stunning, highly interactive **HTML, CSS, and JavaScript** frontend. 

The application utilizes classic computer science graph algorithms (Dijkstra, BFS, DFS) applied to a real-world scenario: European city traversal.

---

## 📑 Table of Contents
1. [Project Overview](#1-project-overview)
2. [Core Features & Algorithms](#2-core-features--algorithms)
3. [Frontend Architecture & Design](#3-frontend-architecture--design)
4. [Technology Stack](#4-technology-stack)
5. [API Reference](#5-api-reference)
6. [Installation & Execution](#6-installation--execution)
7. [Project Structure](#7-project-structure)

---

## 1. Project Overview

Finding the "best" route between two cities depends heavily on the traveler's priorities. A backpacker might want the cheapest route, a business traveler the fastest, and a road-tripper the shortest driving distance. 

Wanderlust solves this by representing European cities as **Nodes** and the routes between them as **Edges** with multiple weights (Time, Distance, Cost). The backend dynamically calculates the optimal path based on user input, while the frontend visualizes this data on an interactive map wrapped in a premium, modern UI.

---

## 2. Core Features & Algorithms

### 2.1 Multi-Weight Dijkstra's Algorithm
The core of the application is a custom implementation of **Dijkstra's Shortest Path Algorithm** (`Dijkstra.java`). 
* **Dynamic Weights:** Unlike standard Dijkstra implementations that use a single weight, our `Edge` class stores `distance`, `time`, and `cost`. When the algorithm runs, it asks the edge for the specific weight based on the user's selected mode (`getWeight(mode)`).
* **Priority Queue:** It utilizes a Java `PriorityQueue` optimized to always evaluate the lowest accumulated weight next, ensuring $O(E \log V)$ time complexity.

### 2.2 Budget-Constrained Routing
The algorithm features a custom modification to handle budget constraints. During the relaxation phase of Dijkstra, it tracks the accumulated cost alongside the primary optimization metric. If adding the next edge would exceed the user's budget, that path is discarded:
```java
if (mode.equals("cost") && costAcc.get(curr) + edge.getCost() > budget) continue;
```

### 2.3 Complex Stopover Routing
Users can specify multiple stopovers (e.g., London → Prague → Vienna → Rome). The `GraphService` dynamically splits this into multiple sub-segments, runs Dijkstra for each segment, and carefully stitches the resulting paths together (ensuring overlapping connecting nodes are only counted once) to return a seamless multi-stop itinerary.

### 2.4 BFS & DFS Graph Traversal
For demonstration and academic completeness, the API exposes endpoints for **Breadth-First Search (BFS)** (finding paths with the fewest physical stops) and **Depth-First Search (DFS)** (exploring deep routes before backtracking) via the `PathFinder.java` utility using Queues and Stacks respectively.

---

## 3. Frontend Architecture & Design

The frontend is built purely with Vanilla web technologies to maximize performance and demonstrate deep understanding of DOM APIs and CSS properties.

### 3.1 Tourism-Themed Glassmorphism
The UI is styled using a modern **Glassmorphism** approach:
* **Backdrop Filters:** Control panels and modals utilize `backdrop-filter: blur(18px)` over semi-transparent RGBA backgrounds to create a frosted-glass effect.
* **Warm Palette:** The interface abandons sterile colors for a warm, inviting palette (Teal, Orange, Amber, and Slate) managed entirely via **CSS Custom Properties (Variables)**.
* **Semantic HTML:** The layout relies on semantic tags (`<aside>`, `<article>`, `<section>`, `<fieldset>`) combined with ARIA labels to ensure accessibility for screen readers.

### 3.2 Interactive Mapping (Leaflet.js)
The map is powered by Leaflet using CartoDB Voyager tiles.
* **Animated Markers:** Standard map pins are replaced with custom HTML `divIcons` styled via CSS `@keyframes` to create a continuous pulsing effect.
* **Glowing Routes:** When a route is computed, it is drawn using two overlapping polylines—a thick, transparent glow line, and a thinner dashed line animated via CSS `stroke-dashoffset` to look like energy flowing toward the destination.

### 3.3 Canvas Particle System (Bokeh Effect)
To elevate the premium feel, `script.js` includes a custom 2D Canvas engine (`initBokeh()`). It generates floating, colored orbs with randomized radii, opacities, and vertical velocities. It relies heavily on `requestAnimationFrame` for buttery-smooth 60fps rendering without blocking the main UI thread.

### 3.4 Performance & State Management
* **Smooth Counters:** Instead of jarring number changes or relying on `setInterval`, the routing stats (Time, Cost, Distance) roll up smoothly using a custom easing function tied to `performance.now()` inside a `requestAnimationFrame` loop.
* **Debounced Local Storage:** The form fields are bound to `localStorage` to remember user preferences. To prevent excessive I/O writes when typing in inputs, the save function is wrapped in a custom JS **Debounce** function.

### 3.5 Dynamic Highlights Modal
Upon successful route computation, users can click a button to view "Famous Places" at their destination. This triggers a sleek modal injected with data from a client-side JSON object, complete with high-quality imagery and descriptions.

---

## 4. Technology Stack

**Backend (Java):**
* **Java 17:** Leverages modern features like switch expressions and Records.
* **Spring Boot (3.2.x):** Embedded Tomcat server, `@RestController` for API generation.
* **Maven Wrapper (`mvnw`):** Zero-install build system.

**Frontend (Web):**
* **Vanilla HTML5:** Semantic tags, SVG inline icons.
* **Vanilla CSS3:** CSS Grid, Flexbox, `clamp()` fluid typography, custom radio buttons, `@keyframes` animations.
* **Vanilla JavaScript (ES6+):** `async/await`, Fetch API, Canvas 2D Context, Intersection Observer.
* **Leaflet.js:** Lightweight interactive mapping.

---

## 5. API Reference

### `GET /api/nodes`
Retrieves all available cities in the graph.
**Response:**
```json
{
  "nodes": [
    { "id": "paris", "name": "Paris", "lat": 48.8566, "lon": 2.3522 },
    ...
  ]
}
```

### `POST /api/plan`
Computes the optimal route based on constraints.
**Payload:**
```json
{
  "source": "london",
  "target": "rome",
  "mode": "time",         // Options: time, cost, distance
  "budget": 500,          // Optional constraint
  "stopovers": ["prague"] // Optional array of intermediate city IDs
}
```
**Response:**
```json
{
  "path": ["london", "berlin", "prague", "rome"],
  "totalTime": 400.0,
  "totalDistance": 2250.0,
  "totalCost": 350.0,
  "steps": [
    { "from": "London", "to": "Berlin" },
    { "from": "Berlin", "to": "Prague" },
    { "from": "Prague", "to": "Rome" }
  ]
}
```

### Alternative Traversals
* `GET /api/bfs?source=london&target=rome`
* `GET /api/dfs?source=london&target=rome`

---

## 6. Installation & Execution

Because the frontend is bundled as static resources within the Spring Boot application, you only need to run a single command to start the entire full-stack project.

### Prerequisites
* Java 17 (or newer) installed on your system.

### Steps
1. Open a terminal and navigate to the project directory:
   ```bash
   cd travel-planner
   ```
2. Start the application using the included Maven Wrapper:
   * **Linux / macOS:** `./mvnw spring-boot:run`
   * **Windows:** `mvnw.cmd spring-boot:run`
3. Wait for the Spring Boot banner to finish loading.
4. Open your web browser and navigate to: **http://localhost:8080**

---

## 7. Project Structure

```text
travel-planner/
├── mvnw / mvnw.cmd                           # Maven Wrapper scripts
├── pom.xml                                   # Project Object Model
├── src/main/java/com/travelplanner/
│   ├── TravelPlannerApplication.java         # Application Entry
│   ├── algorithm/
│   │   ├── Dijkstra.java                     # Dijkstra Implementation
│   │   └── PathFinder.java                   # BFS/DFS implementations
│   ├── controller/
│   │   └── RouteController.java              # REST Controller mapping
│   ├── model/
│   │   ├── Edge.java                         # Graph connections (weighted)
│   │   ├── Graph.java                        # Map of Nodes
│   │   └── Node.java                         # Cities / Vertices
│   └── service/
│       └── GraphService.java                 # Data seeding and orchestration
└── src/main/resources/
    ├── application.properties                # Spring Boot Config
    └── static/                               # Static Frontend Assets
        ├── index.html                        # Main UI Shell
        ├── css/style.css                     # Glassmorphism Stylesheet
        └── js/script.js                      # UI Logic & Canvas Engine
```
