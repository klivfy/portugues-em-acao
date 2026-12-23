using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal static class Programa
{
    private const string Endereco = "https://jogo.local/";

    [STAThread] // o WebView2 exige
    private static void Main()
    {
        Application.SetHighDpiMode(HighDpiMode.PerMonitorV2);
        Application.EnableVisualStyles();

        var janela = new Form
        {
            Text = "Português em Ação",
            ClientSize = new Size(480, 800),
            MinimumSize = new Size(360, 560),
            StartPosition = FormStartPosition.CenterScreen,
            Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath),
        };
        var web = new WebView2 { Dock = DockStyle.Fill };
        janela.Controls.Add(web);

        janela.Load += async (_, _) =>
        {
            try
            {
                var dados = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Klivfy", "PortuguesEmAcao");
                var opcoes = new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required");
                await web.EnsureCoreWebView2Async(await CoreWebView2Environment.CreateAsync(null, dados, opcoes));

                var nucleo = web.CoreWebView2;
                nucleo.SetVirtualHostNameToFolderMapping(
                    "jogo.local", Path.Combine(AppContext.BaseDirectory, "jogo"), CoreWebView2HostResourceAccessKind.Deny);
                // Nada leva a criança para fora do jogo.
                // "blob:" é o arquivo com a cópia do progresso, feito pelo próprio jogo.
                nucleo.NavigationStarting += (_, e) => e.Cancel =
                    !e.Uri.StartsWith(Endereco, StringComparison.Ordinal) && !e.Uri.StartsWith("blob:" + Endereco, StringComparison.Ordinal);
                nucleo.NewWindowRequested += (_, e) => e.Handled = true;
                // O adulto já ligou o microfone dentro do jogo; qualquer outro pedido é negado.
                nucleo.PermissionRequested += (_, e) => e.State =
                    e.PermissionKind == CoreWebView2PermissionKind.Microphone && e.Uri.StartsWith(Endereco, StringComparison.Ordinal)
                        ? CoreWebView2PermissionState.Allow
                        : CoreWebView2PermissionState.Deny;
                nucleo.Settings.AreDevToolsEnabled = false;
                nucleo.Settings.AreDefaultContextMenusEnabled = false;
                nucleo.Navigate(Endereco + "index.html");
            }
            catch (WebView2RuntimeNotFoundException)
            {
                MessageBox.Show("Instale o Microsoft Edge WebView2 Runtime para abrir o jogo.", "Português em Ação");
                janela.Close();
            }
        };

        Application.Run(janela);
    }
}
