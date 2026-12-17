package com.example.bmicalculator;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.util.ErrorMessages;

import java.util.Locale;

/**
 * Body mass index
 */
@Extension(
    description = "Body mass index",
    icon = "icon.png"
)
public class BmiCalculator extends AndroidNonvisibleComponent {

    public BmiCalculator(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "weight (kg) / height (m) squared")
    public double Bmi(double weight, double height) {
        if (height <= 0) {
            form.dispatchErrorOccurredEvent(BmiCalculator.this, "Bmi", ErrorMessages.ERROR_EXTENSION_ERROR, 1, "BmiCalculator", String.valueOf("Height must be greater than zero"));
            return 0;
        }
        return weight / (height * height);
    }

    @SimpleFunction(description = "Range name for a BMI value")
    public String Category(double bmi) {
        if (bmi < 18.5) {
            return "Underweight";
        } else if (bmi < 25) {
            return "Normal";
        } else if (bmi < 30) {
            return "Overweight";
        } else {
            return "Obesity";
        }
    }

    @SimpleFunction(description = "BMI with two decimals")
    public String BmiText(double weight, double height) {
        return String.format(Locale.US, "%.2f", (double) (Bmi(weight, height)));
    }
}
