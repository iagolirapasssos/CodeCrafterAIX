package com.example.units;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

import java.util.Locale;

/**
 * Converts units
 */
@Extension(
    description = "Converts units",
    icon = "icon.png"
)
public class Units extends AndroidNonvisibleComponent {

    public Units(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public double KmToMiles(double km) {
        return km * 0.621371;
    }

    @SimpleFunction(description = "")
    public double MilesToKm(double miles) {
        return miles / 0.621371;
    }

    @SimpleFunction(description = "")
    public double KgToPounds(double kg) {
        return kg * 2.20462;
    }

    @SimpleFunction(description = "")
    public double PoundsToKg(double pounds) {
        return pounds / 2.20462;
    }

    @SimpleFunction(description = "Number as text with fixed decimals")
    public String Rounded(double value) {
        return String.format(Locale.US, "%.2f", (double) (value));
    }
}
