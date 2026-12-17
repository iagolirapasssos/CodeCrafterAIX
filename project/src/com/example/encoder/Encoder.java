package com.example.encoder;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.util.ErrorMessages;

/**
 * Base64 and hashes
 */
@Extension(
    description = "Base64 and hashes",
    icon = "icon.png"
)
public class Encoder extends AndroidNonvisibleComponent {

    public Encoder(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public String ToBase64(String text) {
        return (android.util.Base64.encodeToString(String.valueOf(text).getBytes(java.nio.charset.Charset.forName("UTF-8")), android.util.Base64.NO_WRAP));
    }

    @SimpleFunction(description = "")
    public String FromBase64(String text) {
        try {
            return (new String(android.util.Base64.decode(text, android.util.Base64.NO_WRAP), java.nio.charset.Charset.forName("UTF-8")));
        } catch (Exception e) {
            form.dispatchErrorOccurredEvent(Encoder.this, "FromBase64", ErrorMessages.ERROR_EXTENSION_ERROR, 1, "Encoder", String.valueOf("Invalid Base64 text"));
            return "";
        }
    }

    @SimpleFunction(description = "Hex SHA-256 hash")
    public String Sha256(String text) {
        try {
            byte[] hash = java.security.MessageDigest.getInstance("SHA-256").digest(String.valueOf(text).getBytes(java.nio.charset.Charset.forName("UTF-8")));
            String out = "";
            for (byte value : hash) out += String.format("%02x", value);
            return out;
        } catch (Exception e) {
            form.dispatchErrorOccurredEvent(Encoder.this, "Sha256", ErrorMessages.ERROR_EXTENSION_ERROR, 1, "Encoder", String.valueOf(e.getMessage()));
            return "";
        }
    }
}
