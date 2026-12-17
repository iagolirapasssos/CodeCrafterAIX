package com.example.storage;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

import android.content.Context;

/**
 * Simple key/value storage
 */
@Extension(
    description = "Simple key/value storage",
    icon = "icon.png"
)
public class Storage extends AndroidNonvisibleComponent {

    public Storage(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public void Save(String key, String value) {
        form.getSharedPreferences("Storage", Context.MODE_PRIVATE).edit()
            .putString(String.valueOf(key), String.valueOf(value)).apply();
    }

    @SimpleFunction(description = "")
    public String Load(String key, String fallback) {
        return form.getSharedPreferences("Storage", Context.MODE_PRIVATE).getString(String.valueOf(key), String.valueOf(fallback));
    }

    @SimpleFunction(description = "Counts how many times it was called, across sessions")
    public int LaunchCount() {
        int count = Integer.parseInt(String.valueOf(form.getSharedPreferences("Storage", Context.MODE_PRIVATE).getString(String.valueOf("launches"), String.valueOf("0"))).trim()) + 1;
        form.getSharedPreferences("Storage", Context.MODE_PRIVATE).edit()
            .putString(String.valueOf("launches"), String.valueOf(String.valueOf(count))).apply();
        return count;
    }
}
