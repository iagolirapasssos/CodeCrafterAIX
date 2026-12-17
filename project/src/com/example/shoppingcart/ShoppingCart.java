package com.example.shoppingcart;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleEvent;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.EventDispatcher;
import com.google.appinventor.components.runtime.util.YailDictionary;

import java.util.ArrayList;
import java.util.List;

/**
 * A small shopping cart
 */
@Extension(
    description = "A small shopping cart",
    icon = "icon.png"
)
public class ShoppingCart extends AndroidNonvisibleComponent {

    public ShoppingCart(ComponentContainer container) {
        super(container.$form());
    }

    private final YailDictionary items = new YailDictionary();

    @SimpleFunction(description = "Adds or replaces an item")
    public void AddItem(String name, double price) {
        items.put(name, price);
        CartChanged(items.size());
    }

    @SimpleFunction(description = "")
    public void RemoveItem(String name) {
        items.remove(name);
        CartChanged(items.size());
    }

    @SimpleFunction(description = "")
    public double Total() {
        double total = 0;
        for (Object priceObj : (new ArrayList<Object>(items.values()))) {
            double price = toNumber(priceObj);
            total += price;
        }
        return total;
    }

    @SimpleFunction(description = "")
    public YailDictionary Items() {
        return items;
    }

    @SimpleEvent(description = "Fired after any change.")
    public void CartChanged(int itemCount) {
        EventDispatcher.dispatchEvent(this, "CartChanged", itemCount);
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
