package com.example.sharer;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

import android.content.Intent;
import android.net.Uri;

/**
 * Share text and open pages
 */
@Extension(
    description = "Share text and open pages",
    icon = "icon.png"
)
public class Sharer extends AndroidNonvisibleComponent {

    public Sharer(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public void ShareText(String text) {
        Intent shareIntent = new Intent(Intent.ACTION_SEND);
        shareIntent.setType("text/plain");
        shareIntent.putExtra(Intent.EXTRA_TEXT, String.valueOf(text));
        form.startActivity(Intent.createChooser(shareIntent, String.valueOf("Share with")));
    }

    @SimpleFunction(description = "")
    public void OpenUrl(String url) {
        if (!String.valueOf(url).startsWith(String.valueOf("http"))) {
            url = "https://" + url;
        }
        form.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(String.valueOf(url))));
    }
}
