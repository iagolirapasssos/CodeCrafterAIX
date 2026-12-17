package com.example.viewtools;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.AndroidViewComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * Changes Android views
 */
@Extension(
    description = "Changes Android views",
    icon = "icon.png"
)
public class ViewTools extends AndroidNonvisibleComponent {

    public ViewTools(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public void SetBackground(AndroidViewComponent component, int color) {
        (component.getView()).setBackgroundColor(color);
    }

    @SimpleFunction(description = "Degrees")
    public void SetRotation(AndroidViewComponent component, double degrees) {
        (component.getView()).setRotation((float) toNumber(degrees));
    }

    @SimpleFunction(description = "0 to 1")
    public void SetAlpha(AndroidViewComponent component, double alpha) {
        (component.getView()).setAlpha((float) toNumber(alpha));
    }

    private static double toNumber(Object value) {
        if (value instanceof Number) return ((Number) value).doubleValue();
        try {
            return Double.parseDouble(String.valueOf(value).trim());
        } catch (NumberFormatException e) {
            return 0;
        }
    }
}
