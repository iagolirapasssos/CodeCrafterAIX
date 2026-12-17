package com.example.appstate;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleEvent;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.EventDispatcher;
import com.google.appinventor.components.runtime.OnPauseListener;
import com.google.appinventor.components.runtime.OnResumeListener;

/**
 * Lifecycle events
 */
@Extension(
    description = "Lifecycle events",
    icon = "icon.png"
)
public class AppState extends AndroidNonvisibleComponent
        implements OnPauseListener, OnResumeListener {

    public AppState(ComponentContainer container) {
        super(container.$form());
        form.registerForOnPause(this);
        form.registerForOnResume(this);
    }

    private long pausedAt = 0;

    @Override
    public void onPause() {
        pausedAt = System.currentTimeMillis();
        Paused();
    }

    @Override
    public void onResume() {
        if (pausedAt > 0) {
            Resumed(System.currentTimeMillis() - pausedAt);
        }
    }

    @SimpleEvent(description = "The app went to the background.")
    public void Paused() {
        EventDispatcher.dispatchEvent(this, "Paused");
    }

    @SimpleEvent(description = "The app came back.")
    public void Resumed(long awayMillis) {
        EventDispatcher.dispatchEvent(this, "Resumed", awayMillis);
    }
}
