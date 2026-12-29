$src = $PSScriptRoot
$rt = Join-Path $env:TEMP "whisper_flow_runtime"
New-Item -ItemType Directory -Force -Path $rt | Out-Null

# Sync source files (excluding node_modules/dist) to local NTFS runtime
$items = @("package.json", "tsconfig.json", "vite.config.ts", "index.html", "electron", "src", "public", "scripts", "tests")
foreach ($item in $items) {
  $from = Join-Path $src $item
  $to = Join-Path $rt $item
  if (Test-Path $from) {
    if (Test-Path $to) { Remove-Item -Recurse -Force $to }
    Copy-Item -Path $from -Destination $to -Recurse -Force
  }
}

Set-Location $rt
if (-not (Test-Path "node_modules")) {
  npm install --no-audit --no-fund
}
npm run build
npm start
