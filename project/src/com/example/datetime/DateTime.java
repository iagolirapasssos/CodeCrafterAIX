package com.example.datetime;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Dates and times
 */
@Extension(
    description = "Dates and times",
    icon = "icon.png"
)
public class DateTime extends AndroidNonvisibleComponent {

    public DateTime(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "Milliseconds since 1970")
    public long Now() {
        return System.currentTimeMillis();
    }

    @SimpleFunction(description = "")
    public String Today() {
        return new SimpleDateFormat(String.valueOf("dd/MM/yyyy"), Locale.getDefault()).format(new Date((long) (System.currentTimeMillis())));
    }

    @SimpleFunction(description = "Pattern like dd/MM/yyyy HH:mm")
    public String Format(long millis, String pattern) {
        return new SimpleDateFormat(String.valueOf(pattern), Locale.getDefault()).format(new Date((long) (millis)));
    }

    @SimpleFunction(description = "")
    public int DaysBetween(long startMillis, long endMillis) {
        return (int) ((endMillis - startMillis) / 86400000);
    }
}
