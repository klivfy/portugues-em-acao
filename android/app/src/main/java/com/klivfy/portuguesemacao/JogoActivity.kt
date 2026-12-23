package com.klivfy.portuguesemacao

import android.Manifest
import android.app.Activity
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.view.WindowInsets
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.webkit.WebViewAssetLoader

private const val HOST = "appassets.androidplatform.net"
private const val PEDIDO_MICROFONE = 1

class JogoActivity : Activity() {
    private lateinit var web: WebView
    private var pedido: PermissionRequest? = null // o jogo espera a resposta do adulto

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val arquivos = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        web = WebView(this)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true // progresso no aparelho
        web.settings.mediaPlaybackRequiresUserGesture = false
        web.settings.allowFileAccess = false
        web.settings.allowContentAccess = false
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                arquivos.shouldInterceptRequest(request.url)

            // Nada leva a criança para fora do jogo.
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                request.url.host != HOST
        }

        web.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) {
                val soMicrofone = request.origin.host == HOST &&
                    request.resources.contentEquals(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
                if (!soMicrofone) {
                    request.deny()
                } else if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                    request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
                } else {
                    pedido?.deny()
                    pedido = request
                    requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), PEDIDO_MICROFONE)
                }
            }

            override fun onPermissionRequestCanceled(request: PermissionRequest) {
                if (pedido == request) pedido = null
            }
        }

        val moldura = FrameLayout(this)
        moldura.addView(web)
        // No Android 15 em diante a tela vai até as bordas: afasta o jogo das barras do sistema.
        if (Build.VERSION.SDK_INT >= 30) {
            moldura.setOnApplyWindowInsetsListener { view, insets ->
                val barras = insets.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout())
                view.setPadding(barras.left, barras.top, barras.right, barras.bottom)
                WindowInsets.CONSUMED
            }
        }
        setContentView(moldura)

        if (savedInstanceState == null || web.restoreState(savedInstanceState) == null) {
            web.loadUrl("https://$HOST/assets/jogo/index.html")
        }
    }

    override fun onRequestPermissionsResult(codigo: Int, permissoes: Array<String>, respostas: IntArray) {
        super.onRequestPermissionsResult(codigo, permissoes, respostas)
        if (codigo != PEDIDO_MICROFONE) return
        if (respostas.firstOrNull() == PackageManager.PERMISSION_GRANTED) {
            pedido?.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
        } else {
            pedido?.deny()
        }
        pedido = null
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    @Deprecated("Volta uma tela do jogo antes de sair")
    override fun onBackPressed() {
        if (web.canGoBack()) web.goBack() else @Suppress("DEPRECATION") super.onBackPressed()
    }

    override fun onPause() {
        web.onPause()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        web.onResume()
    }

    override fun onDestroy() {
        web.destroy()
        super.onDestroy()
    }
}
