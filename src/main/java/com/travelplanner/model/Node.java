package com.travelplanner.model;

import java.util.ArrayList;
import java.util.List;

public class Node {
    private String id;
    private String name;
    private double lat;
    private double lon;
    private List<Edge> edges = new ArrayList<>();

    public Node(String id, String name, double lat, double lon) {
        this.id = id;
        this.name = name;
        this.lat = lat;
        this.lon = lon;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public double getLat() { return lat; }
    public double getLon() { return lon; }
    public List<Edge> getEdges() { return edges; }

    public void addEdge(Edge edge) {
        edges.add(edge);
    }
}
