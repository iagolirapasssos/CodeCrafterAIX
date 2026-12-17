package com.example.weather;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleEvent;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.EventDispatcher;
import com.google.appinventor.components.runtime.util.AsynchUtil;
import com.google.appinventor.components.runtime.util.ErrorMessages;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

import org.json.JSONObject;

/**
 * Current temperature from Open-Meteo
 */
@Extension(
    description = "Current temperature from Open-Meteo",
    icon = "icon.png"
)
public class Weather extends AndroidNonvisibleComponent {

    public Weather(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public void GetTemperature(double latitude, double longitude) {
        String url = "https://api.open-meteo.com/v1/forecast?current_weather=true&latitude=" + latitude + "&longitude=" + longitude;
        AsynchUtil.runAsynchronously(new Runnable() {
            @Override
            public void run() {
                try {
                    String body = httpGet(String.valueOf(url));
                    String current = String.valueOf(new JSONObject(String.valueOf(body)).opt(String.valueOf("current_weather")));
                    double temperature = toNumber(new JSONObject(String.valueOf(current)).opt(String.valueOf("temperature")));
                    form.runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            GotTemperature(temperature);
                        }
                    });
                } catch (Exception e) {
                    String message = String.valueOf(e.getMessage());
                    form.runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            form.dispatchErrorOccurredEvent(Weather.this, "GetTemperature", ErrorMessages.ERROR_EXTENSION_ERROR, 1, "Weather", String.valueOf(message));
                        }
                    });
                }
            }
        });
    }

    @SimpleEvent(description = "Temperature in Celsius.")
    public void GotTemperature(double celsius) {
        EventDispatcher.dispatchEvent(this, "GotTemperature", celsius);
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

    private static double toNumber(Object value) {
        if (value instanceof Number) return ((Number) value).doubleValue();
        try {
            return Double.parseDouble(String.valueOf(value).trim());
        } catch (NumberFormatException e) {
            return 0;
        }
    }
}
