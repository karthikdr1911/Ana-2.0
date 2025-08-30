Write-Host "Setting up Ana 2.0 development environment..."

# Install pnpm if not already installed
if (!(Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "Installing pnpm..."
    iwr https://get.pnpm.io/install.ps1 -useb | iex
}

# Navigate to web directory
Set-Location "$PSScriptRoot\apps\web"

# Install dependencies
Write-Host "Installing dependencies..."
pnpm install

# Check if .env.local exists, if not, copy from .env.example
if (!(Test-Path ".env.local")) {
    if (Test-Path "..\..\.env.example") {
        Copy-Item "..\..\.env.example" -Destination ".env.local"
        Write-Host "Created .env.local from example. Please update with your credentials."
    } else {
        Write-Host "Warning: .env.example not found. Please create a .env.local file with your credentials."
    }
}

# Start development server
Write-Host "Starting development server..."
pnpm dev
