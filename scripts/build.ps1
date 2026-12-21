param([ValidateSet('Release','Test')][string]$Configuration='Release')
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
Set-Location $root
$version=(Get-Content -LiteralPath "$root/VERSION" -Raw).Trim()
if($version -notmatch '^\d+\.\d+\.\d+$'){throw 'VERSION must contain major.minor.patch'}
$framework="$env:windir/Microsoft.NET/Framework64/v4.0.30319"
$compiler="$framework/csc.exe"
if(!(Test-Path -LiteralPath $compiler)){throw '.NET Framework 4.8 x64 compiler is required.'}
$sdkVersion='1.0.2903.40'
$sdk="$root/.cache/webview2-$sdkVersion"
$package="$root/.cache/webview2.nupkg"
New-Item -ItemType Directory -Force "$root/.cache","$root/artifacts/$Configuration" | Out-Null
if(!(Test-Path -LiteralPath "$sdk/LICENSE.txt")){
  if(!(Test-Path -LiteralPath $package)){
    [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$sdkVersion/microsoft.web.webview2.$sdkVersion.nupkg" -OutFile $package -UseBasicParsing
  }
  $expected='EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74'
  if((Get-FileHash -LiteralPath $package -Algorithm SHA256).Hash -ne $expected){throw 'WebView2 SDK checksum mismatch'}
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  [IO.Compression.ZipFile]::ExtractToDirectory($package,$sdk)
}
$app="$root/artifacts/$Configuration/app"
if(Test-Path -LiteralPath $app){
  $resolved=[IO.Path]::GetFullPath($app)
  if(!$resolved.StartsWith([IO.Path]::GetFullPath("$root/artifacts/"),[StringComparison]::OrdinalIgnoreCase)){throw 'Unsafe build output path'}
  Remove-Item -LiteralPath $resolved -Recurse -Force
}
New-Item -ItemType Directory -Path "$app/ui" -Force | Out-Null
Copy-Item -Path "$root/src/ui/*" -Destination "$app/ui" -Recurse
Copy-Item -LiteralPath "$sdk/lib/net462/Microsoft.Web.WebView2.Core.dll","$sdk/lib/net462/Microsoft.Web.WebView2.WinForms.dll","$sdk/runtimes/win-x64/native/WebView2Loader.dll" -Destination $app
foreach($file in @('README.md','LICENSE','THIRD_PARTY_NOTICES.md')){
  if(Test-Path -LiteralPath "$root/$file"){Copy-Item -LiteralPath "$root/$file" -Destination $app}
}
Copy-Item -LiteralPath "$sdk/LICENSE.txt" -Destination "$app/WEBVIEW2-LICENSE.txt"
Copy-Item -LiteralPath "$sdk/NOTICE.txt" -Destination "$app/WEBVIEW2-NOTICE.txt"
if($Configuration -eq 'Test'){Copy-Item -LiteralPath "$root/tests/check.js" -Destination "$app/ui/check.js"}
$generated=[IO.Path]::GetFullPath("$root/artifacts/$Configuration/VersionInfo.cs")
@"
using System.Reflection;
[assembly: AssemblyVersion("$version.0")]
[assembly: AssemblyFileVersion("$version.0")]
[assembly: AssemblyInformationalVersion("$version")]
"@ | Set-Content -LiteralPath $generated -Encoding UTF8
$references=@('System.Web.Extensions.dll','System.Security.dll','System.IO.Compression.dll','System.Net.Http.dll','System.Xml.Linq.dll')
$flags=@('/nologo','/codepage:65001','/target:winexe','/platform:x64','/optimize+','/deterministic+',"/out:$app/Tuhe.exe","/r:$app/Microsoft.Web.WebView2.Core.dll","/r:$app/Microsoft.Web.WebView2.WinForms.dll","/win32icon:$root/src/ui/assets/icons/app.ico")
# The .NET Framework compiler predates the deterministic switch.
$flags=$flags | Where-Object {$_ -ne '/deterministic+'}
$flags+=@($references | ForEach-Object {"/r:$_"})
if($Configuration -eq 'Test'){$flags+='/define:TEST'}
$files=@(Get-ChildItem -LiteralPath "$root/src/host" -Filter *.cs -Recurse -File | Sort-Object FullName | ForEach-Object {$_.FullName})
& $compiler @flags @files $generated
if($LASTEXITCODE){throw 'C# compilation failed'}
Write-Output "Built Tuhe $version $Configuration -> $app"
