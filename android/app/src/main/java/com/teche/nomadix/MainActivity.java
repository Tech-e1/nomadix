package com.teche.nomadix;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import com.teche.nomadix.MockLocationProviderPlugin;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(MockLocationProviderPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
