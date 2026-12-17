package com.example.backgroundsum;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleEvent;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.EventDispatcher;
import com.google.appinventor.components.runtime.util.AsynchUtil;

/**
 * Background work
 */
@Extension(
    description = "Background work",
    icon = "icon.png"
)
public class BackgroundSum extends AndroidNonvisibleComponent {

    public BackgroundSum(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "Adds 1 + 2 + ... + n without freezing the app")
    public void SumUpTo(int n) {
        AsynchUtil.runAsynchronously(new Runnable() {
            @Override
            public void run() {
                long total = 0;
                for (int i = 1; i <= n; i += 1) {
                    total += i;
                }
                long result = total;
                form.runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        Finished(result);
                    }
                });
            }
        });
    }

    @SimpleEvent(description = "The sum is ready.")
    public void Finished(long result) {
        EventDispatcher.dispatchEvent(this, "Finished", result);
    }
}
