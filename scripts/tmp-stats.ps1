param([string]$Path)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$b = [System.Drawing.Bitmap]::FromFile($Path)
Write-Output ("size " + $b.Width + "x" + $b.Height)
$c = @{}
for ($x = 0; $x -lt $b.Width; $x += 24) {
  for ($y = 0; $y -lt $b.Height; $y += 24) {
    $p = $b.GetPixel($x, $y)
    $k = "" + $p.R + "," + $p.G + "," + $p.B
    if (-not $c.ContainsKey($k)) { $c[$k] = 0 }
    $c[$k] = $c[$k] + 1
  }
}
$c.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 10 | ForEach-Object {
  Write-Output ($_.Key + " x" + $_.Value)
}
$b.Dispose()
