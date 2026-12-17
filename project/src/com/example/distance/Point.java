package com.example.distance;

public class Point {

    private final double x;

    private final double y;

    public Point(double px, double py) {
        x = px;
        y = py;
    }

    public double distanceTo(Object other) {
        Point p = ((Point) other);
        return Math.sqrt(Math.pow(x - p.x, 2) + Math.pow(y - p.y, 2));
    }
}
