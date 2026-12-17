package com.example.agechecker;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.errors.YailRuntimeError;
import com.google.appinventor.components.runtime.util.ErrorMessages;

/**
 * Validates ages
 */
@Extension(
    description = "Validates ages",
    icon = "icon.png"
)
public class AgeChecker extends AndroidNonvisibleComponent {

    public AgeChecker(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "Reports an error for values out of range")
    public boolean CheckAge(int age) {
        if (age < 0 || age > 130) {
            form.dispatchErrorOccurredEvent(AgeChecker.this, "CheckAge", ErrorMessages.ERROR_EXTENSION_ERROR, 1, "AgeChecker", String.valueOf("Invalid age: " + age));
            return false;
        }
        return true;
    }

    @SimpleFunction(description = "")
    public boolean IsAdult(int age) {
        return CheckAge(age) && age >= 18;
    }

    @SimpleFunction(description = "Throws an error that stops the block")
    public int Strict(int age) {
        if (age < 0) {
            throw new YailRuntimeError(String.valueOf("Age cannot be negative"), "AgeChecker");
        }
        return age;
    }
}
