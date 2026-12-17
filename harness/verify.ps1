#Requires -Version 5.1
<#
Deterministic verification entry point (Harness feedback loop).

Usage:
    ./harness/verify.ps1

Checks:
    1. Scaffold integrity (AGENTS.md, openspec/config.yaml)
    2. openspec validate --all --strict
    3. backend Maven Wrapper tests when backend/ exists
    4. frontend pnpm test and build when frontend/package.json exists
    5. lint / typecheck / test / build scripts defined in package.json

Exits with a non-zero code if any check fails. Check 3 is skipped when
backend/ does not exist; check 4 is skipped when frontend/package.json does
not exist; check 5 is skipped when package.json does not exist.
#>

$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root

$script:Failed = 0

function Write-Pass {
    param([string]$Name)
    Write-Host "[PASS] $Name" -ForegroundColor Green
}

function Write-Fail {
    param([string]$Name)
    $script:Failed++
    Write-Host "[FAIL] $Name" -ForegroundColor Red
}

Write-Host "Harness verify @ $root" -ForegroundColor Cyan

# 1. Scaffold integrity
$required = @('AGENTS.md', 'openspec/config.yaml', 'harness/verify.ps1')
foreach ($file in $required) {
    if (Test-Path -LiteralPath (Join-Path $root $file)) {
        Write-Pass "structure: $file"
    }
    else {
        Write-Fail "structure: missing $file"
    }
}

# 2. OpenSpec validation
$openspec = Get-Command openspec -ErrorAction SilentlyContinue
if ($null -eq $openspec) {
    Write-Fail 'openspec validate --all --strict: openspec CLI not found (npm install -g @fission-ai/openspec)'
}
else {
    $output = & openspec validate --all --strict 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Pass 'openspec validate --all --strict'
    }
    else {
        Write-Fail 'openspec validate --all --strict'
        $output | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
    }
}

# 3. Backend tests (Maven Wrapper)
$backendDir = Join-Path $root 'backend'
if (Test-Path -LiteralPath $backendDir) {
    $wrapper = $null
    foreach ($candidate in @('mvnw.cmd', 'mvnw')) {
        $path = Join-Path $backendDir $candidate
        if (Test-Path -LiteralPath $path) {
            $wrapper = $path
            break
        }
    }
    if ($null -eq $wrapper) {
        Write-Fail 'backend: Maven Wrapper not found (mvnw.cmd / mvnw)'
    }
    else {
        $backendExitCode = 1
        Push-Location -LiteralPath $backendDir
        try {
            & $wrapper -q test
            $backendExitCode = $LASTEXITCODE
        }
        finally {
            Pop-Location
        }
        if ($backendExitCode -eq 0) {
            Write-Pass 'backend: mvnw test'
        }
        else {
            Write-Fail 'backend: mvnw test'
        }
    }
}
else {
    Write-Host '[SKIP] backend/ not found, skipping backend tests' -ForegroundColor Yellow
}

# 4. Frontend checks (pnpm)
$frontendDir = Join-Path $root 'frontend'
$frontendPkg = Join-Path $frontendDir 'package.json'
if (Test-Path -LiteralPath $frontendPkg) {
    $pnpm = Get-Command pnpm -ErrorAction SilentlyContinue
    if ($null -eq $pnpm) {
        Write-Fail 'frontend: pnpm not found'
    }
    else {
        foreach ($scriptName in @('test', 'build')) {
            $frontendExitCode = 1
            Push-Location -LiteralPath $frontendDir
            try {
                & pnpm run $scriptName
                $frontendExitCode = $LASTEXITCODE
            }
            finally {
                Pop-Location
            }
            if ($frontendExitCode -eq 0) {
                Write-Pass "frontend: pnpm $scriptName"
            }
            else {
                Write-Fail "frontend: pnpm $scriptName"
            }
        }
    }
}
else {
    Write-Host '[SKIP] frontend/package.json not found, skipping frontend checks' -ForegroundColor Yellow
}

# 5. Project check scripts
$packageJson = Join-Path $root 'package.json'
if (Test-Path -LiteralPath $packageJson) {
    $pkg = Get-Content -LiteralPath $packageJson -Raw -Encoding UTF8 | ConvertFrom-Json
    $scriptNames = @('lint', 'typecheck', 'test', 'build')
    $found = $false
    foreach ($name in $scriptNames) {
        if ($null -ne $pkg.scripts -and ($pkg.scripts.PSObject.Properties.Name -contains $name)) {
            $found = $true
            & npm run $name
            if ($LASTEXITCODE -eq 0) {
                Write-Pass "npm run $name"
            }
            else {
                Write-Fail "npm run $name"
            }
        }
    }
    if (-not $found) {
        Write-Host '[SKIP] package.json has no lint / typecheck / test / build scripts' -ForegroundColor Yellow
    }
}
else {
    Write-Host '[SKIP] package.json not found, skipping project check scripts' -ForegroundColor Yellow
}

if ($script:Failed -gt 0) {
    Write-Host "`nVerification failed: $($script:Failed) check(s) failed" -ForegroundColor Red
    exit 1
}

Write-Host "`nAll checks passed" -ForegroundColor Green
exit 0
