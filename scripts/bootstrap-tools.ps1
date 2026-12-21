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
  $expected='c7d27f780ddb6cffb4730138cd1591e841f4b7edb155856901cdf5f214394fa1'
  $valid=(Test-Path -LiteralPath $zip) -and (Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash.ToLowerInvariant() -eq $expected
  $mirrors=@(
    "https://downloads.sourceforge.net/project/nsis/NSIS%203/$version/nsis-$version.zip",
    "https://master.dl.sourceforge.net/project/nsis/NSIS%203/$version/nsis-$version.zip?viasf=1",
    "https://netix.dl.sourceforge.net/project/nsis/NSIS%203/$version/nsis-$version.zip",
    "https://phoenixnap.dl.sourceforge.net/project/nsis/NSIS%203/$version/nsis-$version.zip",
    "https://pilotfiber.dl.sourceforge.net/project/nsis/NSIS%203/$version/nsis-$version.zip"
  )
  foreach($mirror in $mirrors){
    if($valid){break}
    try{
      if(Get-Command curl.exe -ErrorAction SilentlyContinue){
        & curl.exe --fail --location --silent --show-error --retry 2 --connect-timeout 20 --max-time 90 --output $zip $mirror
        if($LASTEXITCODE){throw 'Native downloader failed'}
      }else{
        Invoke-WebRequest $mirror -OutFile $zip -UseBasicParsing -TimeoutSec 90 -UserAgent 'Tuhe-Build/1.0'
      }
      $actual=(Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash.ToLowerInvariant()
      $valid=$actual -eq $expected
      if(!$valid){
        $bytes=[IO.File]::ReadAllBytes($zip)
        Write-Warning "Mirror returned $($bytes.Length) bytes with SHA256 $actual. Trying another official mirror."
        if($env:GITHUB_ACTIONS -eq 'true'){
          $preview=[Text.Encoding]::UTF8.GetString($bytes,0,[Math]::Min(200,$bytes.Length))
          Write-Output "Unexpected download response prefix $preview"
        }
      }
    }catch{Write-Warning "NSIS mirror unavailable. Trying another official mirror."}
  }
  if(!$valid){throw 'Unable to obtain the pinned NSIS archive from official mirrors'}
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [IO.Compression.ZipFile]::ExtractToDirectory($zip,$destination)
}
Write-Output "Portable NSIS $version ready -> $compiler"
