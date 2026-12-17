package com.example.jsonreader;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.util.ErrorMessages;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * Reads JSON objects
 */
@Extension(
    description = "Reads JSON objects",
    icon = "icon.png"
)
public class JsonReader extends AndroidNonvisibleComponent {

    public JsonReader(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "Value of key, or empty text")
    public String GetValue(String json, String key) {
        try {
            return String.valueOf(new JSONObject(String.valueOf(json)).opt(String.valueOf(key)));
        } catch (JSONException e) {
            form.dispatchErrorOccurredEvent(JsonReader.this, "GetValue", ErrorMessages.ERROR_EXTENSION_ERROR, 1, "JsonReader", String.valueOf("Invalid JSON"));
            return "";
        }
    }

    @SimpleFunction(description = "")
    public boolean IsValid(String json) {
        try {
            new org.json.JSONObject(json);
            return true;
        } catch (JSONException e) {
            return false;
        }
    }
}
