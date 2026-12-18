# ---------------------------------------------------------
# AND5_build.ps1  / 2026-12-19 / ANa
# Full build into out\ (like awbuild in AWC).
# Runs npm install if node_modules is missing, then npm run build.
# ---------------------------------------------------------
. (Join-Path $PSScriptRoot 'AND5_initenv.ps1')
Push-Location $env:AND5_MAIN
# A build must not use development mode: the drafts would go into the site.
$env:NODE_ENV = 'production'
try {
    if (-not (Test-Path (Join-Path $env:AND5_MAIN 'node_modules'))) { npm install }
    npm run build
    exit $LASTEXITCODE
} finally { Pop-Location }