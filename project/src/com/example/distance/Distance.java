package com.example.distance;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * Distance between points
 */
@Extension(
    description = "Distance between points",
    icon = "icon.png"
)
public class Distance extends AndroidNonvisibleComponent {

    public Distance(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public double Between(double x1, double y1, double x2, double y2) {
        Point a = new Point(x1, y1);
        Point b = new Point(x2, y2);
        return a.distanceTo(b);
    }
}
