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

# 1. Project Overview

Finding the "best" route between two cities depends heavily on the traveler's priorities. A backpacker might want the cheapest route, a business traveler the fastest, and a road-tripper the shortest driving distance.

Wanderlust solves this by representing European cities as **Nodes** and the routes between them as **Edges** with multiple weights (Time, Distance, Cost). The backend dynamically calculates the optimal path based on user input, while the frontend visualizes this data on an interactive map wrapped in a premium, modern UI.

---

# 2. Core Features & Algorithms

## 2.1 Multi-Weight Dijkstra's Algorithm

The core of the application is a custom implementation of **Dijkstra's Shortest Path Algorithm** (`Dijkstra.java`).

* **Dynamic Weights:** Unlike standard Dijkstra implementations that use a single weight, the `Edge` class stores `distance`, `time`, and `cost`. When the algorithm runs, it asks the edge for the specific weight based on the user's selected mode (`getWeight(mode)`).

* **Priority Queue:** Uses Java `PriorityQueue` optimized to always evaluate the lowest accumulated weight next, ensuring efficient shortest path computation.

---

## 2.2 Budget-Constrained Routing

The algorithm supports budget-aware routing. During Dijkstra relaxation, it tracks accumulated travel cost and discards routes exceeding the user's budget.

```java
if (mode.equals("cost") && costAcc.get(curr) + edge.getCost() > budget) continue;
```

---

## 2.3 Complex Stopover Routing

Users can specify multiple stopovers (e.g., London → Prague → Vienna → Rome).

The `GraphService`:

* Splits the trip into segments
* Runs Dijkstra for each segment
* Merges results into a complete itinerary

---

## 2.4 BFS & DFS Graph Traversal

The application also demonstrates:

* **Breadth-First Search (BFS)**
* **Depth-First Search (DFS)**

Implemented in `PathFinder.java` using queues and stacks respectively.

---

# 3. Frontend Architecture & Design

The frontend is built using pure Vanilla Web Technologies to maximize performance and demonstrate deep understanding of DOM APIs and CSS capabilities.

---

## 3.1 Tourism-Themed Glassmorphism UI

Features include:

* Frosted glass panels using:

```css
backdrop-filter: blur(18px);
```

* Warm tourism-inspired color palette
* Semantic HTML structure
* Responsive layouts

---

## 3.2 Interactive Mapping (Leaflet.js)

Map functionality includes:

* Animated city markers
* Dynamic route rendering
* Interactive travel visualization

---

## 3.3 Canvas Particle System

Custom JavaScript canvas engine creates:

* Floating bokeh particles
* Smooth animations
* Enhanced visual experience

---

## 3.4 Performance & State Management

Includes:

* Smooth animated counters
* Debounced Local Storage
* Optimized rendering using `requestAnimationFrame`

---

# 4. Technology Stack

## Backend

* **Java 17**
* **Standalone Java HTTP Server**
* **Custom Graph Engine**

## Frontend

* **HTML5**
* **CSS3**
* **JavaScript (ES6+)**
* **Leaflet.js**

---

# 5. API Reference

## GET `/api/nodes`

Retrieves all available cities.

### Response

```json
{
  "nodes": [
    {
      "id": "paris",
      "name": "Paris",
      "lat": 48.8566,
      "lon": 2.3522
    }
  ]
}
```

---

## POST `/api/plan`

Computes optimal route.

### Payload

```json
{
  "source": "london",
  "target": "rome",
  "mode": "time",
  "budget": 500,
  "stopovers": ["prague"]
}
```

### Response

```json
{
  "path": ["london", "berlin", "prague", "rome"],
  "totalTime": 400.0,
  "totalDistance": 2250.0,
  "totalCost": 350.0
}
```

---

## Alternative Traversals

```text
GET /api/bfs?source=london&target=rome
GET /api/dfs?source=london&target=rome
```

---

# 6. Installation & Execution

This project runs using a standalone Java server and a Bash script (`run.sh`).

---

## Prerequisites

* Java 17 or newer
* Bash terminal (Linux/macOS/WSL/Git Bash)

---

## Linux / macOS / WSL

### Step 1 — Open Terminal

Navigate to the project folder:

```bash
cd travel-planner
```

---

### Step 2 — Give Permission

```bash
chmod +x run.sh
```

---

### Step 3 — Run the Project

```bash
./run.sh
```

---

### Step 4 — Open Browser

```text
http://localhost:8080
```

---

## Windows PowerShell (Using WSL)

### Step 1 — Open PowerShell

Navigate to project folder:

```powershell
cd "E:\movies\portfolio-website\travelplanner\project\travel-planner"
```

---

### Step 2 — Run Using WSL

```powershell
wsl bash ./run.sh
```

---

### Step 3 — Open Browser

```text
http://localhost:8080
```

---

# 7. Project Structure

```text
travel-planner/
├── README.md                         # Project documentation
├── run.sh                            # Script to compile and run the project
├── src/
│   ├── main/
│   │   ├── java/com/travelplanner/
│   │   │   ├── StandaloneServer.java # Main server entry point
│   │   │   ├── algorithm/
│   │   │   │   ├── Dijkstra.java     # Dijkstra shortest path algorithm
│   │   │   │   └── PathFinder.java   # BFS and DFS traversal logic
│   │   │   ├── model/
│   │   │   │   ├── Edge.java         # Weighted graph connections
│   │   │   │   ├── Graph.java        # Graph data structure
│   │   │   │   └── Node.java         # Graph nodes / cities
│   │   │   └── service/
│   │   │       └── GraphService.java # Routing and graph operations
│   │   └── resources/
│   │       └── static/
│   │           ├── index.html        # Main frontend page
│   │           ├── app.html          # Travel planner interface
│   │           ├── css/
│   │           │   ├── style.css     # Main styling
│   │           │   └── landing.css   # Landing page styling
│   │           └── js/
│   │               ├── script.js     # Frontend logic
│   │               └── landing.js    # Landing page interactions
├── out/                              # Compiled Java class files
└── target/                           # Build/generated files
```
