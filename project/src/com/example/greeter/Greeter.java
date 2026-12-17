package com.example.greeter;

import com.google.appinventor.components.annotations.DesignerProperty;
import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.PropertyCategory;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.annotations.SimpleProperty;
import com.google.appinventor.components.common.PropertyTypeConstants;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * Greets the person set in the Designer
 */
@Extension(
    description = "Greets the person set in the Designer",
    icon = "icon.png"
)
public class Greeter extends AndroidNonvisibleComponent {

    public Greeter(ComponentContainer container) {
        super(container.$form());
    }

    private String propPersonName = "Maria";

    @SimpleProperty(description = "Name used by Greet.", category = PropertyCategory.BEHAVIOR)
    public String PersonName() {
        return propPersonName;
    }

    @DesignerProperty(editorType = PropertyTypeConstants.PROPERTY_TYPE_STRING, defaultValue = "Maria")
    @SimpleProperty
    public void PersonName(String value) {
        this.propPersonName = value;
    }

    private boolean propExcited = true;

    @SimpleProperty(description = "Adds an exclamation mark.", category = PropertyCategory.BEHAVIOR)
    public boolean Excited() {
        return propExcited;
    }

    @DesignerProperty(editorType = PropertyTypeConstants.PROPERTY_TYPE_BOOLEAN, defaultValue = "True")
    @SimpleProperty
    public void Excited(boolean value) {
        this.propExcited = value;
    }

    @SimpleFunction(description = "Greets PersonName.")
    public String Greet() {
        String message = "Hello, " + propPersonName;
        if (propExcited) {
            message += "!";
        }
        return message;
    }
}
