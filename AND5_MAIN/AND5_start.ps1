# AND5 start: Development server (like aw start). Runs npm run dev in AND5_MAIN.
. (Join-Path $PSScriptRoot 'AND5_initenv.ps1')
Push-Location $env:AND5_MAIN
try {
    if (-not (Test-Path (Join-Path $env:AND5_MAIN 'node_modules'))) { npm install }
    npm run dev
    exit $LASTEXITCODE
} finally { Pop-Location }
