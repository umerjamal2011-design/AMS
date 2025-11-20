param(
    [Parameter(Mandatory = $true)]
    [string]$EnvPath
)

if (-not (Test-Path -Path $EnvPath)) {
    Write-Error "Environment file not found at $EnvPath"
    exit 1
}

$content = Get-Content -Raw $EnvPath -ErrorAction SilentlyContinue
if (-not $content) {
    $content = ''
}

function Add-Line {
    param(
        [string]$Key,
        [string]$Value
    )

    if ($script:content -notmatch "(?m)^$Key=") {
        if ($script:content.Length -gt 0 -and -not $script:content.EndsWith("`r`n")) {
            $script:content += "`r`n"
        }
        $script:content += "$Key=$Value`r`n"
    }
}

function Ensure-Secret {
    param([string]$Key)

    $needsReplace = $false
    if ($script:content -match "(?m)^$Key=(.+)$") {
        $current = $Matches[1].Trim().Trim('"')
        if ($current.Length -lt 30 -or $current -match 'replace-with') {
            $needsReplace = $true
        }
    } else {
        $needsReplace = $true
    }

    if ($needsReplace) {
        $chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
        $secret = -join (1..48 | ForEach-Object { $chars[(Get-Random -Maximum $chars.Length)] })
        if ($script:content -match "(?m)^$Key=.*$") {
            $script:content = [regex]::Replace($script:content, "(?m)^$Key=.*$", "$Key=$secret")
        } else {
            if ($script:content.Length -gt 0 -and -not $script:content.EndsWith("`r`n")) {
                $script:content += "`r`n"
            }
            $script:content += "$Key=$secret`r`n"
        }
    }
}

$defaults = [ordered]@{
    NODE_ENV         = 'development'
    DATABASE_URL     = 'file:./prisma/dev.db'
    PORT             = '4000'
    ACCESS_TOKEN_TTL = '15m'
    REFRESH_TOKEN_TTL = '30d'
    CLIENT_URL       = 'http://localhost:5173'
}

foreach ($pair in $defaults.GetEnumerator()) {
    Add-Line -Key $pair.Key -Value $pair.Value
}

Ensure-Secret -Key 'JWT_ACCESS_SECRET'
Ensure-Secret -Key 'JWT_REFRESH_SECRET'

Set-Content -Path $EnvPath -Value $content
