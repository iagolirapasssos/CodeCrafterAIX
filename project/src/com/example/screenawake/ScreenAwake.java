package com.example.screenawake;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * Keeps the screen on
 */
@Extension(
    description = "Keeps the screen on",
    icon = "icon.png"
)
public class ScreenAwake extends AndroidNonvisibleComponent {

    public ScreenAwake(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public void KeepScreenOn(boolean enabled) {
        if (enabled) {
            form.getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        } else {
            form.getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        }
    }

    @SimpleFunction(description = "0 to 1, only for this screen")
    public void SetBrightness(double level) {
        android.view.WindowManager.LayoutParams params = form.getWindow().getAttributes();
        params.screenBrightness = (float) Math.max(0.01, Math.min(1, level));
        form.getWindow().setAttributes(params);
    }
}
