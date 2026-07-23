Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$outPath = Join-Path $root "docs\bieu-do-tuan-tu-dang-ki.png"

$width = 1600
$height = 1350
$bmp = New-Object System.Drawing.Bitmap $width, $height
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.Clear([System.Drawing.Color]::White)

$black = [System.Drawing.Color]::FromArgb(17, 24, 39)
$gray = [System.Drawing.Color]::FromArgb(75, 85, 99)
$light = [System.Drawing.Color]::FromArgb(249, 250, 251)
$band = [System.Drawing.Color]::FromArgb(243, 244, 246)

$pen = New-Object System.Drawing.Pen $black, 2
$thin = New-Object System.Drawing.Pen $black, 1.4
$dash = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(156, 163, 175)), 1.4
$dash.DashPattern = @(8, 7)
$returnPen = New-Object System.Drawing.Pen $gray, 1.5
$returnPen.DashPattern = @(7, 5)
$boxPen = New-Object System.Drawing.Pen $gray, 1.6
$sep = New-Object System.Drawing.Pen $gray, 1.4
$sep.DashPattern = @(10, 7)

$fontTitle = New-Object System.Drawing.Font "Times New Roman", 25, ([System.Drawing.FontStyle]::Bold)
$fontCaption = New-Object System.Drawing.Font "Times New Roman", 24, ([System.Drawing.FontStyle]::Bold)
$font = New-Object System.Drawing.Font "Arial", 14
$fontSmall = New-Object System.Drawing.Font "Arial", 12
$brush = New-Object System.Drawing.SolidBrush $black
$lightBrush = New-Object System.Drawing.SolidBrush $light
$bandBrush = New-Object System.Drawing.SolidBrush $band

function Draw-Text($text, $x, $y, $size = "small") {
  $f = if ($size -eq "title") { $script:fontTitle } elseif ($size -eq "caption") { $script:fontCaption } elseif ($size -eq "normal") { $script:font } else { $script:fontSmall }
  $script:g.DrawString($text, $f, $script:brush, [float]$x, [float]$y)
}

function Draw-Box($x, $y, $w, $h, $label, $guard) {
  $script:g.DrawRectangle($script:boxPen, $x, $y, $w, $h)
  $script:g.FillRectangle($script:bandBrush, $x, $y, 230, 30)
  $script:g.DrawRectangle($script:boxPen, $x, $y, 230, 30)
  Draw-Text $label ($x + 12) ($y + 7)
  Draw-Text $guard ($x + 48) ($y + 7)
}

function Draw-Participant($x, $label) {
  $script:g.FillRectangle($script:lightBrush, $x - 82, 88, 164, 44)
  $script:g.DrawRectangle($script:pen, $x - 82, 88, 164, 44)
  $sf = New-Object System.Drawing.StringFormat
  $sf.Alignment = [System.Drawing.StringAlignment]::Center
  $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
  $rect = New-Object System.Drawing.RectangleF ($x - 82), 88, 164, 44
  $script:g.DrawString($label, $script:font, $script:brush, $rect, $sf)
  $sf.Dispose()
}

function Draw-ArrowHead($x1, $y1, $x2, $y2, $color) {
  $angle = [Math]::Atan2($y2 - $y1, $x2 - $x1)
  $len = 12
  $a1 = $angle + [Math]::PI * 0.82
  $a2 = $angle - [Math]::PI * 0.82
  $p1 = New-Object System.Drawing.PointF ([float]$x2), ([float]$y2)
  $p2 = New-Object System.Drawing.PointF ([float]($x2 + $len * [Math]::Cos($a1))), ([float]($y2 + $len * [Math]::Sin($a1)))
  $p3 = New-Object System.Drawing.PointF ([float]($x2 + $len * [Math]::Cos($a2))), ([float]($y2 + $len * [Math]::Sin($a2)))
  $b = New-Object System.Drawing.SolidBrush $color
  $script:g.FillPolygon($b, @($p1, $p2, $p3))
  $b.Dispose()
}

function Draw-Message($x1, $y, $x2, $text, $return = $false) {
  $p = if ($return) { $script:returnPen } else { $script:thin }
  $c = if ($return) { $script:gray } else { $script:black }
  $script:g.DrawLine($p, $x1, $y, $x2, $y)
  Draw-ArrowHead $x1 $y $x2 $y $c
  Draw-Text $text ([Math]::Min($x1, $x2) + 22) ($y - 22)
}

