<#
PowerShell helper: initialize local git repo, create GitHub repo (if `gh` available), push to remote, and set recommended secrets.
Usage: ./scripts/git-init-and-push.ps1 -RepoName AuditFlow -Visibility public
#>
param(
  [string]$RepoName = "AuditFlow",
  [ValidateSet('public','private')][string]$Visibility = 'public'
)

Push-Location $PSScriptRoot\..\

if (-not (Test-Path .git)) {
  git init
  git checkout -b main
  git config --local user.email "you@example.com"
  git config --local user.name "AuditFlow Dev"
  git add .
  git commit -m "chore: scaffold AuditFlow hackathon MVP"
  Write-Host "Initialized local git repository and created initial commit." -ForegroundColor Green
} else {
  git add .
  git commit -m "chore: update scaffold" -ErrorAction SilentlyContinue
  Write-Host "Updated existing repository." -ForegroundColor Yellow
}

if (Get-Command gh -ErrorAction SilentlyContinue) {
  try {
    gh repo create $RepoName --$Visibility --source=. --remote=origin --push
    Write-Host "Created remote repo on GitHub and pushed code." -ForegroundColor Green
    Write-Host "Next: set secrets (GH CLI will prompt)" -ForegroundColor Cyan
    gh secret set FOUNDRY_API_KEY --body "<paste-your-foundry-api-key>"
    gh secret set AZURE_CLIENT_ID --body "<client-id>"
    gh secret set AZURE_CLIENT_SECRET --body "<client-secret>"
    gh secret set AZURE_TENANT_ID --body "<tenant-id>"
    gh secret set AZURE_FORM_RECOGNIZER_API_KEY --body "<form-recognizer-key>"
    gh secret set AZURE_FORM_RECOGNIZER_ENDPOINT --body "<endpoint>"
    Write-Host "Recommended secrets set (replace placeholders as needed)." -ForegroundColor Green
  } catch {
    Write-Host "GH CLI flow failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "You can push manually: git remote add origin <url>; git push -u origin main" -ForegroundColor Yellow
  }
} else {
  Write-Host "GH CLI not found — to create a GitHub repo automatically install GitHub CLI." -ForegroundColor Yellow
  Write-Host "Manual push instructions: git remote add origin <url>; git push -u origin main" -ForegroundColor Cyan
}

Pop-Location
