// AI 작업실: 작업 폴더 목록에서 폴더를 열면 터미널이 왼쪽, 오른쪽 순서로 열린다.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Win32;

internal static class Program
{
    internal const string AppName = "AI 작업실";
    internal static readonly string Home = AppDomain.CurrentDomain.BaseDirectory;

    [STAThread]
    private static int Main(string[] args)
    {
        WindowLayout.EnableDpi();
        try
        {
            if (args.Length == 1 && args[0] == "--self-check") { WindowLayout.SelfCheck(); return 0; }
            if (args.Length == 2 && args[0] == "--add") { Folders.Change(args[1], true); return 0; }
            if (args.Length >= 2 && args[0] == "--open") { Terminal.Open(args[1], args.Contains("--classic")); return 0; }
            bool first;
            using (new Mutex(true, @"Local\AIWorkroom.Window", out first))
            {
                if (!first) { Native.ActivateMarked(); return 0; }
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Application.Run(new MainWindow());
            }
            return 0;
        }
        catch (Exception error)
        {
            MessageBox.Show(error.Message, AppName, MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}

internal static class Folders
{
    private static readonly string Root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "AIWorkroom");
    private static readonly string Store = Path.Combine(Root, "folders.json");

    internal static List<string> Read()
    {
        if (!File.Exists(Store)) return new List<string>();
        return new JavaScriptSerializer().Deserialize<List<string>>(File.ReadAllText(Store, Encoding.UTF8)) ?? new List<string>();
    }

    internal static void Change(string folder, bool add)
    {
        folder = Path.GetFullPath(folder);
        if (folder.Length > Path.GetPathRoot(folder).Length) folder = folder.TrimEnd('\\');
        var list = Read();
        int at = list.FindIndex(p => p.Equals(folder, StringComparison.OrdinalIgnoreCase));
        if (add ? at >= 0 : at < 0) return;
        if (add) list.Add(folder); else list.RemoveAt(at);
        Directory.CreateDirectory(Root);
        string pending = Store + ".tmp";
        File.WriteAllText(pending, new JavaScriptSerializer().Serialize(list), new UTF8Encoding(false));
        if (File.Exists(Store)) File.Replace(pending, Store, null); else File.Move(pending, Store);
    }
}

internal static class Terminal
{
    // 내장 Windows Terminal은 19041부터 동작한다. 그보다 오래된 Windows 10은 기본 콘솔 창으로 연다.
    private static bool Modern
    {
        get
        {
            int build;
            object value = Registry.GetValue(@"HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion", "CurrentBuildNumber", "0");
            return Int32.TryParse(Convert.ToString(value), out build) && build >= 19041;
        }
    }

    internal static void Open(string folder, bool classic)
    {
        folder = Path.GetFullPath(folder);
        if (!Directory.Exists(folder)) throw new DirectoryNotFoundException("폴더를 찾을 수 없습니다.\n" + folder);
        string title = new DirectoryInfo(folder).Name + " · 터미널";
        string shell = "powershell.exe -NoLogo -NoExit -ExecutionPolicy Bypass -File " + Quote(Path.Combine(Program.Home, "shell.ps1"));
        using (var gate = new Mutex(false, @"Local\AIWorkroom.Placement"))
        {
            bool held;
            try { held = gate.WaitOne(TimeSpan.FromSeconds(30)); } catch (AbandonedMutexException) { held = true; }
            if (!held) throw new TimeoutException("다른 터미널을 여는 중입니다. 잠시 뒤 다시 여세요.");
            try
            {
                var before = new HashSet<IntPtr>(Native.TerminalWindows());
                var start = classic || !Modern
                    ? new ProcessStartInfo(Path.Combine(Environment.SystemDirectory, "conhost.exe"), shell)
                    // 폴더 이름의 ;는 Windows Terminal이 명령 구분자로 읽으므로 폴더는 시작 위치로만 넘긴다.
                    : new ProcessStartInfo(Path.Combine(Program.Home, "terminal-host", "WindowsTerminal.exe"),
                        "-w new new-tab --title " + Quote(title.Replace(";", "\\;")) + " --suppressApplicationTitle -d . " + shell);
                start.WorkingDirectory = folder;
                start.UseShellExecute = false;
                start.EnvironmentVariables["AIWORKROOM_TITLE"] = title;
                using (Process.Start(start)) { }
                var watch = Stopwatch.StartNew();
                while (watch.ElapsedMilliseconds < 20000)
                {
                    foreach (var window in Native.TerminalWindows())
                        if (!before.Contains(window) && Native.Title(window).Contains(title)) { WindowLayout.PlaceNew(window); return; }
                    Thread.Sleep(50);
                }
                throw new TimeoutException("터미널 창을 열지 못했습니다. 다시 열어 보세요.");
            }
            finally { gate.ReleaseMutex(); }
        }
    }

    internal static string Quote(string value) { return "\"" + (value.EndsWith("\\") ? value + "\\" : value) + "\""; }
}

internal static class WindowLayout
{
    internal static void EnableDpi()
    {
        try { Native.SetProcessDpiAwarenessContext(new IntPtr(-4)); } catch (EntryPointNotFoundException) { Native.SetProcessDPIAware(); }
    }

    internal static Rectangle[] Halves(Rectangle area)
    {
        int middle = area.Left + area.Width / 2;
        return new[] { Rectangle.FromLTRB(area.Left, area.Top, middle, area.Bottom), Rectangle.FromLTRB(middle, area.Top, area.Right, area.Bottom) };
    }

    // 비어 있는 쪽을 왼쪽부터 고른다. 둘 다 쓰고 있으면 -1.
    internal static int FreeHalf(Rectangle[] halves, IEnumerable<Rectangle> windows)
    {
        for (int i = 0; i < halves.Length; i++)
        {
            long half = (long)halves[i].Width * halves[i].Height;
            if (!windows.Any(w => { var o = Rectangle.Intersect(w, halves[i]); return (long)o.Width * o.Height > half / 2; })) return i;
        }
        return -1;
    }

    internal static void PlaceNew(IntPtr window)
    {
        Native.Mark(window, Native.TerminalMark);
        var halves = Halves(Screen.PrimaryScreen.WorkingArea);
        int slot = FreeHalf(halves, Owned().Where(h => h != window && !Native.IsIconic(h)).Select(Native.Bounds));
        if (slot >= 0) Place(window, halves[slot]);
        Native.SetForegroundWindow(window);
    }

    internal static int Arrange()
    {
        var halves = Halves(Screen.PrimaryScreen.WorkingArea);
        var windows = Owned().OrderBy(h => Native.Bounds(h).Left).Take(2).ToList();
        for (int i = 0; i < windows.Count; i++) { Place(windows[i], halves[i]); Native.SetForegroundWindow(windows[i]); }
        return windows.Count;
    }

    private static List<IntPtr> Owned() { return Native.TerminalWindows().Where(h => Native.HasMark(h, Native.TerminalMark)).ToList(); }

    private static void Place(IntPtr window, Rectangle target)
    {
        if (Native.IsZoomed(window) || Native.IsIconic(window)) Native.ShowWindow(window, 9);
        // 보이지 않는 창 테두리만큼 보정한다. 배율이 다른 화면에서는 한 번에 맞지 않아 반복한다.
        for (int i = 0; i < 3; i++)
        {
            Rectangle visible = Native.Bounds(window), outer = Native.Outer(window);
            if (visible == target) return;
            Native.SetWindowPos(window, IntPtr.Zero, target.Left - (visible.Left - outer.Left), target.Top - (visible.Top - outer.Top),
                target.Width + outer.Width - visible.Width, target.Height + outer.Height - visible.Height, 0x14);
            Thread.Sleep(40);
        }
    }

    internal static void SelfCheck()
    {
        var halves = Halves(new Rectangle(0, 0, 1367, 728));
        Action<bool, string> check = (ok, what) => { if (!ok) throw new InvalidOperationException("self-check: " + what); };
        check(halves[0].Right == halves[1].Left && halves[1].Right == 1367, "두 칸이 빈틈없이 이어진다");
        check(FreeHalf(halves, new Rectangle[0]) == 0, "첫 창은 왼쪽");
        check(FreeHalf(halves, new[] { halves[0] }) == 1, "두 번째 창은 오른쪽");
        check(FreeHalf(halves, new[] { halves[1] }) == 0, "왼쪽을 닫으면 다시 왼쪽");
        check(FreeHalf(halves, halves) == -1, "두 칸이 차면 자리를 옮기지 않는다");
        check(Terminal.Quote("C:\\") == "\"C:\\\\\"", "드라이브 경로 따옴표");
    }
}

internal sealed class MainWindow : Form
{
    private static readonly Color Ink = Color.FromArgb(27, 35, 48), Muted = Color.FromArgb(98, 110, 128), Blue = Color.FromArgb(37, 99, 235), Soft = Color.FromArgb(228, 237, 255);
    private readonly ListBox list = new ListBox();
    private readonly Label empty = new Label();
    private readonly Button open, remove;
    private string Selected { get { return list.SelectedItem as string; } }

    internal MainWindow()
    {
        Text = Program.AppName;
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        Font = new Font("맑은 고딕", 11);
        AutoScaleMode = AutoScaleMode.Dpi;
        BackColor = Color.White;
        ForeColor = Ink;
        MinimumSize = new Size(480, 380);
        Size = new Size(580, 470);
        StartPosition = FormStartPosition.Manual;

        var body = new TableLayoutPanel { Dock = DockStyle.Fill, Padding = new Padding(22, 18, 22, 18), ColumnCount = 1, RowCount = 4 };
        body.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        body.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        body.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
        body.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        body.Controls.Add(new Label { Text = "작업 폴더", Font = new Font(Font.FontFamily, 17, FontStyle.Bold), AutoSize = true, Margin = new Padding(0) });
        body.Controls.Add(new Label { Text = "폴더를 더블클릭하면 터미널이 열립니다.", ForeColor = Muted, AutoSize = true, Margin = new Padding(2, 2, 0, 12) });

        list.Dock = DockStyle.Fill;
        list.BorderStyle = BorderStyle.None;
        list.IntegralHeight = false;
        list.DrawMode = DrawMode.OwnerDrawFixed;
        list.AccessibleName = "작업 폴더";
        list.DrawItem += DrawFolder;
        list.DoubleClick += (s, e) => OpenSelected();
        list.KeyDown += (s, e) => { if (e.KeyCode == Keys.Enter) { e.SuppressKeyPress = true; OpenSelected(); } };
        list.SelectedIndexChanged += (s, e) => UpdateButtons();
        empty.Text = "아직 작업 폴더가 없습니다.\n아래 「폴더 추가」를 누르세요.";
        empty.Dock = DockStyle.Fill;
        empty.TextAlign = ContentAlignment.MiddleCenter;
        empty.ForeColor = Muted;
        var frame = new Panel { Dock = DockStyle.Fill, Padding = new Padding(1), BackColor = Color.FromArgb(214, 221, 232), Margin = new Padding(0, 0, 0, 14) };
        var inner = new Panel { Dock = DockStyle.Fill, BackColor = Color.White };
        inner.Controls.Add(list);
        inner.Controls.Add(empty);
        frame.Controls.Add(inner);
        body.Controls.Add(frame);

        var actions = new TableLayoutPanel { Dock = DockStyle.Fill, AutoSize = true, ColumnCount = 5, RowCount = 1, Margin = new Padding(0) };
        for (int i = 0; i < 5; i++) actions.ColumnStyles.Add(i == 3 ? new ColumnStyle(SizeType.Percent, 100) : new ColumnStyle(SizeType.AutoSize));
        actions.Controls.Add(MakeButton("폴더 추가", false, AddFolder), 0, 0);
        remove = MakeButton("목록에서 빼기", false, RemoveFolder);
        actions.Controls.Add(remove, 1, 0);
        actions.Controls.Add(MakeButton("좌우 정렬", false, () => WindowLayout.Arrange()), 2, 0);
        open = MakeButton("터미널 열기", true, OpenSelected);
        actions.Controls.Add(open, 4, 0);
        body.Controls.Add(actions);
        Controls.Add(body);

        Load += (s, e) =>
        {
            list.ItemHeight = Math.Min(255, Font.Height * 3 + 6);
            // 첫 터미널이 왼쪽에 열려도 이 창이 가려지지 않게 오른쪽 절반 가운데에 둔다.
            var right = WindowLayout.Halves(Screen.PrimaryScreen.WorkingArea)[1];
            Location = new Point(Math.Max(right.Left, right.Left + (right.Width - Width) / 2), right.Top + Math.Max(0, (right.Height - Height) / 2));
        };
        Shown += (s, e) => { Native.Mark(Handle, Native.WindowMark); Reload(null); list.Focus(); };
        Activated += (s, e) => Reload(Selected);
    }

    private Button MakeButton(string text, bool primary, Action click)
    {
        var button = new Button { Text = text, AutoSize = true, FlatStyle = FlatStyle.Flat, Padding = new Padding(8, 4, 8, 4), Margin = new Padding(0, 0, 8, 0), BackColor = primary ? Blue : Color.White, ForeColor = primary ? Color.White : Ink };
        button.FlatAppearance.BorderColor = primary ? Blue : Color.FromArgb(200, 209, 222);
        button.Click += (s, e) => Try(click);
        return button;
    }

    private void Try(Action action)
    {
        try { action(); }
        catch (Exception error) { MessageBox.Show(this, error.Message, Program.AppName, MessageBoxButtons.OK, MessageBoxIcon.Warning); }
    }

    private void UpdateButtons() { open.Enabled = remove.Enabled = Selected != null; }

    private void Reload(string select)
    {
        var folders = Folders.Read();
        if (!folders.SequenceEqual(list.Items.Cast<string>()))
        {
            list.Items.Clear();
            list.Items.AddRange(folders.ToArray());
        }
        int at = select == null ? -1 : list.Items.IndexOf(select);
        if (list.Items.Count > 0 && (at >= 0 || list.SelectedIndex < 0)) list.SelectedIndex = Math.Max(0, at);
        list.Visible = folders.Count > 0;
        UpdateButtons();
    }

    private void DrawFolder(object sender, DrawItemEventArgs e)
    {
        if (e.Index < 0) return;
        string path = (string)list.Items[e.Index];
        bool selected = (e.State & DrawItemState.Selected) != 0;
        using (var back = new SolidBrush(selected ? Soft : Color.White)) e.Graphics.FillRectangle(back, e.Bounds);
        if (selected) using (var bar = new SolidBrush(Blue)) e.Graphics.FillRectangle(bar, e.Bounds.Left, e.Bounds.Top, 4, e.Bounds.Height);
        var area = Rectangle.Inflate(e.Bounds, -16, -6);
        var flags = TextFormatFlags.NoPrefix | TextFormatFlags.SingleLine | TextFormatFlags.VerticalCenter;
        using (var bold = new Font(Font.FontFamily, 12, FontStyle.Bold))
            TextRenderer.DrawText(e.Graphics, new DirectoryInfo(path).Name, bold, new Rectangle(area.X, area.Y, area.Width, area.Height * 3 / 5), Ink, flags | TextFormatFlags.EndEllipsis);
        using (var small = new Font(Font.FontFamily, 9))
            TextRenderer.DrawText(e.Graphics, path, small, new Rectangle(area.X, area.Y + area.Height * 3 / 5, area.Width, area.Height * 2 / 5), Muted, flags | TextFormatFlags.PathEllipsis);
    }

    private void AddFolder()
    {
        string folder = FolderPicker.Show(Handle);
        if (folder == null) return;
        Folders.Change(folder, true);
        Reload(Folders.Read().Last(p => p.Equals(folder.Length > 3 ? folder.TrimEnd('\\') : folder, StringComparison.OrdinalIgnoreCase)));
        OpenSelected();
    }

    private void RemoveFolder()
    {
        if (Selected == null) return;
        Folders.Change(Selected, false);
        Reload(null);
    }

    private void OpenSelected()
    {
        if (Selected == null) return;
        // 창이 뜰 때까지 기다리는 동안 목록이 멈추지 않게 별도 프로세스에서 연다.
        Try(() => { using (Process.Start(new ProcessStartInfo(Application.ExecutablePath, "--open " + Terminal.Quote(Selected)) { UseShellExecute = false })) { } });
    }
}

internal static class FolderPicker
{
    internal static string Show(IntPtr owner)
    {
        var dialog = (IFileDialog)new FileOpenDialog();
        IShellItem item = null;
        try
        {
            uint options;
            dialog.GetOptions(out options);
            dialog.SetOptions(options | 0x20u | 0x40u | 0x800u); // PICKFOLDERS, FORCEFILESYSTEM, PATHMUSTEXIST
            dialog.SetTitle("작업할 폴더 선택");
            dialog.SetOkButtonLabel("폴더 열기");
            int result = dialog.Show(owner);
            if (result == unchecked((int)0x800704C7)) return null;
            Marshal.ThrowExceptionForHR(result);
            dialog.GetResult(out item);
            IntPtr path;
            item.GetDisplayName(0x80058000u, out path); // SIGDN_FILESYSPATH
            try { return Marshal.PtrToStringUni(path); } finally { Marshal.FreeCoTaskMem(path); }
        }
        finally
        {
            if (item != null) Marshal.FinalReleaseComObject(item);
            Marshal.FinalReleaseComObject(dialog);
        }
    }

    [ComImport, Guid("DC1C5A9C-E88A-4DDE-A5A1-60F82A20AEF7")]
    private class FileOpenDialog { }
    [ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("42F85136-DB7E-439C-85F1-E4075D135FC8")]
    private interface IFileDialog
    {
        [PreserveSig] int Show(IntPtr owner);
        void SetFileTypes(uint count, IntPtr types);
        void SetFileTypeIndex(uint index);
        void GetFileTypeIndex(out uint index);
        void Advise(IntPtr events, out uint cookie);
        void Unadvise(uint cookie);
        void SetOptions(uint options);
        void GetOptions(out uint options);
        void SetDefaultFolder(IShellItem folder);
        void SetFolder(IShellItem folder);
        void GetFolder(out IShellItem folder);
        void GetCurrentSelection(out IShellItem item);
        void SetFileName([MarshalAs(UnmanagedType.LPWStr)] string name);
        void GetFileName(out IntPtr name);
        void SetTitle([MarshalAs(UnmanagedType.LPWStr)] string title);
        void SetOkButtonLabel([MarshalAs(UnmanagedType.LPWStr)] string label);
        void SetFileNameLabel([MarshalAs(UnmanagedType.LPWStr)] string label);
        void GetResult(out IShellItem item);
    }
    [ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("43826D1E-E718-42EE-BC55-A1E261C37BFE")]
    private interface IShellItem
    {
        void BindToHandler(IntPtr context, ref Guid handler, ref Guid iid, out IntPtr result);
        void GetParent(out IShellItem parent);
        void GetDisplayName(uint kind, out IntPtr name);
    }
}

internal static class Native
{
    internal const string TerminalMark = "AIWorkroom.Terminal", WindowMark = "AIWorkroom.Window";

    internal static List<IntPtr> TerminalWindows()
    {
        var found = new List<IntPtr>();
        EnumWindows((h, p) =>
        {
            var name = new StringBuilder(64);
            GetClassName(h, name, name.Capacity);
            string kind = name.ToString();
            if (IsWindowVisible(h) && (kind == "CASCADIA_HOSTING_WINDOW_CLASS" || kind == "ConsoleWindowClass")) found.Add(h);
            return true;
        }, IntPtr.Zero);
        return found;
    }
    internal static void ActivateMarked()
    {
        EnumWindows((h, p) =>
        {
            if (!HasMark(h, WindowMark)) return true;
            if (IsIconic(h)) ShowWindow(h, 9);
            SetForegroundWindow(h);
            return false;
        }, IntPtr.Zero);
    }
    internal static string Title(IntPtr h) { var text = new StringBuilder(512); GetWindowText(h, text, text.Capacity); return text.ToString(); }
    internal static void Mark(IntPtr h, string name) { SetProp(h, name, new IntPtr(1)); }
    internal static bool HasMark(IntPtr h, string name) { return GetProp(h, name) != IntPtr.Zero; }
    internal static Rectangle Outer(IntPtr h) { Rect r; GetWindowRect(h, out r); return Rectangle.FromLTRB(r.L, r.T, r.R, r.B); }
    internal static Rectangle Bounds(IntPtr h)
    {
        Rect r;
        return DwmGetWindowAttribute(h, 9, out r, Marshal.SizeOf(typeof(Rect))) == 0 ? Rectangle.FromLTRB(r.L, r.T, r.R, r.B) : Outer(h);
    }

    [StructLayout(LayoutKind.Sequential)] private struct Rect { public int L, T, R, B; }
    private delegate bool EnumProc(IntPtr h, IntPtr p);
    [DllImport("user32")] private static extern bool EnumWindows(EnumProc callback, IntPtr p);
    [DllImport("user32", CharSet = CharSet.Unicode)] private static extern int GetClassName(IntPtr h, StringBuilder text, int size);
    [DllImport("user32", CharSet = CharSet.Unicode)] private static extern int GetWindowText(IntPtr h, StringBuilder text, int size);
    [DllImport("user32", CharSet = CharSet.Unicode)] private static extern bool SetProp(IntPtr h, string name, IntPtr value);
    [DllImport("user32", CharSet = CharSet.Unicode)] private static extern IntPtr GetProp(IntPtr h, string name);
    [DllImport("user32")] private static extern bool GetWindowRect(IntPtr h, out Rect r);
    [DllImport("user32")] private static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32")] internal static extern bool IsIconic(IntPtr h);
    [DllImport("user32")] internal static extern bool IsZoomed(IntPtr h);
    [DllImport("user32")] internal static extern bool ShowWindow(IntPtr h, int mode);
    [DllImport("user32")] internal static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32")] internal static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int width, int height, uint flags);
    [DllImport("user32")] internal static extern bool SetProcessDpiAwarenessContext(IntPtr context);
    [DllImport("user32")] internal static extern bool SetProcessDPIAware();
    [DllImport("dwmapi")] private static extern int DwmGetWindowAttribute(IntPtr h, int attribute, out Rect r, int size);
}
