package com.example.texttools;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * Everyday text helpers
 */
@Extension(
    description = "Everyday text helpers",
    icon = "icon.png"
)
public class TextTools extends AndroidNonvisibleComponent {

    public TextTools(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public String Reverse(String text) {
        return new StringBuilder(String.valueOf(text)).reverse().toString();
    }

    @SimpleFunction(description = "")
    public String Upper(String text) {
        return String.valueOf(text).toUpperCase();
    }

    @SimpleFunction(description = "")
    public String TitleCase(String text) {
        return titleCase(String.valueOf(text));
    }

    @SimpleFunction(description = "Ignores spaces and case")
    public boolean IsPalindrome(String text) {
        String clean = String.valueOf(String.valueOf(text).replace(String.valueOf(" "), String.valueOf(""))).toLowerCase();
        return String.valueOf(clean).equals(String.valueOf(new StringBuilder(String.valueOf(clean)).reverse().toString()));
    }

    @SimpleFunction(description = "")
    public String Replace(String text, String find, String replacement) {
        return String.valueOf(text).replace(String.valueOf(find), String.valueOf(replacement));
    }

    private static String titleCase(String text) {
        StringBuilder out = new StringBuilder();
        boolean start = true;
        for (char c : text.toCharArray()) {
            out.append(start ? Character.toUpperCase(c) : Character.toLowerCase(c));
            start = Character.isWhitespace(c);
        }
        return out.toString();
    }
}
