package com.example.temperature;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * Converts temperatures
 */
@Extension(
    description = "Converts temperatures",
    icon = "icon.png"
)
public class Temperature extends AndroidNonvisibleComponent {

    public Temperature(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public double CelsiusToFahrenheit(double celsius) {
        return (celsius * 9) / 5 + 32;
    }

    @SimpleFunction(description = "")
    public double FahrenheitToCelsius(double fahrenheit) {
        return ((fahrenheit - 32) * 5) / 9;
    }

    @SimpleFunction(description = "")
    public double CelsiusToKelvin(double celsius) {
        return celsius + 273.15;
    }
}
