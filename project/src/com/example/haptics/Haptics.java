package com.example.haptics;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.os.Vibrator;

/**
 * Vibration
 */
@Extension(
    description = "Vibration",
    icon = "icon.png"
)
public class Haptics extends AndroidNonvisibleComponent {

    public Haptics(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public void Vibrate(int milliseconds) {
        ((Vibrator) form.getSystemService(Context.VIBRATOR_SERVICE)).vibrate((long) (milliseconds));
    }

    @SimpleFunction(description = "Three short pulses")
    public void Pulse() {
        ((Vibrator) form.getSystemService(Context.VIBRATOR_SERVICE)).vibrate((long) (150));
        new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
            @Override
            public void run() {
                ((Vibrator) form.getSystemService(Context.VIBRATOR_SERVICE)).vibrate((long) (150));
            }
        }, (long) (300));
        new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
            @Override
            public void run() {
                ((Vibrator) form.getSystemService(Context.VIBRATOR_SERVICE)).vibrate((long) (150));
            }
        }, (long) (600));
    }
}
