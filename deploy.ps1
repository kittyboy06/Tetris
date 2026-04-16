# Deploy to Google Cloud Run
#
# Prerequisites:
#   - Google Cloud SDK (gcloud) installed and authenticated
#   - A GCP project with billing enabled
#   - Cloud Run API enabled:  gcloud services enable run.googleapis.com
#
# Usage:
#   .\deploy.ps1
#   .\deploy.ps1 -ProjectId "my-gcp-project" -Region "us-central1"

param(
    [string]$ProjectId = "",
    [string]$Region = "asia-south1",
    [string]$ServiceName = "tetris"
)

# If no project ID supplied, try to get the active one
if (-not $ProjectId) {
    $ProjectId = gcloud config get-value project 2>$null
    if (-not $ProjectId) {
        Write-Error "No GCP project set. Run 'gcloud config set project YOUR_PROJECT_ID' or pass -ProjectId"
        exit 1
    }
}

Write-Host "`n🎮 Deploying Tetris to Cloud Run..." -ForegroundColor Cyan
Write-Host "   Project : $ProjectId" -ForegroundColor DarkGray
Write-Host "   Region  : $Region" -ForegroundColor DarkGray
Write-Host "   Service : $ServiceName`n" -ForegroundColor DarkGray

# Build and deploy in one step using Cloud Build
gcloud run deploy $ServiceName `
    --source . `
    --project $ProjectId `
    --region $Region `
    --platform managed `
    --allow-unauthenticated `
    --port 8080 `
    --memory 256Mi `
    --cpu 1 `
    --min-instances 0 `
    --max-instances 3 `
    --timeout 60

if ($LASTEXITCODE -eq 0) {
    $url = gcloud run services describe $ServiceName --project $ProjectId --region $Region --format "value(status.url)" 2>$null
    Write-Host "`n✅ Deployment successful!" -ForegroundColor Green
    Write-Host "🌐 Live at: $url`n" -ForegroundColor Yellow
} else {
    Write-Error "`n❌ Deployment failed. Check the logs above."
    exit 1
}
