package com.example.simpletimer;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleEvent;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.EventDispatcher;

import android.os.Handler;
import android.os.Looper;

/**
 * One-shot timer
 */
@Extension(
    description = "One-shot timer",
    icon = "icon.png"
)
public class SimpleTimer extends AndroidNonvisibleComponent {

    public SimpleTimer(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "Fires Finished after the given milliseconds")
    public void Start(int milliseconds, String tag) {
        new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
            @Override
            public void run() {
                Finished(tag);
            }
        }, (long) (milliseconds));
    }

    @SimpleEvent(description = "The time is up.")
    public void Finished(String tag) {
        EventDispatcher.dispatchEvent(this, "Finished", tag);
    }
}
