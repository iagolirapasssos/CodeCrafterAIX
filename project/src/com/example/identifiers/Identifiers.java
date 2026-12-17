package com.example.identifiers;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * IDs and codes
 */
@Extension(
    description = "IDs and codes",
    icon = "icon.png"
)
public class Identifiers extends AndroidNonvisibleComponent {

    public Identifiers(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public String NewUuid() {
        return (java.util.UUID.randomUUID().toString());
    }

    @SimpleFunction(description = "First characters of a UUID, uppercase")
    public String ShortCode(int length) {
        String id = String.valueOf(NewUuid()).replace(String.valueOf("-"), String.valueOf(""));
        return String.valueOf(String.valueOf(id).substring((int) (0), (int) (Math.min(length, 32)))).toUpperCase();
    }
}
