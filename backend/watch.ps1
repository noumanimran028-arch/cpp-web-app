$compiler = "C:\msys64-ucrt\ucrt64\bin\g++.exe"
$source   = "server.cpp"
$output   = "server.exe"

$watcher = New-Object System.IO.FileSystemWatcher
$watcher.Path = (Get-Location).Path
$watcher.Filter = $source
$watcher.NotifyFilter = [IO.NotifyFilters]::LastWrite
$watcher.EnableRaisingEvents = $true

$script:process = $null

function Start-Server {
    # Purana server band karo
    if ($script:process -and !$script:process.HasExited) {
        $script:process.Kill()
        $script:process.WaitForExit()
    }

    Write-Host "Compiling $source..." -ForegroundColor Yellow
    & $compiler $source -std=c++17 -pthread -o $output -lws2_32

    if ($LASTEXITCODE -eq 0) {
        Write-Host "Compilation successful. Starting server..." -ForegroundColor Green
        $script:process = Start-Process ".\$output" -NoNewWindow -PassThru
    }
    else {
        Write-Host "Compilation failed!" -ForegroundColor Red
    }
}

Start-Server

while ($true) {
    $null = $watcher.WaitForChanged([IO.WatcherChangeTypes]::Changed)
    Start-Sleep -Milliseconds 300   # save ke baad double event se bachne ke liye
    Start-Server
}