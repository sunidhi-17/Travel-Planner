package com.travelplanner.service;

import com.travelplanner.algorithm.Dijkstra;
import com.travelplanner.algorithm.PathFinder;
import com.travelplanner.model.Edge;
import com.travelplanner.model.Graph;
import com.travelplanner.model.Node;
import java.util.*;

public class GraphService {
    private Graph graph = new Graph();

    public GraphService() {
        init();
    }

    public void init() {
        // European cities with coordinates
        Node paris = new Node("paris", "Paris", 48.8566, 2.3522);
        Node london = new Node("london", "London", 51.5074, -0.1278);
        Node berlin = new Node("berlin", "Berlin", 52.5200, 13.4050);
        Node madrid = new Node("madrid", "Madrid", 40.4168, -3.7038);
        Node rome = new Node("rome", "Rome", 41.9028, 12.4964);
        Node amsterdam = new Node("amsterdam", "Amsterdam", 52.3676, 4.9041);
        Node vienna = new Node("vienna", "Vienna", 48.2082, 16.3738);
        Node prague = new Node("prague", "Prague", 50.0755, 14.4378);
        Node barcelona = new Node("barcelona", "Barcelona", 41.3851, 2.1734);

        graph.addNode(paris);
        graph.addNode(london);
        graph.addNode(berlin);
        graph.addNode(madrid);
        graph.addNode(rome);
        graph.addNode(amsterdam);
        graph.addNode(vienna);
        graph.addNode(prague);
        graph.addNode(barcelona);

        // Add edges (undirected by adding both directions)
        addBidirectionalEdge(paris, london, 450, 120, 80);
        addBidirectionalEdge(paris, berlin, 1050, 180, 150);
        addBidirectionalEdge(paris, madrid, 1270, 200, 170);
        addBidirectionalEdge(paris, rome, 1420, 220, 190);
        addBidirectionalEdge(paris, amsterdam, 500, 100, 90);
        addBidirectionalEdge(london, amsterdam, 530, 90, 75);
        addBidirectionalEdge(london, berlin, 1100, 150, 130);
        addBidirectionalEdge(berlin, prague, 350, 70, 50);
        addBidirectionalEdge(berlin, vienna, 650, 120, 100);
        addBidirectionalEdge(vienna, prague, 300, 80, 60);
        addBidirectionalEdge(vienna, rome, 1100, 180, 160);
        addBidirectionalEdge(rome, madrid, 1950, 250, 210);
        addBidirectionalEdge(barcelona, madrid, 620, 100, 85);
        addBidirectionalEdge(barcelona, rome, 1350, 190, 175);
        addBidirectionalEdge(amsterdam, berlin, 660, 110, 95);
        addBidirectionalEdge(amsterdam, prague, 1000, 140, 120);
    }

    private void addBidirectionalEdge(Node a, Node b, double dist, double time, double cost) {
        a.addEdge(new Edge(a, b, dist, time, cost));
        b.addEdge(new Edge(b, a, dist, time, cost));
    }

    public Map<String, Object> getGraphNodes() {
        List<Map<String, Object>> nodes = new ArrayList<>();
        for (Node n : graph.getNodes().values()) {
            Map<String, Object> node = new HashMap<>();
            node.put("id", n.getId());
            node.put("name", n.getName());
            node.put("lat", n.getLat());
            node.put("lon", n.getLon());
            nodes.add(node);
        }
        Map<String, Object> resp = new HashMap<>();
        resp.put("nodes", nodes);
        return resp;
    }

    public String getNodeName(String id) {
        Node n = graph.getNode(id);
        return n != null ? n.getName() : id;
    }

    public Dijkstra.Result findShortestPath(String source, String target,
                                            String mode, double budget,
                                            List<String> stopovers) {
        if (stopovers != null && !stopovers.isEmpty()) {
            // Multi-stop route: source -> stop1 -> stop2 ... -> target
            List<String> fullPath = new ArrayList<>();
            double totalDist = 0, totalTime = 0, totalCost = 0;
            String from = source;
            List<String> stops = new ArrayList<>(stopovers);
            stops.add(target);
            for (String to : stops) {
                Dijkstra.Result seg = Dijkstra.shortestPath(graph, from, to, mode, budget);
                if (seg == null) return null;
                if (!fullPath.isEmpty()) {
                    // remove duplicate starting node of next segment
                    seg.path.remove(0);
                }
                fullPath.addAll(seg.path);
                totalDist += seg.totalDistance;
                totalTime += seg.totalTime;
                totalCost += seg.totalCost;
                from = to;
            }
            return new Dijkstra.Result(fullPath, totalDist, totalTime, totalCost);
        }
        return Dijkstra.shortestPath(graph, source, target, mode, budget);
    }

    public List<String> bfsPath(String source, String target) {
        return PathFinder.bfsPath(graph, source, target);
    }

    public List<String> dfsPath(String source, String target) {
        return PathFinder.dfsPath(graph, source, target);
    }
}
