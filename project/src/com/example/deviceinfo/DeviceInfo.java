package com.example.deviceinfo;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.PropertyCategory;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.annotations.SimpleProperty;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

import android.os.Build;

import java.util.Locale;

/**
 * Information about the phone
 */
@Extension(
    description = "Information about the phone",
    icon = "icon.png"
)
public class DeviceInfo extends AndroidNonvisibleComponent {

    public DeviceInfo(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleProperty(description = "", category = PropertyCategory.BEHAVIOR)
    public String Model() {
        return Build.MODEL;
    }

    @SimpleProperty(description = "", category = PropertyCategory.BEHAVIOR)
    public String Manufacturer() {
        return Build.MANUFACTURER;
    }

    @SimpleProperty(description = "", category = PropertyCategory.BEHAVIOR)
    public String AndroidVersion() {
        return Build.VERSION.RELEASE;
    }

    @SimpleProperty(description = "", category = PropertyCategory.BEHAVIOR)
    public int ApiLevel() {
        return Build.VERSION.SDK_INT;
    }

    @SimpleProperty(description = "", category = PropertyCategory.BEHAVIOR)
    public String Language() {
        return Locale.getDefault().getLanguage();
    }

    @SimpleFunction(description = "")
    public String Summary() {
        return Build.MANUFACTURER + " " + Build.MODEL + ", Android " + Build.VERSION.RELEASE;
    }
}
