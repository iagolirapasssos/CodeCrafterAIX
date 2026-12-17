package com.example.colors;

import com.google.appinventor.components.annotations.DesignerProperty;
import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.PropertyCategory;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.annotations.SimpleProperty;
import com.google.appinventor.components.common.PropertyTypeConstants;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

import android.graphics.Color;

/**
 * Color helpers
 */
@Extension(
    description = "Color helpers",
    icon = "icon.png"
)
public class Colors extends AndroidNonvisibleComponent {

    public Colors(ComponentContainer container) {
        super(container.$form());
    }

    private int propAccent = 0xFF2196F3;

    @SimpleProperty(description = "A color set in the Designer.", category = PropertyCategory.APPEARANCE)
    public int Accent() {
        return propAccent;
    }

    @DesignerProperty(editorType = PropertyTypeConstants.PROPERTY_TYPE_COLOR, defaultValue = "&HFF2196F3")
    @SimpleProperty
    public void Accent(int value) {
        this.propAccent = value;
    }

    @SimpleFunction(description = "")
    public int MakeColor(int red, int green, int blue) {
        return Color.argb((int) (255), (int) (red), (int) (green), (int) (blue));
    }

    @SimpleFunction(description = "Like #FF5722")
    public int FromHex(String hex) {
        return Color.parseColor(String.valueOf(hex));
    }

    @SimpleFunction(description = "")
    public String ToHex(int color) {
        return String.format("#%06X", 0xFFFFFF & (int) (color));
    }

    @SimpleFunction(description = "")
    public int Red(int color) {
        return Color.red((int) (color));
    }

    @SimpleFunction(description = "Half as bright")
    public int Darker(int color) {
        return Color.argb((int) (Color.alpha((int) (color))), (int) (Color.red((int) (color)) / 2), (int) (Color.green((int) (color)) / 2), (int) (Color.blue((int) (color)) / 2));
    }

    @SimpleFunction(description = "Returns Accent")
    public int AccentColor() {
        return propAccent;
    }
}
