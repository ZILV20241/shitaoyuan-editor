$ErrorActionPreference = 'Stop'

$siteDir = Join-Path $PSScriptRoot 'dist'
$url = 'http://127.0.0.1:4173/'

if (-not (Test-Path -LiteralPath (Join-Path $siteDir 'index.html'))) {
    throw "Site files were not found in: $siteDir"
}

function Test-Site {
    try {
        $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2
        return $response.StatusCode -eq 200 -and
            $response.Content -match '<title>世外桃源广场 · 六区空间规划</title>'
    }
    catch {
        return $false
    }
}

if (-not (Test-Site)) {
    $python = (Get-Command python -ErrorAction Stop).Source
    Start-Process -FilePath $python `
        -ArgumentList @('-m', 'http.server', '4173', '--bind', '127.0.0.1', '--directory', $siteDir) `
        -WorkingDirectory $siteDir `
        -WindowStyle Hidden

    $ready = $false
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        Start-Sleep -Milliseconds 250
        if (Test-Site) {
            $ready = $true
            break
        }
    }

    if (-not $ready) {
        throw "The local server did not become ready at $url"
    }
}

Start-Process $url
Write-Host "Local site is running: $url"
