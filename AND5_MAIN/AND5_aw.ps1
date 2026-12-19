# ---------------------------------------------------------
# AND5_aw.ps1  / 2026-12-20 / ANa
# One entry for all commands (like aw in AWC): AND5_aw.ps1 <command> [args]
# Commands: start, build, check, release. They call AND5_<command>.ps1 and pass the args.
# ---------------------------------------------------------
. (Join-Path $PSScriptRoot 'AND5_initenv.ps1')

$commands = [ordered]@{
    start   = 'dev server of the demo site   (AND5_start.ps1, AWC aw start)'
    build   = 'full build into out\          (AND5_build.ps1, AWC awbuild)'
    check   = 'all checks, the same as CI    (AND5_check.ps1)'
    release = '.tgz files into out\releases\ (AND5_release.ps1)'
}

$command = if ($args.Count -gt 0) { [string]$args[0] } else { 'help' }
$rest = if ($args.Count -gt 1) { $args[1..($args.Count - 1)] } else { @() }

if ($command -in @('help', '-h', '--help', '/?') -or -not $commands.Contains($command)) {
    if ($command -notin @('help', '-h', '--help', '/?')) { Write-Host "Unknown command: $command" }
    Write-Host 'Usage: .\AND5_aw.ps1 <command> [args]'
    Write-Host 'Commands:'
    foreach ($name in $commands.Keys) { Write-Host ('  {0,-8} {1}' -f $name, $commands[$name]) }
    Write-Host '  help     this list'
    if ($command -in @('help', '-h', '--help', '/?')) { exit 0 } else { exit 2 }
}

$script = Join-Path $PSScriptRoot ("AND5_$command.ps1")
& $script @rest
exit $LASTEXITCODE
