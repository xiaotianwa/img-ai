param([switch]$SkipBuild)
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
Set-Location $root
foreach($file in @(Get-ChildItem "$root/src/ui/scripts/*.js")+@(Get-Item "$root/tests/check.js","$root/tests/mock.cjs")){
  & node --check $file.FullName
  if($LASTEXITCODE){throw "JavaScript syntax failure $($file.Name)"}
}
if(!$SkipBuild){& "$root/scripts/build.ps1" -Configuration Test}
$run="$root/artifacts/tests/"+(Get-Date -Format yyyyMMdd-HHmmss-fff)
New-Item -ItemType Directory -Path $run -Force | Out-Null
Copy-Item "$root/artifacts/Test/app/*" -Destination $run -Recurse
$server=Start-Process node -ArgumentList 'tests/mock.cjs' -WorkingDirectory $root -WindowStyle Hidden -PassThru -RedirectStandardOutput "$run/mock.log" -RedirectStandardError "$run/mock-errors.log"
try{
  Start-Sleep -Milliseconds 300
  if($server.HasExited){throw 'Mock HTTP server failed to start'}
  $app=Start-Process -FilePath "$run/Tuhe.exe" -WindowStyle Hidden -PassThru
  try{
    if(!$app.WaitForExit(110000)){throw 'Desktop tests timed out'}
  }finally{if(!$app.HasExited){$app.Kill()}}
  $report=Get-Content -LiteralPath "$run/report.txt" -Encoding UTF8
  if($report[-1] -ne 'PASS'){$report;throw "Regression failed. See $run/report.txt"}
  $errors=Get-Content -LiteralPath "$run/mock-errors.log" -Raw -ErrorAction SilentlyContinue
  if($errors){throw "Mock server error. See $run/mock-errors.log"}
  Write-Output "PASS $(@($report | Where-Object {$_ -like 'OK *'}).Count) desktop assertions. $run"
  @{path=$run;assertions=@($report | Where-Object {$_ -like 'OK *'}).Count} | ConvertTo-Json | Set-Content "$root/artifacts/tests/latest.json" -Encoding UTF8
}finally{if(!$server.HasExited){$server.Kill()}}
