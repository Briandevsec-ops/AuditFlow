# Quick demo runner — runs backend + frontend (PowerShell)
pushd $PSScriptRoot\..\api
Start-Process -NoNewWindow -FilePath npm -ArgumentList 'run','dev'
popd
pushd $PSScriptRoot\..\frontend
Start-Process -NoNewWindow -FilePath npm -ArgumentList 'run','dev'
popd
Write-Host "Started api (http://localhost:4000) and frontend (http://localhost:5173)." -ForegroundColor Green
