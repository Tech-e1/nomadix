package com.teche.nomadix;

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationManager;
import android.location.Criteria;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.Settings;
import android.util.Log;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;

@CapacitorPlugin(
    name = "MockLocationProvider",
    permissions = {
        @Permission(alias = "location", strings = {
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION
        })
    }
)
public class MockLocationProviderPlugin extends Plugin {

    private static final String TAG = "MockLocationProvider";
    
    private LocationManager locationManager;
    private Handler updateHandler;
    private Runnable locationUpdater;
    private volatile boolean isMockingActive = false;
    private volatile double lastLat = 0;
    private volatile double lastLon = 0;
    private static final long UPDATE_INTERVAL_MS = 1000;
    private static final String[] PROVIDERS_TO_SPOOF = {
        LocationManager.GPS_PROVIDER,
        LocationManager.NETWORK_PROVIDER
    };

    @Override
    public void load() {
        Log.d(TAG, "=== Plugin loaded ===");
        locationManager = (LocationManager) getContext()
            .getSystemService(Context.LOCATION_SERVICE);
        updateHandler = new Handler(Looper.getMainLooper());
    }

    public void onDestroy() {
        Log.d(TAG, "onDestroy - cleaning up");
        clearMockLocationInternal();
    }

    private boolean hasLocationPermission() {
        boolean result = getContext().checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)
            == PackageManager.PERMISSION_GRANTED;
        Log.d(TAG, "Permission check: " + result);
        return result;
    }

    @PluginMethod
    public void setMockLocation(PluginCall call) {
        Log.d(TAG, ">>> setMockLocation called");
        
        Double lat = call.getDouble("latitude");
        Double lon = call.getDouble("longitude");

        Log.d(TAG, "Coordinates: lat=" + lat + ", lon=" + lon);

        if (lat == null || lon == null) {
            Log.w(TAG, "Rejecting: missing coordinates");
            call.reject("Must provide latitude and longitude");
            return;
        }

        clearMockLocationInternal();

        lastLat = lat;
        lastLon = lon;
        isMockingActive = true;

        boolean success = false;
        for (String provider : PROVIDERS_TO_SPOOF) {
            try {
                registerProviderIfNeeded(provider);
                Location mock = new Location(provider);
                mock.setLatitude(lat);
                mock.setLongitude(lon);
                mock.setAltitude(0.0);
                mock.setAccuracy(5f);
                mock.setTime(System.currentTimeMillis());
                mock.setSpeed(0f);
                mock.setBearing(0f);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.JELLY_BEAN_MR1) {
                    mock.setElapsedRealtimeNanos(SystemClock.elapsedRealtimeNanos());
                }
                locationManager.setTestProviderLocation(provider, mock);
                success = true;
                Log.d(TAG, "OK - " + provider + " updated");
            } catch (SecurityException e) {
                Log.e(TAG, "SecurityException for " + provider + ": " + e.getMessage());
            } catch (Exception e) {
                Log.e(TAG, "FAIL - " + provider + ": " + e.getMessage());
            }
        }

        startContinuousUpdates(lat, lon);

        JSObject result = new JSObject();
        result.put("success", success);
        if (success) {
            call.resolve(result);
            Log.d(TAG, "setMockLocation resolved successfully");
        } else {
            call.reject("Failed to set mock location. Ensure Nomadix is set as mock location app in Developer Options and location permission is granted.");
        }
    }

    private void startContinuousUpdates(double lat, double lon) {
        Log.d(TAG, "Starting continuous updates");
        
        locationUpdater = new Runnable() {
            @Override
            public void run() {
                if (isMockingActive) {
                    pushOneUpdate(lat, lon);
                    updateHandler.postDelayed(this, UPDATE_INTERVAL_MS);
                }
            }
        };
        updateHandler.post(locationUpdater);
    }

    private void pushOneUpdate(double lat, double lon) {
        Log.d(TAG, "Pushing update: " + lat + ", " + lon);
        
        for (String provider : PROVIDERS_TO_SPOOF) {
            try {
                registerProviderIfNeeded(provider);
                Location mock = new Location(provider);
                mock.setLatitude(lat);
                mock.setLongitude(lon);
                mock.setAltitude(0.0);
                mock.setAccuracy(5f);
                mock.setTime(System.currentTimeMillis());
                mock.setSpeed(0f);
                mock.setBearing(0f);
                
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.JELLY_BEAN_MR1) {
                    mock.setElapsedRealtimeNanos(SystemClock.elapsedRealtimeNanos());
                }
                
                locationManager.setTestProviderLocation(provider, mock);
                Log.d(TAG, "OK - " + provider + " updated");
                
            } catch (Exception e) {
                Log.e(TAG, "FAIL - " + provider + ": " + e.getMessage());
            }
        }
    }

    private void registerProviderIfNeeded(String provider) {
        try {
            // Always register the test provider so setTestProviderLocation works
            // even when GPS/Network is already enabled on the device
            locationManager.addTestProvider(
                provider, false, false, false, false,
                true, true, true, Criteria.POWER_LOW, Criteria.ACCURACY_FINE
            );
            locationManager.setTestProviderEnabled(provider, true);
            Log.d(TAG, "Registered: " + provider);
        } catch (Exception e) {
            // Provider may already be registered — try to enable it anyway
            try {
                locationManager.setTestProviderEnabled(provider, true);
            } catch (Exception ex) {
                Log.e(TAG, "Register/Enable failed for " + provider + ": " + e.getMessage());
            }
        }
    }

    @PluginMethod
    public void clearMockLocation(PluginCall call) {
        Log.d(TAG, ">>> clearMockLocation called");
        clearMockLocationInternal();
        
        JSObject result = new JSObject();
        result.put("success", true);
        call.resolve(result);
    }

    private void clearMockLocationInternal() {
        Log.d(TAG, "Clearing mock locations");
        isMockingActive = false;
        
        if (locationUpdater != null) {
            updateHandler.removeCallbacks(locationUpdater);
            locationUpdater = null;
        }
        
        for (String provider : PROVIDERS_TO_SPOOF) {
            try {
                locationManager.removeTestProvider(provider);
                Log.d(TAG, "Removed: " + provider);
            } catch (Exception e) {
                // Ignore - may not exist
            }
        }
        
        lastLat = 0;
        lastLon = 0;
    }

    @PluginMethod
    public void checkMockPermission(PluginCall call) {
        Log.d(TAG, ">>> checkMockPermission called");
        
        try {
            locationManager.addTestProvider(
                "test_check",
                false, false, false, false,
                true, true, true, Criteria.POWER_LOW, Criteria.ACCURACY_FINE
            );
            locationManager.removeTestProvider("test_check");

            JSObject result = new JSObject();
            result.put("hasMockPermission", true);
            call.resolve(result);
            Log.d(TAG, "Mock permission: YES");
            
        } catch (SecurityException e) {
            JSObject result = new JSObject();
            result.put("hasMockPermission", false);
            result.put("message", "Select this app as mock location app in Developer Options");
            call.resolve(result);
            Log.e(TAG, "Mock permission: NO - SecurityException");
        }
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        JSObject result = new JSObject();
        result.put("isActive", isMockingActive);
        if (isMockingActive) {
            result.put("latitude", lastLat);
            result.put("longitude", lastLon);
        }
        call.resolve(result);
    }

    @PluginMethod
    public void isLocationEnabled(PluginCall call) {
        boolean enabled = locationManager != null && locationManager.isProviderEnabled(LocationManager.GPS_PROVIDER)
            || locationManager != null && locationManager.isProviderEnabled(LocationManager.NETWORK_PROVIDER);
        JSObject result = new JSObject();
        result.put("enabled", enabled);
        call.resolve(result);
    }

    @PluginMethod
    public void getRealLocation(PluginCall call) {
        Location realLocation = null;

        // Try GPS provider first (most accurate), then network
        if (locationManager != null) {
            if (locationManager.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
                try {
                    realLocation = locationManager.getLastKnownLocation(LocationManager.GPS_PROVIDER);
                } catch (SecurityException e) {
                    Log.e(TAG, "GPS permission denied: " + e.getMessage());
                }
            }
            if (realLocation == null && locationManager.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) {
                try {
                    realLocation = locationManager.getLastKnownLocation(LocationManager.NETWORK_PROVIDER);
                } catch (SecurityException e) {
                    Log.e(TAG, "Network permission denied: " + e.getMessage());
                }
            }
        }

        JSObject result = new JSObject();
        if (realLocation != null) {
            result.put("latitude", realLocation.getLatitude());
            result.put("longitude", realLocation.getLongitude());
            result.put("accuracy", realLocation.getAccuracy());
            result.put("provider", realLocation.getProvider());
            call.resolve(result);
        } else {
            result.put("error", "No real location available. Enable location services and wait for a GPS fix.");
            call.reject("No real location available");
        }
    }

    @PluginMethod
    public void isMockLocationApp(PluginCall call) {
        boolean isDefault = false;
        try {
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M) {
                String mockApp = android.provider.Settings.Secure.getString(
                    getContext().getContentResolver(),
                    android.provider.Settings.Secure.ALLOW_MOCK_LOCATION
                );
                String packageName = getContext().getPackageName();
                isDefault = packageName.equals(mockApp);
            }
        } catch (Exception e) {
            Log.e(TAG, "Failed to check mock location app: " + e.getMessage());
        }
        JSObject result = new JSObject();
        result.put("isDefaultMockApp", isDefault);
        call.resolve(result);
    }

    @PluginMethod
    public void unsetMockLocationApp(PluginCall call) {
        try {
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M) {
                // Requires android.permission.WRITE_SECURE_SETTINGS
                Settings.Secure.putString(
                    getContext().getContentResolver(),
                    Settings.Secure.ALLOW_MOCK_LOCATION,
                    null
                );
                Log.d(TAG, "Unset mock location app");
                JSObject result = new JSObject();
                result.put("success", true);
                call.resolve(result);
            } else {
                call.reject("Android version too old");
            }
        } catch (SecurityException e) {
            Log.e(TAG, "Missing WRITE_SECURE_SETTINGS permission: " + e.getMessage());
            JSObject result = new JSObject();
            result.put("success", false);
            result.put("error", "Missing WRITE_SECURE_SETTINGS permission. Grant via: adb shell pm grant com.teche.nomadix android.permission.WRITE_SECURE_SETTINGS");
            call.resolve(result);
        } catch (Exception e) {
            Log.e(TAG, "Failed to unset mock location app: " + e.getMessage());
            JSObject result = new JSObject();
            result.put("success", false);
            result.put("error", e.getMessage());
            call.resolve(result);
        }
    }
}
