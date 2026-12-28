// Per-user installer (no admin): unpacks the embedded build, adds shortcuts and an "Installed apps" entry.
// Switches: /S silent, /D=<folder>, /NOREG skip shortcuts and registry, /UNINSTALL
using System; using System.Diagnostics; using System.IO; using System.IO.Compression; using System.Reflection; using System.Windows.Forms; using Microsoft.Win32;
[assembly: AssemblyTitle("Meditatio Setup")] [assembly: AssemblyProduct("Meditatio")] [assembly: AssemblyVersion("1.0.0.0")]
static class Setup {
  const string Key = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\Meditatio";
  static bool it = System.Globalization.CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "it";
  static string L(string a, string b) { return it ? a : b; }
  static readonly string[] Files = { "Meditatio.exe", "Meditatio.exe.config", "Microsoft.Web.WebView2.Core.dll", "Microsoft.Web.WebView2.WinForms.dll", "WebView2Loader.dll", @"game\index.html", "LEGGIMI.txt", "THIRD_PARTY.txt", ".itch.toml" };
  static string Menu { get { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), "Meditatio.lnk"); } }
  static string Desk { get { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "Meditatio.lnk"); } }
  [STAThread] static int Main(string[] a) {
    Application.EnableVisualStyles(); bool silent = false, reg = true, un = false; string dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Programs\Meditatio"); bool given = false;
    foreach (string s in a) { if (s == "/S") silent = true; else if (s == "/NOREG") reg = false; else if (s == "/UNINSTALL") un = true; else if (s.StartsWith("/D=")) { dir = Path.GetFullPath(s.Substring(3)); given = true; } }
    try { return un ? Uninstall(given ? dir : AppDomain.CurrentDomain.BaseDirectory, silent, reg) : Install(dir, silent, reg); }
    catch (Exception x) { if (!silent) MessageBox.Show(x.Message, "Meditatio", MessageBoxButtons.OK, MessageBoxIcon.Error); return 1; }
  }
  static int Install(string dir, bool silent, bool reg) {
    if (!silent && MessageBox.Show(L("Installare Meditatio in\n", "Install Meditatio to\n") + dir + " ?", "Meditatio", MessageBoxButtons.OKCancel, MessageBoxIcon.Question) != DialogResult.OK) return 2;
    Directory.CreateDirectory(dir);
    using (Stream st = Assembly.GetExecutingAssembly().GetManifestResourceStream("payload.zip")) using (ZipArchive z = new ZipArchive(st))
      foreach (ZipArchiveEntry e in z.Entries) { if (e.Name == "") continue; string p = Path.Combine(dir, e.FullName.Replace('/', '\\')); Directory.CreateDirectory(Path.GetDirectoryName(p)); e.ExtractToFile(p, true); }
    string exe = Path.Combine(dir, "Meditatio.exe"), un = Path.Combine(dir, "Uninstall.exe"); File.Copy(Application.ExecutablePath, un, true);
    if (reg) {
      Link(Menu, exe, dir); Link(Desk, exe, dir);
      using (RegistryKey k = Registry.CurrentUser.CreateSubKey(Key)) { k.SetValue("DisplayName", "Meditatio"); k.SetValue("DisplayVersion", "1.0.0"); k.SetValue("DisplayIcon", exe); k.SetValue("InstallLocation", dir); k.SetValue("UninstallString", "\"" + un + "\" /UNINSTALL"); k.SetValue("NoModify", 1); k.SetValue("NoRepair", 1); }
    }
    if (!silent && MessageBox.Show(L("Installazione completata. Avviare il gioco?", "Installed. Start the game?"), "Meditatio", MessageBoxButtons.YesNo, MessageBoxIcon.Information) == DialogResult.Yes) Process.Start(new ProcessStartInfo(exe) { WorkingDirectory = dir });
    return 0;
  }
  static void Link(string lnk, string exe, string dir) {
    Type t = Type.GetTypeFromProgID("WScript.Shell"); object sh = Activator.CreateInstance(t); object s = t.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, sh, new object[] { lnk }); Type q = s.GetType();
    q.InvokeMember("TargetPath", BindingFlags.SetProperty, null, s, new object[] { exe }); q.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, s, new object[] { dir }); q.InvokeMember("Save", BindingFlags.InvokeMethod, null, s, null);
  }
  // Removes only the files this installer wrote; saved progress in %LOCALAPPDATA%\Meditatio is kept.
  static int Uninstall(string dir, bool silent, bool reg) {
    if (!silent && MessageBox.Show(L("Disinstallare Meditatio? I progressi salvati restano.", "Uninstall Meditatio? Saved progress is kept."), "Meditatio", MessageBoxButtons.OKCancel, MessageBoxIcon.Question) != DialogResult.OK) return 2;
    foreach (string f in Files) { string p = Path.Combine(dir, f); if (File.Exists(p)) File.Delete(p); }
    string g = Path.Combine(dir, "game"); if (Directory.Exists(g) && Directory.GetFileSystemEntries(g).Length == 0) Directory.Delete(g);
    if (reg) { if (File.Exists(Menu)) File.Delete(Menu); if (File.Exists(Desk)) File.Delete(Desk); Registry.CurrentUser.DeleteSubKeyTree(Key, false); }
    string self = Path.Combine(dir, "Uninstall.exe");
    Process.Start(new ProcessStartInfo("cmd.exe", "/c ping -n 3 127.0.0.1 >nul & del \"" + self + "\" & rmdir \"" + dir.TrimEnd('\\') + "\"") { CreateNoWindow = true, UseShellExecute = false, WorkingDirectory = Path.GetTempPath() });
    return 0;
  }
}
