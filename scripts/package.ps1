param([switch]$SkipBuild,[string]$NsisCompiler='')
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
Set-Location $root
if(!$SkipBuild){& "$root/scripts/build.ps1" -Configuration Release}
$version=(Get-Content "$root/VERSION" -Raw).Trim()
$app=[IO.Path]::GetFullPath("$root/artifacts/Release/app")
$release=[IO.Path]::GetFullPath("$root/artifacts/packages")
New-Item -ItemType Directory -Path $release -Force | Out-Null
if(!$NsisCompiler){
  $programFilesX86=[Environment]::GetFolderPath('ProgramFilesX86')
  foreach($candidate in @("$root/.cache/nsis/nsis-3.11/makensis.exe","$programFilesX86/NSIS/makensis.exe","$env:ProgramFiles/NSIS/makensis.exe")){
    if(Test-Path -LiteralPath $candidate){$NsisCompiler=$candidate;break}
  }
}
if(!$NsisCompiler){throw 'NSIS 3.11 makensis.exe is required. Pass -NsisCompiler or extract it under .cache/nsis/nsis-3.11.'}
$bootstrap=[IO.Path]::GetFullPath("$root/.cache/MicrosoftEdgeWebview2Setup.exe")
if(!(Test-Path -LiteralPath $bootstrap)){
  [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
  Invoke-WebRequest 'https://go.microsoft.com/fwlink/p/?LinkId=2124703' -OutFile $bootstrap -UseBasicParsing
}
$signature=Get-AuthenticodeSignature -LiteralPath $bootstrap
if($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notlike '*O=Microsoft Corporation*'){
  throw 'WebView2 bootstrapper signature validation failed'
}
$setup="$release/Tuhe-$version-Setup-x64.exe"
& $NsisCompiler '/V2' "/DAPP_VERSION=$version" "/DAPP_DIR=$app" "/DOUTPUT_FILE=$setup" "/DBOOTSTRAPPER=$bootstrap" "$root/installer/tuhe.nsi"
if($LASTEXITCODE){throw 'NSIS installer compilation failed'}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$portable="$release/Tuhe-$version-Windows-x64.zip"
if(Test-Path -LiteralPath $portable){Remove-Item -LiteralPath $portable}
[IO.Compression.ZipFile]::CreateFromDirectory($app,$portable,[IO.Compression.CompressionLevel]::Optimal,$false)
$hashes=@($setup,$portable) | ForEach-Object {
  $hash=Get-FileHash -LiteralPath $_ -Algorithm SHA256
  "$($hash.Hash.ToLowerInvariant())  $([IO.Path]::GetFileName($_))"
}
$hashes | Set-Content -LiteralPath "$release/SHA256SUMS.txt" -Encoding ASCII
Write-Output "Packaged Tuhe $version installer, portable ZIP and SHA256SUMS.txt -> $release"
