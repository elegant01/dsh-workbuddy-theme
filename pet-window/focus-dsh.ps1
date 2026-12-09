Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class WBFocusDsh {
  public delegate bool CB(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(CB cb, IntPtr l);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr h, StringBuilder sb, int n);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
  [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
}
"@
$script:target = [IntPtr]::Zero
$cb = [WBFocusDsh+CB]{
  param($h, $l)
  if ([WBFocusDsh]::IsWindowVisible($h)) {
    $sb = New-Object System.Text.StringBuilder 300
    [void][WBFocusDsh]::GetWindowText($h, $sb, 300)
    $t = $sb.ToString()
    if ($t -like '*DeepSeek Harness*') {
      $procId = [uint32]0
      [void][WBFocusDsh]::GetWindowThreadProcessId($h, [ref]$procId)
      $p = Get-Process -Id $procId -ErrorAction SilentlyContinue
      if ($p -and $p.ProcessName -eq 'DeepSeek Harness') { $script:target = $h }
    }
  }
  return $true
}
[void][WBFocusDsh]::EnumWindows($cb, [IntPtr]::Zero)
if ($script:target -eq [IntPtr]::Zero) { Write-Output 'NO_TARGET'; exit 1 }
$h = $script:target
$fg = [WBFocusDsh]::GetForegroundWindow()
$fgPid = [uint32]0
$fgThread = [uint32]0
if ($fg -ne [IntPtr]::Zero) { $fgThread = [WBFocusDsh]::GetWindowThreadProcessId($fg, [ref]$fgPid) }
$targetPid = [uint32]0
$targetThread = [WBFocusDsh]::GetWindowThreadProcessId($h, [ref]$targetPid)
$attached = $false
if ($fgThread -ne 0 -and $fgThread -ne $targetThread) {
  $attached = [WBFocusDsh]::AttachThreadInput($fgThread, $targetThread, $true)
}
# 只在最小化时还原（SW_RESTORE）：可见窗口（含全屏/最大化）绝不能动，
# 否则全屏的 DSH 会被强制还原成小窗。
if ([WBFocusDsh]::IsIconic($h)) { [void][WBFocusDsh]::ShowWindow($h, 9) }
# HWND_TOPMOST(-1) then HWND_NOTOPMOST(-2) to raise without pinning
[void][WBFocusDsh]::SetWindowPos($h, [IntPtr](-1), 0, 0, 0, 0, 0x0003)
[void][WBFocusDsh]::SetForegroundWindow($h)
[void][WBFocusDsh]::BringWindowToTop($h)
[void][WBFocusDsh]::SetWindowPos($h, [IntPtr](-2), 0, 0, 0, 0, 0x0003)
if ($attached) { [void][WBFocusDsh]::AttachThreadInput($fgThread, $targetThread, $false) }
Write-Output ('focused hwnd=' + $h + ' attached=' + $attached)
