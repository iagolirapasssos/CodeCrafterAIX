package com.example.geometry;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * Geometry formulas
 */
@Extension(
    description = "Geometry formulas",
    icon = "icon.png"
)
public class Geometry extends AndroidNonvisibleComponent {

    public Geometry(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public double CircleArea(double radius) {
        return Math.PI * Math.pow(radius, 2);
    }

    @SimpleFunction(description = "")
    public double Hypotenuse(double a, double b) {
        return Math.sqrt(a * a + b * b);
    }

    @SimpleFunction(description = "Sine of an angle in degrees")
    public double Sine(double degrees) {
        return Math.sin(Math.toRadians(degrees));
    }

    @SimpleFunction(description = "")
    public double Larger(double a, double b) {
        return Math.max(a, b);
    }
}
