param()
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$version=(Get-Content "$root/VERSION" -Raw).Trim()
$app=[IO.Path]::GetFullPath("$root/artifacts/Release/app")
$release=[IO.Path]::GetFullPath("$root/artifacts/packages")
$expected=@("Tuhe-$version-Setup-x64.exe","Tuhe-$version-Windows-x64.zip",'SHA256SUMS.txt')
foreach($source in Get-ChildItem "$root/src" -Recurse -File){
  & git -C $root ls-files --error-unmatch -- $source.FullName *> $null
  if($LASTEXITCODE){throw "Source file is missing from Git $($source.FullName)"}
}
foreach($name in $expected){if(!(Test-Path -LiteralPath "$release/$name")){throw "Missing release asset $name"}}
foreach($entry in Get-Content "$release/SHA256SUMS.txt"){
  if($entry -notmatch '^([a-f0-9]{64})  ([^/\\]+)$'){throw 'Invalid SHA256SUMS format'}
  if((Get-FileHash -LiteralPath "$release/$($Matches[2])" -Algorithm SHA256).Hash.ToLowerInvariant() -ne $Matches[1]){throw 'Release hash mismatch'}
}
$metadata=(Get-Item "$app/Tuhe.exe").VersionInfo
if($metadata.ProductVersion -ne $version -or $metadata.FileVersion -ne "$version.0"){throw 'Application version mismatch'}
if((Get-Item "$release/Tuhe-$version-Setup-x64.exe").VersionInfo.ProductVersion -ne $version){throw 'Installer version mismatch'}
$forbidden=@('check.js','report.txt','output.txt','.env')
foreach($file in Get-ChildItem -LiteralPath $app -Recurse -File){
  if($file.Name -in $forbidden -or $file.Extension -in @('.bin','.tuhe','.log','.pfx','.key')){throw "Private or test data in application $($file.Name)"}
}
if((Get-ChildItem "$app/ui/assets/previews/*.jpg").Count -ne 192){throw 'Preview asset count mismatch'}
$scripts=Get-ChildItem "$app/ui/scripts/*.js"
if($scripts.Count -ne 7){throw 'Unexpected production script count'}
foreach($script in $scripts){
  $source=Get-Content -LiteralPath $script.FullName -Raw -Encoding UTF8
  if($source -match 'starter\.|kitState|preRendered|certificate-kit|C:\\Users\\Administrator|E:\\photos'){throw "Personal edition reference in $($script.Name)"}
}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[IO.Compression.ZipFile]::OpenRead("$release/Tuhe-$version-Windows-x64.zip")
try{
  $files=@($zip.Entries | Where-Object {$_.Name})
  if($files.Count -ne @(Get-ChildItem -LiteralPath $app -File -Recurse).Count){throw 'Portable ZIP file count mismatch'}
  foreach($entry in $files){
    $relative=$entry.FullName.Replace('\','/')
    if($relative -match '(^|/)(profile|Web|out|\.cache|check\.js|\.git)(/|$)'){throw 'Private or test path in portable ZIP'}
    $local=Join-Path $app $relative
    if(!(Test-Path -LiteralPath $local) -or (Get-Item -LiteralPath $local).Length -ne $entry.Length){throw "ZIP entry mismatch $relative"}
  }
}finally{$zip.Dispose()}
Write-Output "PASS release version $version, hashes, generic contents, preview assets and portable file manifest."
