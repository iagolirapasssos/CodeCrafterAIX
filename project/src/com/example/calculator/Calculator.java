package com.example.calculator;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.util.ErrorMessages;

/**
 * Basic arithmetic
 */
@Extension(
    description = "Basic arithmetic",
    icon = "icon.png"
)
public class Calculator extends AndroidNonvisibleComponent {

    public Calculator(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "a + b")
    public double Add(double a, double b) {
        return a + b;
    }

    @SimpleFunction(description = "a - b")
    public double Subtract(double a, double b) {
        return a - b;
    }

    @SimpleFunction(description = "a * b")
    public double Multiply(double a, double b) {
        return a * b;
    }

    @SimpleFunction(description = "a / b. Reports an error when b is zero.")
    public double Divide(double a, double b) {
        if (b == 0) {
            form.dispatchErrorOccurredEvent(Calculator.this, "Divide", ErrorMessages.ERROR_EXTENSION_ERROR, 1, "Calculator", String.valueOf("Cannot divide by zero"));
            return 0;
        }
        return a / b;
    }

    @SimpleFunction(description = "base raised to exponent")
    public double Power(double base, double exponent) {
        return Math.pow(base, exponent);
    }

    @SimpleFunction(description = "Square root")
    public double SquareRoot(double value) {
        return Math.sqrt(value);
    }
}
