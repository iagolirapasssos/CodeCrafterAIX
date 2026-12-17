package com.example.dice;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleEvent;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.EventDispatcher;
import com.google.appinventor.components.runtime.util.YailList;

import java.util.ArrayList;
import java.util.List;

/**
 * Random numbers
 */
@Extension(
    description = "Random numbers",
    icon = "icon.png"
)
public class Dice extends AndroidNonvisibleComponent {

    public Dice(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "Rolls one die")
    public int Roll(int sides) {
        int value = randomInt(1, sides);
        if (value == sides) {
            TopValue(value);
        }
        return value;
    }

    @SimpleFunction(description = "Rolls several dice")
    public YailList RollMany(int count, int sides) {
        List<Object> rolls = new ArrayList<Object>();
        for (int iiH5p = 0; iiH5p < count; iiH5p++) {
            rolls.add(randomInt(1, sides));
        }
        return YailList.makeList(rolls);
    }

    @SimpleFunction(description = "")
    public int RandomBetween(int from, int to) {
        return randomInt(from, to);
    }

    @SimpleFunction(description = "True with the given probability (0 to 1)")
    public boolean Chance(double probability) {
        return Math.random() < probability;
    }

    @SimpleEvent(description = "A die showed its highest face.")
    public void TopValue(int value) {
        EventDispatcher.dispatchEvent(this, "TopValue", value);
    }

    private static int randomInt(double from, double to) {
        int a = (int) Math.ceil(Math.min(from, to));
        int b = (int) Math.floor(Math.max(from, to));
        return a + (int) Math.floor(Math.random() * (b - a + 1));
    }
}
