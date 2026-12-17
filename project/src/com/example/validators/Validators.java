package com.example.validators;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * Checks user input
 */
@Extension(
    description = "Checks user input",
    icon = "icon.png"
)
public class Validators extends AndroidNonvisibleComponent {

    public Validators(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public boolean IsEmail(String text) {
        return String.valueOf(String.valueOf(text).trim()).matches(String.valueOf("^[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+$"));
    }

    @SimpleFunction(description = "")
    public boolean IsNumber(String text) {
        try {
            double value = Double.parseDouble(String.valueOf(text).trim());
            return true;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    @SimpleFunction(description = "10 or 11 digits, symbols ignored")
    public boolean IsPhone(String text) {
        String digits = (String.valueOf(text).replaceAll("[^0-9]", ""));
        return String.valueOf(digits).length() >= 10 && String.valueOf(digits).length() <= 11;
    }

    @SimpleFunction(description = "")
    public boolean IsBlank(String text) {
        return String.valueOf(String.valueOf(text).trim()).trim().isEmpty();
    }
}
