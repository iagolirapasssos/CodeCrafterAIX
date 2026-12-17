package com.example.wordfrequency;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.util.YailDictionary;
import com.google.appinventor.components.runtime.util.YailList;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Counts each word
 */
@Extension(
    description = "Counts each word",
    icon = "icon.png"
)
public class WordFrequency extends AndroidNonvisibleComponent {

    public WordFrequency(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public YailDictionary Count(String text) {
        YailDictionary counts = new YailDictionary();
        for (Object wordObj : (new ArrayList<Object>(Arrays.asList(String.valueOf(String.valueOf(text).toLowerCase()).split(Pattern.quote(String.valueOf(" "))))))) {
            String word = String.valueOf(wordObj);
            if (!String.valueOf(word).trim().isEmpty()) {
                counts.put(word, (int) (toNumber(dictGet(counts, word, 0)) + 1));
            }
        }
        return counts;
    }

    @SimpleFunction(description = "All keys of a dictionary")
    public YailList Keys(YailDictionary dictionary) {
        return YailList.makeList(new ArrayList<Object>(dictionary.keySet()));
    }

    @SimpleFunction(description = "")
    public boolean HasKey(YailDictionary dictionary, String key) {
        return dictionary.containsKey(key);
    }

    private static Object dictGet(Map<?, ?> map, Object key, Object fallback) {
        return map.containsKey(key) ? map.get(key) : fallback;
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
