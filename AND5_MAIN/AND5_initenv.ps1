# ---------------------------------------------------------
# AND5_initenv.ps1  / 2026-12-19 / ANa
# Sets the AND5 environment variables (like initEnv in AWC).
# Dot-source it: . .\AND5_initenv.ps1
# ---------------------------------------------------------
$env:AND5_PROJECT = 'AND5_Angular_Web_Kit'
$env:AND5_MAIN    = $PSScriptRoot
$env:AND5_ROOT    = Split-Path $PSScriptRoot -Parent
$env:AND5_SRC     = Join-Path $PSScriptRoot 'src'
$env:AND5_OUT     = Join-Path $PSScriptRoot 'out'
$env:AND5_LOCAL   = Join-Path $PSScriptRoot 'local'
$env:NODE_ENV     = 'development'
Write-Host "AND5 environment set. AND5_PROJECT=$env:AND5_PROJECT AND5_MAIN=$env:AND5_MAIN"