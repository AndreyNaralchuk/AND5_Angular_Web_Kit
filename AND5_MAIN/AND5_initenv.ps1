# AND5 environment, like initEnv in AWC. Run from the AND5_MAIN folder with a dot: . .\AND5_initenv.ps1
$env:AND5_MAIN     = $PSScriptRoot
$env:AND5_KIT_HOME = Split-Path $PSScriptRoot -Parent
$env:AND5_SRC      = Join-Path $PSScriptRoot 'src'
$env:AND5_OUT      = Join-Path $PSScriptRoot 'out'
$env:NODE_ENV      = 'development'
Write-Host "AND5 environment set. AND5_MAIN=$env:AND5_MAIN"
