# AND5 build: Full build (like awbuild). Runs npm run build in AND5_MAIN.
. (Join-Path $PSScriptRoot 'AND5_initenv.ps1')
Push-Location $env:AND5_MAIN
try {
    if (-not (Test-Path (Join-Path $env:AND5_MAIN 'node_modules'))) { npm install }
    npm run build
    exit $LASTEXITCODE
} finally { Pop-Location }
