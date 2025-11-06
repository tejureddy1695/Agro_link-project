# PowerShell script to update MongoDB password in .env file
# Usage: .\update-mongodb-password.ps1 "your-actual-password"

param(
    [Parameter(Mandatory=$true)]
    [string]$Password
)

$envFile = Join-Path $PSScriptRoot ".env"

if (-not (Test-Path $envFile)) {
    Write-Host "Error: .env file not found at $envFile" -ForegroundColor Red
    exit 1
}

# Read the current .env file
$content = Get-Content $envFile -Raw

# Replace <db_password> with the actual password
# Escape special characters in the password for use in connection string
$escapedPassword = [Uri]::EscapeDataString($Password)

# Update the MONGODB_URI line
$newContent = $content -replace '<db_password>', $escapedPassword

# Write back to file
Set-Content -Path $envFile -Value $newContent -NoNewline

Write-Host "✅ MongoDB password updated successfully in .env file" -ForegroundColor Green
Write-Host "Note: Make sure your IP is whitelisted in MongoDB Atlas Network Access settings" -ForegroundColor Yellow

