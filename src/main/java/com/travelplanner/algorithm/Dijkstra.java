package com.travelplanner.algorithm;

import com.travelplanner.model.Edge;
import com.travelplanner.model.Graph;
import com.travelplanner.model.Node;
import java.util.*;

public class Dijkstra {
    public static class Result {
        public List<String> path;
        public double totalDistance;
        public double totalTime;
        public double totalCost;

        public Result(List<String> path, double dist, double time, double cost) {
            this.path = path;
            this.totalDistance = dist;
            this.totalTime = time;
            this.totalCost = cost;
        }
    }

    public static Result shortestPath(Graph graph, String startId, String endId,
                                      String mode, double budget) {
        Node start = graph.getNode(startId);
        Node end = graph.getNode(endId);
        if (start == null || end == null) return null;

        Map<Node, Double> minWeight = new HashMap<>();
        Map<Node, Double> distAcc = new HashMap<>();
        Map<Node, Double> timeAcc = new HashMap<>();
        Map<Node, Double> costAcc = new HashMap<>();
        Map<Node, Node> prev = new HashMap<>();
        PriorityQueue<Node> pq = new PriorityQueue<>(
                Comparator.comparingDouble(n -> minWeight.getOrDefault(n, Double.MAX_VALUE)));

        for (Node n : graph.getNodes().values()) {
            minWeight.put(n, Double.MAX_VALUE);
            distAcc.put(n, 0.0);
            timeAcc.put(n, 0.0);
            costAcc.put(n, 0.0);
        }

        minWeight.put(start, 0.0);
        pq.add(start);

        while (!pq.isEmpty()) {
            Node curr = pq.poll();
            if (curr == end) break;

            for (Edge edge : curr.getEdges()) {
                Node next = edge.getTarget();
                double edgeWeight = edge.getWeight(mode);
                double altWeight = minWeight.get(curr) + edgeWeight;

                // Budget constraint: if mode is cost and adding edge exceeds budget, skip
                if (mode.equals("cost") && costAcc.get(curr) + edge.getCost() > budget) continue;

                if (altWeight < minWeight.get(next)) {
                    minWeight.put(next, altWeight);
                    distAcc.put(next, distAcc.get(curr) + edge.getDistance());
                    timeAcc.put(next, timeAcc.get(curr) + edge.getTime());
                    costAcc.put(next, costAcc.get(curr) + edge.getCost());
                    prev.put(next, curr);
                    pq.add(next);
                }
            }
        }

        if (prev.get(end) == null && start != end) return null; // no path

        LinkedList<String> path = new LinkedList<>();
        Node step = end;
        while (step != null) {
            path.addFirst(step.getId());
            step = prev.get(step);
        }

        return new Result(path,
                distAcc.get(end),
                timeAcc.get(end),
                costAcc.get(end));
    }
}
