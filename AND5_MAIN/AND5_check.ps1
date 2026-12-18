# ---------------------------------------------------------
# AND5_check.ps1  / 2026-12-19 / ANa
# All checks: format, build, types, tests, demo build, browser tests.
# Runs npm run check. The browser tests need Edge or Chrome.
# Exit code 0 = all passed. Other = failure.
# ---------------------------------------------------------
. (Join-Path $PSScriptRoot 'AND5_initenv.ps1')
Push-Location $env:AND5_MAIN
# A build must not use development mode: the drafts would go into the site.
$env:NODE_ENV = 'production'
try {
    if (-not (Test-Path (Join-Path $env:AND5_MAIN 'node_modules'))) { npm install }
    $browsers = @(
        $env:AND5_BROWSER,
        'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
        'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
        'C:\Program Files\Google\Chrome\Application\chrome.exe'
    )
    $found = $browsers | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
    if ($found) {
        Write-Host "Browser found: $found"
    } else {
        Write-Host 'WARNING: No Edge or Chrome found. The browser tests (npm run test:e2e) will fail. Set AND5_BROWSER to the browser program.'
    }
    npm run check
    $code = $LASTEXITCODE
    if ($code -eq 0) { Write-Host 'AND5_check: all checks passed.' } else { Write-Host "AND5_check: FAILED, exit code $code." }
    exit $code
} finally { Pop-Location }