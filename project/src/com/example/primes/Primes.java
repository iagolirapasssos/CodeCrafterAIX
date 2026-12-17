package com.example.primes;

import com.google.appinventor.components.annotations.Extension;
import com.google.appinventor.components.annotations.SimpleFunction;
import com.google.appinventor.components.runtime.AndroidNonvisibleComponent;
import com.google.appinventor.components.runtime.ComponentContainer;
import com.google.appinventor.components.runtime.util.YailList;

import java.util.ArrayList;
import java.util.List;

/**
 * Prime number tools
 */
@Extension(
    description = "Prime number tools",
    icon = "icon.png"
)
public class Primes extends AndroidNonvisibleComponent {

    public Primes(ComponentContainer container) {
        super(container.$form());
    }

    @SimpleFunction(description = "")
    public boolean IsPrime(int number) {
        return isPrime(number);
    }

    @SimpleFunction(description = "All primes from 2 to limit")
    public YailList PrimesUpTo(int limit) {
        List<Object> result = new ArrayList<Object>();
        for (int i = 2; i <= limit; i += 1) {
            if (isPrime(i)) {
                result.add(i);
            }
        }
        return YailList.makeList(result);
    }

    @SimpleFunction(description = "")
    public boolean IsEven(int number) {
        return number % 2 == 0;
    }

    private static boolean isPrime(double value) {
        if (value < 2 || value % 1 != 0) return false;
        long n = (long) value;
        for (long d = 2; d * d <= n; d++) {
            if (n % d == 0) return false;
        }
        return true;
    }
}
