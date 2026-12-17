package io.github.nhatlong12311.pharmacalc;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.util.Collections;
import java.util.function.Consumer;
import java.util.regex.Pattern;

import static android.view.ViewGroup.LayoutParams.MATCH_PARENT;
import static android.view.ViewGroup.LayoutParams.WRAP_CONTENT;

/** The local app always stays offline. Only the separate OpenEvidence view uses the network. */
@SuppressWarnings("deprecation")
public final class MainActivity extends Activity {
    private static final String APP = "file:///android_asset/PharmaDesk.html";
    private static final String PAPER = "https://pubmed.ncbi.nlm.nih.gov/1244564/";
    private static final String OPEN_EVIDENCE = "https://www.openevidence.com/";
    // Check the whole encoded authority, rejecting credentials, lookalike hosts and non-HTTPS ports.
    private static final Pattern EVIDENCE_HOST = Pattern.compile(
        "(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)*openevidence\\.com(?::443)?", Pattern.CASE_INSENSITIVE);
    private FrameLayout root;
    private WebView page, evidence;

    private static boolean trustedSite(Uri uri) {
        String authority = uri.getEncodedAuthority();
        return "https".equalsIgnoreCase(uri.getScheme()) && authority != null
            && EVIDENCE_HOST.matcher(authority).matches();
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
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
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (APP.equals(uri.buildUpon().fragment(null).build().toString())) return false;
                if (request.isForMainFrame() && request.hasGesture()) {
                    if (OPEN_EVIDENCE.equals(uri.toString())) openEvidence();
                    else if (PAPER.equals(uri.toString())) openBrowser(PAPER);
                }
                return true;
            }
        });
        root.addView(page);
        setContentView(root);
        page.loadUrl(APP);
    }

    // Read only the offline app's UI language. Never inspect the remote document.
    private void withAppLanguage(Consumer<Boolean> action) {
        String url = page == null ? null : page.getUrl();
        if (url == null || !(APP.equals(url) || url.startsWith(APP + "#"))) return;
        page.evaluateJavascript("document.documentElement.lang === 'en'", result -> {
            if (page != null && !isFinishing() && !isDestroyed()) action.accept("true".equals(result));
        });
    }

    private void openBrowser(String destination) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(destination)).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException ex) {
            withAppLanguage(en -> Toast.makeText(this,
                en ? "No browser found." : "Không tìm thấy trình duyệt.", Toast.LENGTH_SHORT).show());
        }
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    private Button action(String label, View.OnClickListener click) {
        Button button = new Button(this, null, android.R.attr.borderlessButtonStyle);
        button.setText(label);
        button.setAllCaps(false);
        button.setTextSize(13);
        button.setTextColor(Color.rgb(0, 100, 95));
        button.setMinWidth(dp(48));
        button.setMinimumWidth(dp(48));
        button.setMinHeight(dp(48));
        button.setPadding(dp(8), 0, dp(8), 0);
        button.setOnClickListener(click);
        return button;
    }

    private void openEvidence() {
        withAppLanguage(this::showEvidence);
    }

    private void showEvidence(boolean en) {
        if (evidence != null) return;
        WebView site = new WebView(this);
        evidence = site;
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setBackgroundColor(Color.WHITE);
        LinearLayout bar = new LinearLayout(this);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        TextView address = new TextView(this);
        address.setTextColor(Color.rgb(20, 39, 60));
        address.setTextSize(13);
        address.setPadding(dp(10), 0, 0, 0);
        address.setSingleLine();
        address.setEllipsize(TextUtils.TruncateAt.START);
        address.setText(Uri.parse(OPEN_EVIDENCE).getHost());
        bar.addView(address, new LinearLayout.LayoutParams(0, WRAP_CONTENT, 1));
        // Never pass the current browsing URL, which could contain a question or a login token.
        bar.addView(action(en ? "Reload" : "Tải lại", v -> site.loadUrl(OPEN_EVIDENCE)));
        bar.addView(action(en ? "Browser" : "Trình duyệt", v -> openBrowser(OPEN_EVIDENCE)));
        bar.addView(action(en ? "Close" : "Đóng", v -> closeEvidence()));
        panel.addView(bar);
        TextView status = new TextView(this);
        status.setTextColor(Color.rgb(41, 62, 84));
        status.setBackgroundColor(Color.rgb(244, 247, 250));
        status.setPadding(dp(12), dp(6), dp(12), dp(6));
        status.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        status.setVisibility(View.GONE);
        panel.addView(status);
        panel.addView(site, new LinearLayout.LayoutParams(MATCH_PARENT, 0, 1));

        site.setSaveEnabled(false);
        WebSettings settings = site.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        CookieManager.getInstance().setAcceptThirdPartyCookies(site, false);
        site.setWebViewClient(new WebViewClient() {
            private boolean loading;

            private void notice(String text) {
                loading = false;
                if (site != evidence) return;
                status.setText(text);
                status.setVisibility(View.VISIBLE);
            }

            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame() || trustedSite(request.getUrl())) return false;
                notice(en ? "External page blocked. To sign in through another service, select Browser." : "Trang ngoài OpenEvidence đã bị chặn. Nếu cần đăng nhập qua dịch vụ khác, chọn Trình duyệt.");
                return true;
            }

            // shouldOverrideUrlLoading does not cover POST. Apply the same rule to main-frame requests.
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame() || trustedSite(request.getUrl())) return null;
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Forbidden",
                    Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }

            @Override public void onPageStarted(WebView view, String url, Bitmap icon) {
                Uri uri = Uri.parse(url);
                if (!trustedSite(uri)) {
                    view.stopLoading();
                    notice(en ? "Cannot open this page in the app. Select Browser." : "Không thể mở trang này trong ứng dụng. Hãy chọn Trình duyệt.");
                    return;
                }
                address.setText(uri.getHost());
                notice(en ? "Opening OpenEvidence…" : "Đang mở OpenEvidence…");
                loading = true;
            }

            @Override public void onPageFinished(WebView view, String url) {
                if (loading && site == evidence) status.setVisibility(View.GONE);
            }

            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) notice(en ? "Could not load OpenEvidence. Check your connection, then select Reload or Browser." : "Không tải được OpenEvidence. Kiểm tra mạng, chọn Tải lại hoặc Trình duyệt.");
            }

            @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (request.isForMainFrame()) notice(en ? "Page unavailable in the app. Select Browser to try signing in." : "Trang không khả dụng trong ứng dụng. Chọn Trình duyệt để thử đăng nhập.");
            }

            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                if (site == evidence) {
                    closeEvidence();
                    Toast.makeText(MainActivity.this, en ? "OpenEvidence stopped. Open it again." : "OpenEvidence đã dừng. Hãy mở lại.", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
        });
        page.setVisibility(View.INVISIBLE);
        root.addView(panel);
        site.loadUrl(OPEN_EVIDENCE);
    }

    private void closeEvidence() {
        if (evidence == null) return;
        WebView site = evidence;
        evidence = null;
        LinearLayout panel = (LinearLayout) site.getParent();
        panel.removeView(site);
        root.removeView(panel);
        site.destroy();
        page.setVisibility(View.VISIBLE);
    }

    @Override public void onBackPressed() {
        if (evidence != null) {
            if (evidence.canGoBack()) evidence.goBack();
            else closeEvidence();
            return;
        }
        // A dialog may have its own navigation (ICU tool → group → list).
        page.evaluateJavascript("(function(){var d=document.querySelector('dialog[open]');"
            + "if(!d)return false;d.dispatchEvent(new Event('cancel',{cancelable:true}));return true})()",
            handled -> {
                if (page == null || evidence != null || "true".equals(handled)) return;
                if (page.canGoBack()) page.goBack();
                else finish();
            });
    }

    @Override protected void onPause() {
        if (evidence != null) evidence.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (evidence != null) evidence.onResume();
    }

    @Override protected void onDestroy() {
        closeEvidence();
        if (page != null) {
            ((FrameLayout) page.getParent()).removeView(page);
            page.destroy();
            page = null;
        }
        super.onDestroy();
    }
}
