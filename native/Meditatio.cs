// Meditatio for Windows: a small native window around the bundled page (WebView2 runtime, offline).
using System; using System.Drawing; using System.IO; using System.Reflection; using System.Threading; using System.Threading.Tasks; using System.Windows.Forms;
using Microsoft.Web.WebView2.Core; using Microsoft.Web.WebView2.WinForms;
[assembly: AssemblyTitle("Meditatio")] [assembly: AssemblyProduct("Meditatio")] [assembly: AssemblyVersion("1.0.0.0")] [assembly: AssemblyFileVersion("1.0.0.0")]
static class Program {
  [System.Runtime.InteropServices.DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  [STAThread] static void Main(string[] args) {
    bool first; using (new Mutex(true, "Meditatio.SingleInstance", out first)) {
      if (!first) return; SetProcessDPIAware(); Application.EnableVisualStyles(); Application.Run(new GameWindow(Array.IndexOf(args, "--windowed") >= 0));
    } } }
class GameWindow : Form {
  readonly WebView2 view = new WebView2(); bool full; Rectangle saved;
  public GameWindow(bool windowed) {
    Text = "Meditatio"; BackColor = Color.FromArgb(10, 10, 12); ClientSize = new Size(1440, 810); MinimumSize = new Size(500, 320); StartPosition = FormStartPosition.CenterScreen;
    try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }
    view.Dock = DockStyle.Fill; view.DefaultBackgroundColor = BackColor; Controls.Add(view);
    Shown += async (s, e) => { try { await Start(); if (!windowed) SetFull(true); } catch (Exception x) { Fail(x); } };
  }
  async Task Start() {
    string data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Meditatio");
    CoreWebView2EnvironmentOptions o = new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required");
    CoreWebView2Environment env = await CoreWebView2Environment.CreateAsync(null, data, o);
    await view.EnsureCoreWebView2Async(env); CoreWebView2 c = view.CoreWebView2;
    c.Settings.AreDefaultContextMenusEnabled = false; c.Settings.AreDevToolsEnabled = false; c.Settings.IsStatusBarEnabled = false; c.Settings.IsZoomControlEnabled = false; c.Settings.AreBrowserAcceleratorKeysEnabled = false;
    c.SetVirtualHostNameToFolderMapping("meditatio.game", Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "game"), CoreWebView2HostResourceAccessKind.Deny);
    c.WebMessageReceived += (s, e) => { string m = e.TryGetWebMessageAsString(); if (m == "quit") Close(); else if (m == "fullscreen") SetFull(!full); };
    c.NewWindowRequested += (s, e) => { e.Handled = true; };
    c.NavigationStarting += (s, e) => { if (!e.Uri.StartsWith("https://meditatio.game/")) e.Cancel = true; };
    c.Navigate("https://meditatio.game/index.html"); view.Focus();
  }
  void SetFull(bool on) {
    if (on == full) return; full = on;
    if (on) { saved = Bounds; FormBorderStyle = FormBorderStyle.None; Bounds = Screen.FromControl(this).Bounds; }
    else { FormBorderStyle = FormBorderStyle.Sizable; Bounds = saved; }
    view.CoreWebView2.ExecuteScriptAsync("window.__nativeFull=" + (on ? "true" : "false")); view.Focus();
  }
  void Fail(Exception x) {
    MessageBox.Show("Meditatio needs the Microsoft Edge WebView2 Runtime (included in Windows 11 and updated Windows 10).\nMeditatio richiede Microsoft Edge WebView2 Runtime.\n\nhttps://developer.microsoft.com/microsoft-edge/webview2/\n\n" + x.Message, "Meditatio", MessageBoxButtons.OK, MessageBoxIcon.Error); Close();
  }
}
