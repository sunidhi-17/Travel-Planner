package com.travelplanner.algorithm;

import com.travelplanner.model.Edge;
import com.travelplanner.model.Graph;
import com.travelplanner.model.Node;
import java.util.*;

public class PathFinder {

    // BFS - finds a path (not necessarily shortest)
    public static List<String> bfsPath(Graph graph, String startId, String endId) {
        Node start = graph.getNode(startId);
        Node end = graph.getNode(endId);
        if (start == null || end == null) return Collections.emptyList();

        Queue<Node> queue = new LinkedList<>();
        Map<Node, Node> prev = new HashMap<>();
        Set<Node> visited = new HashSet<>();
        queue.add(start);
        visited.add(start);

        while (!queue.isEmpty()) {
            Node curr = queue.poll();
            if (curr == end) break;
            for (Edge e : curr.getEdges()) {
                Node next = e.getTarget();
                if (!visited.contains(next)) {
                    visited.add(next);
                    prev.put(next, curr);
                    queue.add(next);
                }
            }
        }

        return reconstructPath(prev, start, end);
    }

    // DFS - finds any path
    public static List<String> dfsPath(Graph graph, String startId, String endId) {
        Node start = graph.getNode(startId);
        Node end = graph.getNode(endId);
        if (start == null || end == null) return Collections.emptyList();

        Stack<Node> stack = new Stack<>();
        Map<Node, Node> prev = new HashMap<>();
        Set<Node> visited = new HashSet<>();
        stack.push(start);
        visited.add(start);

        while (!stack.isEmpty()) {
            Node curr = stack.pop();
            if (curr == end) break;
            for (Edge e : curr.getEdges()) {
                Node next = e.getTarget();
                if (!visited.contains(next)) {
                    visited.add(next);
                    prev.put(next, curr);
                    stack.push(next);
                }
            }
        }
        return reconstructPath(prev, start, end);
    }

    private static List<String> reconstructPath(Map<Node, Node> prev, Node start, Node end) {
        if (prev.get(end) == null && start != end) return Collections.emptyList();
        LinkedList<String> path = new LinkedList<>();
        Node curr = end;
        while (curr != null) {
            path.addFirst(curr.getId());
            curr = prev.get(curr);
        }
        return path;
    }
}
