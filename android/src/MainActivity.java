package io.github.nhatlong12311.pharmacalc;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import org.json.JSONObject;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.HashMap;
import java.util.Map;

/** The local app always stays offline. Approved links open in the system browser. */
@SuppressWarnings("deprecation")
public final class MainActivity extends Activity {
    private static final String APP = "file:///android_asset/PharmaDesk.html";
    private static final String PAPER = "https://pubmed.ncbi.nlm.nih.gov/1244564/";
    private static final String OPEN_EVIDENCE = "https://www.openevidence.com/";
    private static final String ICU_GUIDE = "https://so-tay-icu.kh-ng-gian-l-8982.chatgpt.site/";
    private static final String SYNC = "https://pharmacalc-lab.kh-ng-gian-l-8982.chatgpt.site/#android-pins=";
    private WebView page;
    private Map<String, String> ibccLinks;
    private boolean ready;
    private String reply;


    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.WHITE);
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        getWindow().setStatusBarColor(Color.WHITE);
        getWindow().setNavigationBarColor(Color.WHITE);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view, windowInsets) -> {
                Insets insets = windowInsets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(insets.left, insets.top, insets.right, insets.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        page = new WebView(this);
        page.setSaveEnabled(false);
        page.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        WebSettings settings = page.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        // Bundled android_asset resources are accessible even with file access off.
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setBlockNetworkLoads(true);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setUseWideViewPort(true);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        page.setWebChromeClient(new WebChromeClient());
        page.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                if (APP.equals(Uri.parse(url).buildUpon().fragment(null).build().toString())) {
                    ready = true;
                    deliverReply();
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (APP.equals(uri.buildUpon().fragment(null).build().toString())) return false;
                if (request.isForMainFrame() && request.hasGesture()) {
                    if (OPEN_EVIDENCE.equals(uri.toString())) openBrowser(OPEN_EVIDENCE);
                    else if (PAPER.equals(uri.toString())) openBrowser(PAPER);
                    else if (ICU_GUIDE.equals(uri.buildUpon().fragment(null).build().toString())) {
                        String progress = uri.getFragment();
                        if (progress == null) openBrowser(ICU_GUIDE);
                        else if (validStudyFragment(progress))
                            openBrowser(ICU_GUIDE + "#" + Uri.encode(progress, ",~.=-"));
                        else if (validCourseFragment(progress))
                            openBrowser(ICU_GUIDE + "#" + Uri.encode(progress, "/,=-"));
                    }
                    else if (uri.toString().startsWith(SYNC)) {
                        String payload = uri.toString().substring(SYNC.length());
                        if (validPayload(payload)) openBrowser(SYNC + payload);
                    } else if ("https".equals(uri.getScheme())) {
                        String approved = findIbccResource(uri.toString());
                        if (approved != null) openBrowser(approved);
                    }
                }
                return true;
            }
        });
        root.addView(page);
        setContentView(root);
        receive(getIntent());
        page.loadUrl(APP);
    }

    // Resolve a user-initiated click to the exact URL shipped in the APK.
    // Never append fragments, query strings or other data from the WebView.
    private String findIbccResource(String address) {
        if (ibccLinks == null) {
            Map<String, String> catalog = new HashMap<>();
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(getAssets().open("ibcc-resources.txt"), "UTF-8"))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    if (line.startsWith("https://")) catalog.put(line, line);
                }
            } catch (IOException unavailable) {
                return null;
            }
            ibccLinks = catalog;
        }
        return ibccLinks.get(address);
    }

    // Mirror progressLink in guide-links.js. Check each ID separately so even
    // the longest transfer never needs a deeply nested regex match.
    private static boolean validStudyFragment(String value) {
        if (value.length() > 3010 || !value.startsWith("tien-do=")) return false;
        String[] groups = value.substring("tien-do=".length()).split("~", -1);
        if (groups.length != 2 || (groups[0].isEmpty() && groups[1].isEmpty())) return false;
        for (int i = 0; i < groups.length; i++) {
            if (groups[i].isEmpty()) continue;
            String[] ids = groups[i].split(",", -1);
            if (ids.length > (i == 0 ? 86 : 369)) return false;
            String pattern = i == 0 ? "[EMIT][0-9]{2}" : "(?:[0-9]{2}\\.|[A-ZĐ])[0-9]{2}";
            for (String id : ids) if (!id.matches(pattern)) return false;
        }
        return true;
    }

    // Match the same public bookmarks as academy/routes.js. A transfer has
    // its own fragment and can carry only distinct numeric lesson IDs.
    private static boolean validCourseFragment(String value) {
        if (value.length() > 261) return false;
        if (value.startsWith("nhap-duoc=")) {
            boolean[] seen = new boolean[85];
            for (String part : value.substring("nhap-duoc=".length()).split(",", -1)) {
                if (!part.matches("[1-9][0-9]?")) return false;
                int id = Integer.parseInt(part);
                if (id > 84 || seen[id]) return false;
                seen[id] = true;
            }
            return true;
        }
        return value.matches("icu/hoc-icu(?:/(?:bai-(?:0[1-9]|[1-7][0-9]|8[0-4])"
            + "|chuyen-de-(?:0[1-9]|[12][0-9]|3[0-3])|ho-so-k-(?:0[1-9]|1[0-9]|2[01])"
            + "|accp-(?:0[1-9]|1[0-9]|20)|y-van-0[1-5]|cuoi-ngay-01))?");
    }

    private static boolean validPayload(String value) {
        return value.length() <= 3500 && value.matches("[0-9a-f]{32}\\.[a-z0-9,-]*");
    }

    // The return path contains only a one-time nonce and an allowlisted order.
    // No login cookies, account IDs, or authentication tokens cross into the APK.
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        receive(intent);
    }

    private void receive(Intent intent) {
        if (intent == null || !Intent.ACTION_VIEW.equals(intent.getAction())) return;
        Uri uri = intent.getData();
        if (uri == null || !"pharmacalcpins".equals(uri.getScheme())
                || !"transfer".equals(uri.getAuthority()) || uri.getPathSegments().size() != 1) return;
        String data = uri.getPathSegments().get(0);
        if (!validPayload(data)) return;
        reply = data;
        deliverReply();
    }

    private void deliverReply() {
        if (!ready || reply == null || page == null) return;
        String value = JSONObject.quote(reply);
        reply = null;
        page.evaluateJavascript("window.__pharmaPinReply=" + value + ";window.dispatchEvent(new Event('pharmacalc-pins'))", null);
    }

    private void openBrowser(String destination) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(destination)).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException | SecurityException ex) {
            // Only the local document can reach this handler.
            page.evaluateJavascript("document.documentElement.lang === 'en'", result -> {
                if (page == null || isFinishing() || isDestroyed()) return;
                Toast.makeText(this, "true".equals(result)
                    ? "Cannot open a browser." : "Không mở được trình duyệt.", Toast.LENGTH_SHORT).show();
            });
        }
    }

    @Override public void onBackPressed() {
        // A dialog can have its own navigation.
        page.evaluateJavascript("(function(){var d=document.querySelector('dialog[open]');"
            + "if(!d)return false;d.dispatchEvent(new Event('cancel',{cancelable:true}));return true})()",
            handled -> {
                if (page == null || "true".equals(handled)) return;
                if (page.canGoBack()) page.goBack();
                else finish();
            });
    }

    @Override protected void onDestroy() {
        if (page != null) {
            ((FrameLayout) page.getParent()).removeView(page);
            page.destroy();
            page = null;
        }
        super.onDestroy();
    }
}
