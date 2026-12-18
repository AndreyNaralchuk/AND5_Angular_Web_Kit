# ---------------------------------------------------------
# AND5_start.ps1  / 2026-12-19 / ANa
# Starts the dev server of the demo site (like aw start in AWC).
# Runs npm install if node_modules is missing, then npm run dev.
# ---------------------------------------------------------
. (Join-Path $PSScriptRoot 'AND5_initenv.ps1')
Push-Location $env:AND5_MAIN
try {
    if (-not (Test-Path (Join-Path $env:AND5_MAIN 'node_modules'))) { npm install }
    npm run dev
    exit $LASTEXITCODE
} finally { Pop-Location }