param(
    [Parameter(Mandatory = $true)][string]$Url,
    [Parameter(Mandatory = $true)][string]$Output,
    [string]$Evaluate = '',
    [int]$Port = 9222,
    [int]$Width = 1440,
    [int]$Height = 1000,
    [int]$WaitMilliseconds = 5000,
    [ValidateSet('png', 'jpeg', 'webp')][string]$Format = 'png',
    [ValidateRange(1, 100)][int]$Quality = 82
)

$ErrorActionPreference = 'Stop'
$chromePath = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$profile = Join-Path $env:TEMP "codex-chrome-$Port"
$chrome = Start-Process -FilePath $chromePath -ArgumentList @(
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    "--remote-debugging-port=$Port", "--user-data-dir=$profile", 'about:blank'
) -WindowStyle Hidden -PassThru

try {
    $ready = $false
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        try {
            Invoke-RestMethod -Uri "http://127.0.0.1:$Port/json/version" -TimeoutSec 1 | Out-Null
            $ready = $true
            break
        } catch {
            Start-Sleep -Milliseconds 250
        }
    }
    if (-not $ready) { throw 'Chrome DevTools endpoint did not become ready.' }

    $encodedUrl = [Uri]::EscapeDataString($Url)
    $target = Invoke-RestMethod -Method Put -Uri "http://127.0.0.1:$Port/json/new?$encodedUrl"
    $socket = [Net.WebSockets.ClientWebSocket]::new()
    $socket.ConnectAsync([Uri]$target.webSocketDebuggerUrl, [Threading.CancellationToken]::None).GetAwaiter().GetResult()
    $script:messageId = 0

    function Receive-CdpMessage {
        $stream = [IO.MemoryStream]::new()
        $buffer = New-Object byte[] 65536
        do {
            $segment = [ArraySegment[byte]]::new($buffer)
            $result = $socket.ReceiveAsync($segment, [Threading.CancellationToken]::None).GetAwaiter().GetResult()
            $stream.Write($buffer, 0, $result.Count)
        } while (-not $result.EndOfMessage)
        $text = [Text.Encoding]::UTF8.GetString($stream.ToArray())
        $stream.Dispose()
        return $text | ConvertFrom-Json
    }

    function Send-CdpCommand([string]$Method, [hashtable]$Params = @{}) {
        $script:messageId++
        $payload = @{ id = $script:messageId; method = $Method; params = $Params } | ConvertTo-Json -Depth 12 -Compress
        $bytes = [Text.Encoding]::UTF8.GetBytes($payload)
        $socket.SendAsync([ArraySegment[byte]]::new($bytes), [Net.WebSockets.WebSocketMessageType]::Text, $true, [Threading.CancellationToken]::None).GetAwaiter().GetResult()
        do { $message = Receive-CdpMessage } while ($message.id -ne $script:messageId)
        if ($message.error) { throw "$Method failed: $($message.error.message)" }
        return $message.result
    }

    Send-CdpCommand 'Page.enable' | Out-Null
    Send-CdpCommand 'Runtime.enable' | Out-Null
    Send-CdpCommand 'Emulation.setDeviceMetricsOverride' @{ width = $Width; height = $Height; deviceScaleFactor = 1; mobile = $false } | Out-Null
    Send-CdpCommand 'Page.navigate' @{ url = $Url } | Out-Null
    Start-Sleep -Milliseconds $WaitMilliseconds
    if ($Evaluate) {
        Send-CdpCommand 'Runtime.evaluate' @{ expression = $Evaluate; awaitPromise = $true; returnByValue = $true } | Out-Null
        Start-Sleep -Milliseconds 1200
    }
    $captureParams = @{ format = $Format; captureBeyondViewport = $false; fromSurface = $true }
    if ($Format -ne 'png') { $captureParams.quality = $Quality }
    $capture = Send-CdpCommand 'Page.captureScreenshot' $captureParams
    [IO.File]::WriteAllBytes($Output, [Convert]::FromBase64String($capture.data))
    $title = Send-CdpCommand 'Runtime.evaluate' @{ expression = 'document.title'; returnByValue = $true }
    Write-Output "Captured $($title.result.value) -> $Output"
    $socket.Dispose()
} finally {
    Stop-Process -Id $chrome.Id -Force -ErrorAction SilentlyContinue
}
