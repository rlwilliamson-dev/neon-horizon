package com.neonhorizon.game;

import android.graphics.Rect;
import android.view.View;
import android.view.Window;
import androidx.activity.OnBackPressedCallback;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;

/**
 * What the page needs from Android to fill the screen (docs/research.md, pass 17).
 *
 * insets: the safe area in CSS px, taken from the bars and the camera cutout whether or not the bars
 * are showing, so the layout does not move when they hide. Changes come to the page as the window
 * event nhinsets. The SystemBars plugin's own inset handling is off (capacitor.config.json), so the
 * WebView fills the window and the page draws under the bars.
 *
 * bars: hides the system bars while a run is on the road (a swipe from an edge shows them for a
 * moment) and shows them in the menus. While they are hidden the side edges are kept for steering
 * swipes, so a swipe there steers instead of going back.
 *
 * Back is sent to the page as the window event nhback, which pauses a run or goes back a screen;
 * leave sends the app to the background from the title, as Back would.
 */
@CapacitorPlugin(name = "NHNative")
public class NHNative extends Plugin {

    private final int[] safe = new int[4]; // top, right, bottom, left
    private boolean known;
    private boolean hidden;
    private int edgeL, edgeR; // the back gesture's width at each side, in device px

    @Override
    public void load() {
        View web = getBridge().getWebView();
        ViewCompat.setOnApplyWindowInsetsListener(web, (v, insets) -> {
            if (read(v, insets)) getBridge().triggerWindowJSEvent("nhinsets", json().toString());
            exclude(v);
            return ViewCompat.onApplyWindowInsets(v, insets);
        });
        ViewCompat.requestApplyInsets(web);
        getActivity()
            .getOnBackPressedDispatcher()
            .addCallback(
                getActivity(),
                new OnBackPressedCallback(true) {
                    @Override
                    public void handleOnBackPressed() {
                        getBridge().triggerWindowJSEvent("nhback");
                    }
                }
            );
    }

    // Keeps the safe area and the gesture edges; true when the safe area changed.
    private boolean read(View v, WindowInsetsCompat insets) {
        if (insets == null) return false;
        float d = v.getResources().getDisplayMetrics().density;
        Insets s = insets.getInsetsIgnoringVisibility(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
        Insets g = insets.getInsets(WindowInsetsCompat.Type.systemGestures());
        edgeL = g.left;
        edgeR = g.right;
        int[] n = { css(s.top, d), css(s.right, d), css(s.bottom, d), css(s.left, d) };
        boolean changed = !known;
        for (int k = 0; k < 4; k++) {
            if (n[k] != safe[k]) changed = true;
            safe[k] = n[k];
        }
        known = true;
        return changed;
    }

    private static int css(int px, float density) {
        return (int) Math.ceil(px / density);
    }

    private JSObject json() {
        JSObject o = new JSObject();
        o.put("t", safe[0]);
        o.put("r", safe[1]);
        o.put("b", safe[2]);
        o.put("l", safe[3]);
        return o;
    }

    // While the bars are hidden, both side edges are kept for the game, the full height of the view.
    private void exclude(View v) {
        List<Rect> rects = new ArrayList<>();
        if (hidden) {
            int w = v.getWidth(), h = v.getHeight();
            if (edgeL > 0) rects.add(new Rect(0, 0, edgeL, h));
            if (edgeR > 0) rects.add(new Rect(w - edgeR, 0, w, h));
        }
        ViewCompat.setSystemGestureExclusionRects(v, rects);
    }

    @PluginMethod
    public void insets(PluginCall call) {
        getBridge()
            .executeOnMainThread(() -> {
                View web = getBridge().getWebView();
                if (!known) read(web, ViewCompat.getRootWindowInsets(web));
                call.resolve(json());
            });
    }

    @PluginMethod
    public void bars(PluginCall call) {
        boolean show = !Boolean.FALSE.equals(call.getBoolean("show", true));
        getBridge()
            .executeOnMainThread(() -> {
                Window w = getActivity().getWindow();
                WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
                c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                hidden = !show;
                if (show) c.show(WindowInsetsCompat.Type.systemBars());
                else c.hide(WindowInsetsCompat.Type.systemBars());
                exclude(getBridge().getWebView());
                call.resolve();
            });
    }

    @PluginMethod
    public void leave(PluginCall call) {
        getBridge()
            .executeOnMainThread(() -> {
                getActivity().moveTaskToBack(true);
                call.resolve();
            });
    }
}
