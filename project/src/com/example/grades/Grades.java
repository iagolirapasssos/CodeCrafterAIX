package com.example.grades;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * School grades
 */
@Extension(
    description = "School grades",
    icon = "icon.png"
)
public class Grades extends AndroidNonvisibleComponent {

    public Grades(ComponentContainer container) {
        super(container.$form());
    }

    private double clamp(double value) {
        return Math.max(0, Math.min(10, value));
    }

    @SimpleFunction(description = "Average of two grades from 0 to 10")
    public double FinalGrade(double first, double second) {
        return (clamp(first) + clamp(second)) / 2;
    }

    @SimpleFunction(description = "")
    public boolean Passed(double first, double second, double minimum) {
        return FinalGrade(first, second) >= minimum;
    }
}
