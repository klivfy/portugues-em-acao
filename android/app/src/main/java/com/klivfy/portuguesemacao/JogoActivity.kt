package com.klivfy.portuguesemacao

import android.Manifest
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.print.PrintAttributes
import android.print.PrintManager
import android.view.WindowInsets
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.webkit.WebViewAssetLoader
import java.io.IOException
import org.json.JSONObject

private const val HOST = "appassets.androidplatform.net"
private const val PEDIDO_MICROFONE = 1
private const val PEDIDO_GUARDAR = 2
private const val PEDIDO_ABRIR = 3
private const val MAIOR_COPIA = 500_000 // letras: a cópia do progresso é bem menor
private const val A_GUARDAR = "aGuardar"

class JogoActivity : Activity() {
    private lateinit var web: WebView
    private var pedido: PermissionRequest? = null // o jogo espera a resposta do adulto
    private var aGuardar: String? = null // a cópia do progresso, enquanto o adulto escolhe onde

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        aGuardar = savedInstanceState?.getString(A_GUARDAR)
        val arquivos = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        web = WebView(this)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true // progresso no aparelho
        web.settings.mediaPlaybackRequiresUserGesture = false
        web.settings.allowFileAccess = false
        web.settings.allowContentAccess = false
        web.addJavascriptInterface(Aparelho(), "aparelho")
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

    // O que o navegador embutido não faz sozinho. O jogo chama por js/aparelho.js, e só as
    // páginas do próprio app chegam aqui.
    private inner class Aparelho {
        @JavascriptInterface
        fun imprimir() = runOnUiThread {
            val nome = "Português em Ação"
            val folha = PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build()
            getSystemService(PrintManager::class.java).print(nome, web.createPrintDocumentAdapter(nome), folha)
        }

        @JavascriptInterface
        fun guardar(nome: String, texto: String) = runOnUiThread {
            aGuardar = texto
            val novo = Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").putExtra(Intent.EXTRA_TITLE, nome)
            pedirArquivo(novo, PEDIDO_GUARDAR)
        }

        @JavascriptInterface
        fun abrir() = runOnUiThread {
            // Alguns apps de arquivos não reconhecem .json: o jogo confere o conteúdo.
            pedirArquivo(Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*"), PEDIDO_ABRIR)
        }

        // Na Hora do livro e na Rádio da Bianca ninguém toca na tela, e ela não pode apagar.
        @JavascriptInterface
        fun manterTela(ligar: Boolean) = runOnUiThread { web.keepScreenOn = ligar }
    }

    // O adulto escolhe o arquivo na tela do sistema, então o app não pede permissão de arquivos.
    private fun pedirArquivo(intencao: Intent, codigo: Int) {
        try {
            startActivityForResult(intencao.addCategory(Intent.CATEGORY_OPENABLE), codigo)
        } catch (_: ActivityNotFoundException) {
            avisar("Este aparelho não tem um app de arquivos.")
        }
    }

    override fun onActivityResult(codigo: Int, resultado: Int, dados: Intent?) {
        super.onActivityResult(codigo, resultado, dados)
        val endereco = dados?.data
        if (resultado != RESULT_OK || endereco == null) return
        try {
            when (codigo) {
                PEDIDO_GUARDAR -> aGuardar?.let { guardarEm(endereco, it) }
                PEDIDO_ABRIR -> web.evaluateJavascript(
                    "dispatchEvent(new CustomEvent('arquivo-aberto', { detail: ${JSONObject.quote(lerDe(endereco))} }))", null,
                )
            }
        } catch (_: IOException) {
            avisar("Não foi possível usar este arquivo.")
        }
    }

    private fun guardarEm(endereco: Uri, texto: String) {
        contentResolver.openOutputStream(endereco, "wt")?.use { it.write(texto.toByteArray()) }
        aGuardar = null
    }

    private fun lerDe(endereco: Uri): String {
        val letras = CharArray(MAIOR_COPIA)
        var lidas = 0
        contentResolver.openInputStream(endereco)?.reader()?.use { entrada ->
            while (lidas < letras.size) {
                val agora = entrada.read(letras, lidas, letras.size - lidas)
                if (agora < 0) break
                lidas += agora
            }
        }
        return String(letras, 0, lidas)
    }

    private fun avisar(recado: String) = Toast.makeText(this, recado, Toast.LENGTH_LONG).show()

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
        outState.putString(A_GUARDAR, aGuardar)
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
