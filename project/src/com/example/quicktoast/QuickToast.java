package com.example.quicktoast;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

import android.util.Log;
import android.widget.Toast;

/**
 * Shows toast messages
 */
@Extension(
    description = "Shows toast messages",
    icon = "icon.png"
)
public class QuickToast extends AndroidNonvisibleComponent {

    public QuickToast(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public void ShowShort(String message) {
        Toast.makeText(form, String.valueOf(message), Toast.LENGTH_SHORT).show();
    }

    @SimpleFunction(description = "")
    public void ShowLong(String message) {
        Toast.makeText(form, String.valueOf(message), Toast.LENGTH_LONG).show();
    }

    @SimpleFunction(description = "Toast and Logcat")
    public void ShowAndLog(String message) {
        Toast.makeText(form, String.valueOf(message), Toast.LENGTH_SHORT).show();
        Log.d("QuickToast", String.valueOf(message));
    }
}
