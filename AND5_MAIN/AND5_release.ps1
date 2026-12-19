# ---------------------------------------------------------
# AND5_release.ps1  / 2026-12-20 / ANa
# Packs the built packages (out\md, out\astro, out\ui) into out\releases\*.tgz (runs npm run release).
# Run AND5_check.ps1 first. A version is packed only once.
# ---------------------------------------------------------
. (Join-Path $PSScriptRoot 'AND5_initenv.ps1')
Push-Location $env:AND5_MAIN
# A build must not use development mode: the drafts would go into the site.
$env:NODE_ENV = 'production'
try {
    npm run release
    exit $LASTEXITCODE
} finally { Pop-Location }