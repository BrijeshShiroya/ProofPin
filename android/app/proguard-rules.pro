# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# Nitro modules (nitro-modules, nitro-geolocation, nitro-image, vision-camera)
# and Skia create and call these classes from C++ via JNI, which R8 cannot see.
# None of them ship consumer rules, so without these the release build crashes.
-keep class com.margelo.nitro.** { *; }
-keep class com.reactnative.skia.** { *; }
-keepclasseswithmembernames,includedescriptorclasses class * {
    native <methods>;
}
