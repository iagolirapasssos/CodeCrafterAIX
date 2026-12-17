package com.example.listtools;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.util.YailList;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.regex.Pattern;

/**
 * List helpers
 */
@Extension(
    description = "List helpers",
    icon = "icon.png"
)
public class ListTools extends AndroidNonvisibleComponent {

    public ListTools(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "Numbers by value, text alphabetically")
    public YailList Sort(YailList items, boolean descending) {
        List<Object> copy = new ArrayList<Object>(Arrays.asList(items.toArray()));
        if (descending) {
            sortList(copy, true);
        } else {
            sortList(copy, false);
        }
        return YailList.makeList(copy);
    }

    @SimpleFunction(description = "")
    public YailList Shuffle(YailList items) {
        List<Object> copy = new ArrayList<Object>(Arrays.asList(items.toArray()));
        java.util.Collections.shuffle(copy);
        return YailList.makeList(copy);
    }

    @SimpleFunction(description = "")
    public String Join(YailList items, String separator) {
        return joinList(new ArrayList<Object>(Arrays.asList(items.toArray())), String.valueOf(separator));
    }

    @SimpleFunction(description = "")
    public YailList Split(String text, String separator) {
        return YailList.makeList(new ArrayList<Object>(Arrays.asList(String.valueOf(text).split(Pattern.quote(String.valueOf(separator))))));
    }

    @SimpleFunction(description = "Empty text when the list is empty")
    public Object RandomItem(YailList items) {
        List<Object> copy = new ArrayList<Object>(Arrays.asList(items.toArray()));
        if (copy.isEmpty()) {
            return "";
        }
        return copy.get((int) (randomInt(0, copy.size() - 1)));
    }

    private static void sortList(List<Object> list, final boolean descending) {
        Collections.sort(list, new Comparator<Object>() {
            @Override
            public int compare(Object a, Object b) {
                int result;
                if (a instanceof Number && b instanceof Number) {
                    result = Double.compare(((Number) a).doubleValue(), ((Number) b).doubleValue());
                } else {
                    result = String.valueOf(a).compareToIgnoreCase(String.valueOf(b));
                }
                return descending ? -result : result;
            }
        });
    }

    private static String joinList(List<?> list, String separator) {
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) out.append(separator);
            out.append(String.valueOf(list.get(i)));
        }
        return out.toString();
    }

    private static int randomInt(double from, double to) {
        int a = (int) Math.ceil(Math.min(from, to));
        int b = (int) Math.floor(Math.max(from, to));
        return a + (int) Math.floor(Math.random() * (b - a + 1));
    }
}
