package com.example.liststats;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.util.YailList;

/**
 * Statistics for number lists
 */
@Extension(
    description = "Statistics for number lists",
    icon = "icon.png"
)
public class ListStats extends AndroidNonvisibleComponent {

    public ListStats(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public double Sum(YailList numbers) {
        double total = 0;
        for (Object valueObj : numbers.toArray()) {
            double value = toNumber(valueObj);
            total += value;
        }
        return total;
    }

    @SimpleFunction(description = "")
    public double Average(YailList numbers) {
        if (numbers.size() == 0) {
            return 0;
        }
        return Sum(numbers) / numbers.size();
    }

    @SimpleFunction(description = "")
    public double Largest(YailList numbers) {
        double best = (Double.NEGATIVE_INFINITY);
        for (Object valueObj : numbers.toArray()) {
            double value = toNumber(valueObj);
            best = Math.max(best, value);
        }
        return best;
    }

    @SimpleFunction(description = "")
    public double Smallest(YailList numbers) {
        double best = (Double.POSITIVE_INFINITY);
        for (Object valueObj : numbers.toArray()) {
            double value = toNumber(valueObj);
            best = Math.min(best, value);
        }
        return best;
    }

    private static double toNumber(Object value) {
        if (value instanceof Number) return ((Number) value).doubleValue();
        try {
            return Double.parseDouble(String.valueOf(value).trim());
        } catch (NumberFormatException e) {
            return 0;
        }
    }
}
