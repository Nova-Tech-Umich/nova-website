# Prints flag.html to the print-ready PDF with headless Chrome.
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$out  = Join-Path $here "..\..\Nova_Tech_Flag_61x38.pdf"
$src  = "file:///" + ((Join-Path $here "flag.html") -replace "\\", "/")
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=10000 "--print-to-pdf=$out" $src 2>&1 | Select-Object -Last 1
