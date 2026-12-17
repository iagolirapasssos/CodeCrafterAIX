package com.example.webtext;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleEvent;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.EventDispatcher;
import com.google.appinventor.components.runtime.util.AsynchUtil;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Simple HTTP GET
 */
@Extension(
    description = "Simple HTTP GET",
    icon = "icon.png"
)
public class WebText extends AndroidNonvisibleComponent {

    public WebText(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "Downloads the page and fires GotText or Failed")
    public void Get(String url) {
        AsynchUtil.runAsynchronously(new Runnable() {
            @Override
            public void run() {
                try {
                    String body = httpGet(String.valueOf(url));
                    form.runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            GotText(body);
                        }
                    });
                } catch (IOException e) {
                    String message = String.valueOf(e.getMessage());
                    form.runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            Failed(message);
                        }
                    });
                }
            }
        });
    }

    @SimpleEvent(description = "The download finished.")
    public void GotText(String text) {
        EventDispatcher.dispatchEvent(this, "GotText", text);
    }

    @SimpleEvent(description = "The download failed.")
    public void Failed(String message) {
        EventDispatcher.dispatchEvent(this, "Failed", message);
    }

    private static String httpGet(String address) throws IOException {
        HttpURLConnection connection = (HttpURLConnection) new URL(address).openConnection();
        connection.setConnectTimeout(15000);
        connection.setReadTimeout(15000);
        try {
            InputStream in = connection.getResponseCode() >= 400
                ? connection.getErrorStream() : connection.getInputStream();
            BufferedReader reader = new BufferedReader(new InputStreamReader(in, "UTF-8"));
            StringBuilder out = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                out.append(line).append('\n');
            }
            reader.close();
            return out.toString().trim();
        } finally {
            connection.disconnect();
        }
    }
}
