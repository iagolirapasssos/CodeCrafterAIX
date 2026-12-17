package com.example.wordcounter;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Counts words, vowels and occurrences
 */
@Extension(
    description = "Counts words, vowels and occurrences",
    icon = "icon.png"
)
public class WordCounter extends AndroidNonvisibleComponent {

    public WordCounter(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public int CountWords(String text) {
        int total = 0;
        for (Object wordObj : (new ArrayList<Object>(Arrays.asList(String.valueOf(String.valueOf(text).trim()).split(Pattern.quote(String.valueOf(" "))))))) {
            String word = String.valueOf(wordObj);
            if (!String.valueOf(word).trim().isEmpty()) {
                total++;
            }
        }
        return total;
    }

    @SimpleFunction(description = "")
    public int CountVowels(String text) {
        int total = 0;
        for (char letterChar : String.valueOf(String.valueOf(text).toLowerCase()).toCharArray()) {
            String letter = String.valueOf(letterChar);
            if (String.valueOf("aeiou").contains(String.valueOf(letter))) {
                total++;
            }
        }
        return total;
    }

    @SimpleFunction(description = "How many times find appears in text")
    public int CountOccurrences(String text, String find) {
        return countOccurrences(String.valueOf(text), String.valueOf(find));
    }

    private static int countOccurrences(String text, String find) {
        if (find.isEmpty()) return 0;
        int count = 0;
        int index = text.indexOf(find);
        while (index >= 0) {
            count++;
            index = text.indexOf(find, index + find.length());
        }
        return count;
    }
}
