package com.hamicare.app;

import android.os.Bundle;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        fixTextSize();
    }

    @Override
    public void onResume() {
        super.onResume();
        fixTextSize();
    }

    // O app é desenhado com tamanhos fixos (390 de largura; ver index.html). Sem isto, o "tamanho da fonte" do Android aumenta as letras
    // dentro do app (até 2x) e tudo fica gigante e cortado: o Lumbi some atrás do balão, o banner cresce etc.
    private void fixTextSize() {
        if (bridge == null) return;
        WebView webView = bridge.getWebView();
        if (webView == null) return;
        webView.getSettings().setTextZoom(100);
        // deixa a página escolher a própria largura (390) e encolher por igual em telas estreitas
        webView.getSettings().setUseWideViewPort(true);
        webView.getSettings().setLoadWithOverviewMode(true);
    }
}
