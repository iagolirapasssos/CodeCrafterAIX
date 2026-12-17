package com.example.passwordgenerator;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * Random passwords
 */
@Extension(
    description = "Random passwords",
    icon = "icon.png"
)
public class PasswordGenerator extends AndroidNonvisibleComponent {

    public PasswordGenerator(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public String Generate(int length, boolean useSymbols) {
        String chars = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        if (useSymbols) {
            chars += "!@#$%&*?";
        }
        String password = "";
        for (int iIWbV = 0; iIWbV < length; iIWbV++) {
            password += String.valueOf(String.valueOf(chars).charAt((int) (randomInt(0, String.valueOf(chars).length() - 1))));
        }
        return password;
    }

    @SimpleFunction(description = "weak, medium or strong")
    public String Strength(String password) {
        int score = 0;
        if (String.valueOf(password).length() >= 8) {
            score++;
        }
        if (String.valueOf(password).matches(String.valueOf(".*[0-9].*"))) {
            score++;
        }
        if (String.valueOf(password).matches(String.valueOf(".*[A-Z].*"))) {
            score++;
        }
        if (String.valueOf(password).matches(String.valueOf(".*[^A-Za-z0-9].*"))) {
            score++;
        }
        if (score <= 1) {
            return "weak";
        } else if (score <= 3) {
            return "medium";
        } else {
            return "strong";
        }
    }

    private static int randomInt(double from, double to) {
        int a = (int) Math.ceil(Math.min(from, to));
        int b = (int) Math.floor(Math.max(from, to));
        return a + (int) Math.floor(Math.random() * (b - a + 1));
    }
}
