# Prints banner.html to the print-ready PDF with headless Chrome.
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$out  = Join-Path $here "..\..\Nova_Tech_Popup_Banner_33.5x80.pdf"
$src  = "file:///" + ((Join-Path $here "banner.html") -replace "\\", "/")
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=10000 "--print-to-pdf=$out" $src 2>&1 | Select-Object -Last 1