function Draw-SelfMessage($x, $y, $text) {
  $script:g.DrawLine($script:thin, $x, $y, $x + 95, $y)
  $script:g.DrawLine($script:thin, $x + 95, $y, $x + 95, $y + 28)
  $script:g.DrawLine($script:thin, $x + 95, $y + 28, $x + 12, $y + 28)
  Draw-ArrowHead ($x + 95) ($y + 28) ($x + 12) ($y + 28) $script:black
  Draw-Text $text ($x + 16) ($y - 23)
}

Draw-Text "3.4.1. Bieu do tuan tu dang ki" 55 25 "title"
$g.DrawRectangle($boxPen, 40, 65, 1520, 1190)
Draw-Text "sd Register" 55 78

$g.DrawEllipse($pen, 142, 92, 26, 26)
$g.DrawLine($pen, 155, 118, 155, 150)
$g.DrawLine($pen, 132, 132, 178, 132)
$g.DrawLine($pen, 155, 150, 137, 180)
$g.DrawLine($pen, 155, 150, 173, 180)
Draw-Text ": User" 120 188 "normal"

Draw-Participant 390 ": Register Page"
Draw-Participant 690 ": Auth API"
Draw-Participant 995 ": AuthController"
Draw-Participant 1330 ": Database"

foreach ($x in @(155, 390, 690, 995, 1330)) {
  $g.DrawLine($dash, $x, 220, $x, 1230)
}

$g.DrawRectangle($pen, 382, 245, 16, 945)
$g.DrawRectangle($pen, 682, 345, 16, 740)
$g.DrawRectangle($pen, 987, 385, 16, 700)
$g.DrawRectangle($pen, 1322, 465, 16, 330)

Draw-Message 155 255 382 "1: Nhap ho ten, email, mat khau"
Draw-SelfMessage 398 305 "2: Kiem tra truong bat buoc va dinh dang email"

Draw-Box 75 350 1410 880 "alt" "[Nhap dung dinh dang]"
Draw-Message 398 385 682 "3: Gui thong tin dang ki"
Draw-Message 698 430 987 "4: POST /auth/register"
Draw-SelfMessage 1003 475 "5: Kiem tra name, email, password"
Draw-Message 1003 525 1322 "6: Tim tai khoan theo email"

Draw-Box 110 555 1340 580 "alt" "[Email chua ton tai]"
Draw-Message 1322 600 1003 "7: Khong tim thay tai khoan" $true
Draw-Message 1003 645 1322 "8: Tao tai khoan role member"
Draw-SelfMessage 1338 690 "9: Hash mat khau bang bcrypt"
Draw-Message 1322 735 1003 "10: Them tai khoan thanh cong" $true
Draw-SelfMessage 1003 780 "11: Sinh JWT"
Draw-Message 987 825 698 "12: Tra token va thong tin user" $true
Draw-SelfMessage 698 870 "13: Luu token, cap nhat user"
Draw-Message 682 915 398 "14: Dang ki thanh cong" $true
Draw-Message 382 950 155 "15: Chuyen den trang /books" $true

$g.DrawLine($sep, 110, 980, 1450, 980)
Draw-Text "[Email da ton tai]" 128 1005
Draw-Message 1322 1025 1003 "7: Tai khoan da ton tai" $true
Draw-Message 987 1055 698 "8: Tra ve loi 400" $true
Draw-Message 682 1085 398 "9: Dang ki that bai" $true
Draw-Message 382 1115 155 "10: Bao loi email da dang ki" $true

$g.DrawLine($sep, 75, 1135, 1485, 1135)
Draw-Text "[Nhap sai dinh dang]" 95 1160
Draw-Message 382 1190 155 "3: Bao loi du lieu sai" $true

Draw-Text "Hinh 3.5 Bieu do tuan tu chuc nang dang ki" 470 1295 "caption"

$bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)

$g.Dispose()
$bmp.Dispose()
$pen.Dispose()
$thin.Dispose()
$dash.Dispose()
$returnPen.Dispose()
$boxPen.Dispose()
$sep.Dispose()
$fontTitle.Dispose()
$fontCaption.Dispose()
$font.Dispose()
$fontSmall.Dispose()
$brush.Dispose()
$lightBrush.Dispose()
$bandBrush.Dispose()

Write-Output $outPath
