Write-Host "🚀 Starting AgroLink Development Environment" -ForegroundColor Green

# Function to check if a port is in use
function Test-PortInUse {
    param($port)
    $inUse = $false
    $listener = $null
    try {
        $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $port)
        $listener.Start()
    }
    catch {
        $inUse = $true
    }
    finally {
        if ($listener) {
            $listener.Stop()
        }
    }
    return $inUse
}

# Check if required ports are available
$port5000 = Test-PortInUse 5000
$port3000 = Test-PortInUse 3000

if ($port5000) {
    Write-Host "❌ Port 5000 is in use. Please free up the port and try again." -ForegroundColor Red
    exit 1
}
if ($port3000) {
    Write-Host "❌ Port 3000 is in use. Please free up the port and try again." -ForegroundColor Red
    exit 1
}

Write-Host "✅ Ports 3000 and 5000 are available" -ForegroundColor Green

# Start Server
Write-Host "`n📦 Installing server dependencies..." -ForegroundColor Yellow
Set-Location server
npm install

Write-Host "`n🔄 Starting server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm start"

# Start Client
Write-Host "`n📦 Installing client dependencies..." -ForegroundColor Yellow
Set-Location ../client
npm install

Write-Host "`n🔄 Starting client..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"

Write-Host "`n✨ Development environment is starting up!" -ForegroundColor Green
Write-Host "📝 Server will be available at: http://localhost:5000" -ForegroundColor Cyan
Write-Host "🌐 Client will be available at: http://localhost:3000" -ForegroundColor Cyan
Write-Host "`n💡 Tip: Check both terminal windows for any error messages" -ForegroundColor Yellow