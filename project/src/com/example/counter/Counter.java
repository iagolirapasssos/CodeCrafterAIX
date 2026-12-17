package com.example.counter;

import com.google.appinventor.components.annotations.DesignerProperty;
import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.PropertyCategory;
import com.google.appinventor.components.annotations.SimpleEvent;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.annotations.SimpleProperty;
import com.google.appinventor.components.common.PropertyTypeConstants;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.EventDispatcher;

/**
 * A counter that fires an event at a limit
 */
@Extension(
    description = "A counter that fires an event at a limit",
    icon = "icon.png"
)
public class Counter extends AndroidNonvisibleComponent {

    public Counter(ComponentContainer container) {
        super(container.$form());
    }

    private int propStep = 1;

    @SimpleProperty(description = "How much each Increment adds.", category = PropertyCategory.BEHAVIOR)
    public int Step() {
        return propStep;
    }

    @DesignerProperty(editorType = PropertyTypeConstants.PROPERTY_TYPE_INTEGER, defaultValue = "1")
    @SimpleProperty
    public void Step(int value) {
        this.propStep = value;
    }

    private int propLimit = 10;

    @SimpleProperty(description = "Value that fires LimitReached.", category = PropertyCategory.BEHAVIOR)
    public int Limit() {
        return propLimit;
    }

    @DesignerProperty(editorType = PropertyTypeConstants.PROPERTY_TYPE_INTEGER, defaultValue = "10")
    @SimpleProperty
    public void Limit(int value) {
        this.propLimit = value;
    }

    private int count = 0;

    @SimpleFunction(description = "Adds Step and returns the new value.")
    public int Increment() {
        count += propStep;
        if (count >= propLimit) {
            LimitReached(count);
        }
        return count;
    }

    @SimpleFunction(description = "Goes back to zero.")
    public void Reset() {
        count = 0;
    }

    @SimpleProperty(description = "Current value.", category = PropertyCategory.BEHAVIOR)
    public int Value() {
        return count;
    }

    @SimpleEvent(description = "Fired when the counter reaches Limit.")
    public void LimitReached(int value) {
        EventDispatcher.dispatchEvent(this, "LimitReached", value);
    }
}
