package com.example.clipboard;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.widget.Toast;

/**
 * Copy and paste
 */
@Extension(
    description = "Copy and paste",
    icon = "icon.png"
)
public class Clipboard extends AndroidNonvisibleComponent {

    public Clipboard(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public void Copy(String text) {
        ((ClipboardManager) form.getSystemService(Context.CLIPBOARD_SERVICE))
            .setPrimaryClip(ClipData.newPlainText("text", String.valueOf(text)));
        Toast.makeText(form, String.valueOf("Copied"), Toast.LENGTH_SHORT).show();
    }

    @SimpleFunction(description = "")
    public String Paste() {
        return clipboardText();
    }

    private String clipboardText() {
        ClipboardManager manager = (ClipboardManager) form.getSystemService(Context.CLIPBOARD_SERVICE);
        ClipData clip = manager.getPrimaryClip();
        if (clip == null || clip.getItemCount() == 0) return "";
        CharSequence text = clip.getItemAt(0).coerceToText(form);
        return text == null ? "" : text.toString();
    }
}
