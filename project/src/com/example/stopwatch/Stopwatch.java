package com.example.stopwatch;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.PropertyCategory;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.annotations.SimpleProperty;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * Measures elapsed time
 */
@Extension(
    description = "Measures elapsed time",
    icon = "icon.png"
)
public class Stopwatch extends AndroidNonvisibleComponent {

    public Stopwatch(ComponentContainer container) {
        super(container.$form());
    }

    private long startedAt = 0;

    private long elapsed = 0;

    private boolean running = false;

    @SimpleFunction(description = "")
    public void Start() {
        if (!running) {
            startedAt = System.currentTimeMillis();
            running = true;
        }
    }

    @SimpleFunction(description = "")
    public void Stop() {
        if (running) {
            elapsed += System.currentTimeMillis() - startedAt;
            running = false;
        }
    }

    @SimpleFunction(description = "")
    public void Reset() {
        elapsed = 0;
        running = false;
    }

    @SimpleProperty(description = "", category = PropertyCategory.BEHAVIOR)
    public long ElapsedMillis() {
        return running ? elapsed + (System.currentTimeMillis() - startedAt) : elapsed;
    }

    @SimpleProperty(description = "", category = PropertyCategory.BEHAVIOR)
    public boolean Running() {
        return running;
    }
}
