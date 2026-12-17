package com.example.helloworld;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * Says hello
 */
@Extension(
    description = "Says hello",
    icon = "icon.png"
)
public class HelloWorld extends AndroidNonvisibleComponent {

    public HelloWorld(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "Returns a greeting for the given name.")
    public String Greet(String name) {
        return "Hello, " + name + "!";
    }
}
