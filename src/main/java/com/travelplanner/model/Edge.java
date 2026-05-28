package com.travelplanner.model;

public class Edge {
    private Node source;
    private Node target;
    private double distance; // km
    private double time;     // minutes
    private double cost;     // euros

    public Edge(Node source, Node target, double distance, double time, double cost) {
        this.source = source;
        this.target = target;
        this.distance = distance;
        this.time = time;
        this.cost = cost;
    }

    public Node getSource() { return source; }
    public Node getTarget() { return target; }
    public double getDistance() { return distance; }
    public double getTime() { return time; }
    public double getCost() { return cost; }

    public double getWeight(String mode) {
        return switch (mode) {
            case "distance" -> distance;
            case "time" -> time;
            case "cost" -> cost;
            default -> time;
        };
    }
}
