package com.neonhorizon.game;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(NHNative.class); // safe area, system bars and Back for the game (NHNative.java)
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
