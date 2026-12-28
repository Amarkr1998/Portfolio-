package com.amarkumar.portfolio;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

/**
 * The portfolio site as an app. It shows only that site; every other link
 * opens in the phone's own browser, mail or phone app. No page can call into
 * the app, and the only permission is internet access.
 */
public final class MainActivity extends Activity {
    private static final String HOST = "portfolio-ten-omega-40sz2fb2ue.vercel.app";
    private static final String HOME = "https://" + HOST + "/";
    private static final String OFFLINE = "file:///android_asset/offline.html";
    private static final int GROUND = Color.rgb(5, 7, 12);

    // Closes the chat, menu or search if one is open, and says whether it did.
    private static final String CLOSE_OVERLAY =
            "(function(){if(!document.querySelector('[role=dialog]'))return false;"
                    + "window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return true})()";

    private FrameLayout root;
    private WebView web;
    private boolean offlineShown;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        root = new FrameLayout(this);
        root.setBackgroundColor(GROUND);
        // Keeps the page clear of the status bar, camera cut-out and keyboard.
        root.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
            return v.onApplyWindowInsets(in);
        });
        if (Build.VERSION.SDK_INT < 30) root.setFitsSystemWindows(true);
        setContentView(root);
        open(saved);
    }

    private void open(Bundle saved) {
        web = new WebView(this);
        web.setBackgroundColor(GROUND);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setTextZoom(100); // the layout already follows the screen size
        s.setBuiltInZoomControls(true); // pinch to zoom, as in a browser
        s.setDisplayZoomControls(false);
        web.setWebViewClient(new Client());
        // The resume: the phone's browser can show and save a PDF, this can't.
        web.setDownloadListener((url, agent, disposition, type, size) -> outside(Uri.parse(url)));
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        if (saved == null || web.restoreState(saved) == null) web.loadUrl(HOME);
    }

    private void outside(Uri uri) {
        String scheme = uri.getScheme();
        if (!"https".equals(scheme) && !"http".equals(scheme) && !"mailto".equals(scheme) && !"tel".equals(scheme)) return;
        try {
            startActivity(new Intent("tel".equals(scheme) ? Intent.ACTION_DIAL : "mailto".equals(scheme) ? Intent.ACTION_SENDTO : Intent.ACTION_VIEW, uri));
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "No app on this phone can open that link.", Toast.LENGTH_LONG).show();
        }
    }

    private final class Client extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            String path = u.getPath();
            if ("https".equals(u.getScheme()) && HOST.equals(u.getHost()) && (path == null || !path.endsWith(".pdf"))) return false;
            outside(u);
            return true;
        }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (r.isForMainFrame()) v.loadUrl(OFFLINE);
        }

        // Back online: forget the offline page, so Back never returns to it.
        // The failed address reports "finished" too, before the offline page.
        @Override
        public void onPageFinished(WebView v, String url) {
            if (OFFLINE.equals(url)) offlineShown = true;
            // The site saves an offline page of its own, which has no way back.
            else if (v.getTitle() != null && v.getTitle().startsWith("Offline ")) v.loadUrl(OFFLINE);
            else if (offlineShown && url.startsWith(HOME)) {
                offlineShown = false;
                v.clearHistory();
            }
        }

        // The phone ended the page to free memory. Start it again instead of
        // letting the whole app close.
        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            root.removeView(v);
            v.destroy();
            open(null);
            return true;
        }
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript(CLOSE_OVERLAY, closed -> {
            if ("true".equals(closed)) return;
            if (web.canGoBack() && !OFFLINE.equals(web.getUrl())) web.goBack();
            else finish();
        });
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        web.onPause(); // stops the 3D while the app is in the background
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
