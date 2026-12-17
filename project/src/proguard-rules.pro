-keep @com.google.appinventor.components.annotations.Extension public class * {
  public *;
}
-keepnames class * implements com.google.appinventor.components.common.OptionList {
  *;
}
-dontwarn androidx.annotation.**
