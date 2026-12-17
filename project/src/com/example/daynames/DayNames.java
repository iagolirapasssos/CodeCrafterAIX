package com.example.daynames;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * Day of week names
 */
@Extension(
    description = "Day of week names",
    icon = "icon.png"
)
public class DayNames extends AndroidNonvisibleComponent {

    public DayNames(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "1 = Sunday ... 7 = Saturday")
    public String DayName(int day) {
        switch (day) {
            case 1: {
                return "Sunday";
            }
            case 2: {
                return "Monday";
            }
            case 3: {
                return "Tuesday";
            }
            case 4: {
                return "Wednesday";
            }
            case 5: {
                return "Thursday";
            }
            case 6: {
                return "Friday";
            }
            case 7: {
                return "Saturday";
            }
            default: {
                return "";
            }
        }
    }

    @SimpleFunction(description = "")
    public boolean IsWeekend(int day) {
        return day == 1 || day == 7;
    }
}
