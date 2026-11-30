package com.sololeveling.app;

import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import java.io.IOException;
import java.io.InputStream;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(BackupExportPlugin.class);
        super.onCreate(savedInstanceState);
    }

    @Override
    protected void load() {
        super.load();
        Uri localOrigin = Uri.parse(bridge.getLocalUrl());
        bridge.setWebViewClient(new BridgeWebViewClient(bridge) {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                String path = url.getPath();
                // Next exports each page to its own HTML file. Capacitor ordinarily uses the home HTML for clean URLs.
                if (request.isForMainFrame() && "GET".equals(request.getMethod())
                    && localOrigin.getScheme().equals(url.getScheme())
                    && localOrigin.getHost().equals(url.getHost())
                    && localOrigin.getPort() == url.getPort()
                    && path != null && path.matches("/[a-z0-9-]+(?:/[a-z0-9-]+)*/?")) {
                    String directory = path.endsWith("/") ? path : path + "/";
                    try {
                        InputStream page = getAssets().open("public" + directory + "index.html");
                        return new WebResourceResponse(
                            "text/html", "UTF-8", bridge.getLocalServer().getJavaScriptInjectedStream(page)
                        );
                    } catch (IOException ignored) {
                        // Let Capacitor handle any path that has no exported page.
                    }
                }
                return super.shouldInterceptRequest(view, request);
            }
        });

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = bridge.getWebView();
                if (webView.canGoBack()) {
                    webView.goBack();
                } else {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                    setEnabled(true);
                }
            }
        });
    }
}
