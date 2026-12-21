param()
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$cache=[IO.Path]::GetFullPath("$root/.cache")
New-Item -ItemType Directory -Force $cache | Out-Null
$version='3.11'
$zip="$cache/nsis-$version.zip"
$destination="$cache/nsis"
$compiler="$destination/nsis-$version/makensis.exe"
if(!(Test-Path -LiteralPath $compiler)){
  [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
  if(!(Test-Path -LiteralPath $zip)){
    Invoke-WebRequest "https://downloads.sourceforge.net/project/nsis/NSIS%203/$version/nsis-$version.zip" -OutFile $zip -UseBasicParsing
  }
  $expected='c7d27f780ddb6cffb4730138cd1591e841f4b7edb155856901cdf5f214394fa1'
  if((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expected){throw 'NSIS archive checksum mismatch'}
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [IO.Compression.ZipFile]::ExtractToDirectory($zip,$destination)
}
Write-Output "Portable NSIS $version ready -> $compiler"
