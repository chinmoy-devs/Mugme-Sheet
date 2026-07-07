param (
    [string]$commitMessage = "Updates"
)

Write-Host "Adding changes..." -ForegroundColor Cyan
git add .

Write-Host "Committing with message: '$commitMessage'" -ForegroundColor Cyan
git commit -m $commitMessage

Write-Host "Pushing to GitHub..." -ForegroundColor Cyan
$env:GIT_SSH_COMMAND="ssh -i ~/.ssh/id_ed25519"
git push origin master

Write-Host "✨ Push complete!" -ForegroundColor Green
