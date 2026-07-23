$appUrl = "http://localhost:3000"

for ($attempt = 0; $attempt -lt 90; $attempt++) {
    try {
        $response = Invoke-WebRequest -Uri $appUrl -UseBasicParsing -TimeoutSec 2
        if ($response.StatusCode -eq 200) { break }
    }
    catch {
        Start-Sleep -Seconds 1
    }
}

$edgePath = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
$chromePath = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
$chromeX86Path = "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe"
$arguments = "--app=$appUrl --window-size=560,240"

if (Test-Path -LiteralPath $edgePath) {
    Start-Process -FilePath $edgePath -ArgumentList $arguments
}
elseif (Test-Path -LiteralPath $chromePath) {
    Start-Process -FilePath $chromePath -ArgumentList $arguments
}
elseif (Test-Path -LiteralPath $chromeX86Path) {
    Start-Process -FilePath $chromeX86Path -ArgumentList $arguments
}
else {
    Start-Process $appUrl
}
