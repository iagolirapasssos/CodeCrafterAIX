package com.example.sequences;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;

/**
 * Factorial and Fibonacci
 */
@Extension(
    description = "Factorial and Fibonacci",
    icon = "icon.png"
)
public class Sequences extends AndroidNonvisibleComponent {

    public Sequences(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "n! (n up to 20)")
    public long Factorial(int n) {
        long result = 1;
        for (int i = 2; i <= n; i += 1) {
            result *= i;
        }
        return result;
    }

    @SimpleFunction(description = "n-th Fibonacci number")
    public long Fibonacci(int n) {
        long a = 0;
        long b = 1;
        for (int iVXeP = 0; iVXeP < n; iVXeP++) {
            long next = a + b;
            a = b;
            b = next;
        }
        return a;
    }
}
