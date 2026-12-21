param()
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
$version=(Get-Content "$root/VERSION" -Raw).Trim()
$setup=[IO.Path]::GetFullPath("$root/artifacts/packages/Tuhe-$version-Setup-x64.exe")
$testRoot=[IO.Path]::GetFullPath("$root/artifacts/installer-test")
$target=[IO.Path]::GetFullPath("$testRoot/application")
if(!$target.StartsWith([IO.Path]::GetFullPath("$root/artifacts/"),[StringComparison]::OrdinalIgnoreCase)){throw 'Unsafe installer test target'}
if(Test-Path -LiteralPath $target){throw 'Installer test target already exists. Preserve it for inspection or choose a fresh workspace.'}
New-Item -ItemType Directory -Force $testRoot | Out-Null
$registry=@('Software\TuheStudio','Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio')
$backups=@{}
for($i=0;$i -lt $registry.Count;$i++){
  $key=$registry[$i]
  if(Test-Path -LiteralPath "HKCU:\$key"){
    $file="$testRoot/registry-$i.reg"
    & reg.exe export "HKCU\$key" $file /y | Out-Null
    if($LASTEXITCODE){throw 'Registry backup failed'}
    $backups[$key]=$file
  }
}
$menu=Join-Path ([Environment]::GetFolderPath('StartMenu')) 'Programs\图合'
$desktop=Join-Path ([Environment]::GetFolderPath('Desktop')) '图合.lnk'
$links=@((Join-Path $menu '图合.lnk'),(Join-Path $menu '卸载图合.lnk'),$desktop)
$linkBackups=@{}
for($i=0;$i -lt $links.Count;$i++){
  if(Test-Path -LiteralPath $links[$i]){
    $file="$testRoot/shortcut-$i.lnk"
    Copy-Item -LiteralPath $links[$i] -Destination $file
    $linkBackups[$links[$i]]=$file
  }
}
$profile=Join-Path $env:LOCALAPPDATA 'TuheStudio'
New-Item -ItemType Directory -Force $profile | Out-Null
$sentinel=Join-Path $profile ('installer-test-'+[Guid]::NewGuid().ToString()+'.txt')
Set-Content -LiteralPath $sentinel -Value 'Preserve existing user data.' -Encoding ASCII
$export="$testRoot/user-output"
New-Item -ItemType Directory -Force $export | Out-Null
Copy-Item "$root/src/ui/assets/icons/app-icon.png" "$export/keep.png"
try{
  $process=Start-Process -FilePath $setup -ArgumentList @('/S',"/D=$target") -WindowStyle Hidden -PassThru
  if(!$process.WaitForExit(120000)){throw 'Installer timed out'}
  if($process.ExitCode -ne 0){throw "Installer exit code $($process.ExitCode)"}
  foreach($name in @('Tuhe.exe','Uninstall.exe','ui/index.html','ui/assets/icons/app.ico')){
    if(!(Test-Path -LiteralPath "$target/$name")){throw "Installed file missing $name"}
  }
  $entry=Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio'
  if($entry.DisplayVersion -ne $version -or $entry.InstallLocation -ne $target){throw 'Installed registry metadata mismatch'}
  if(!(Test-Path -LiteralPath $links[0])){throw 'Start menu shortcut missing'}
  & "$root/tests/smoke.ps1" -Executable "$target/Tuhe.exe"
  if(!$?){throw 'Installed application smoke test failed'}
  # Keep the uninstaller in its directory so NSIS waits for completion in silent mode.
  $process=Start-Process -FilePath "$target/Uninstall.exe" -ArgumentList @('/S',"_?=$target") -WindowStyle Hidden -PassThru
  if(!$process.WaitForExit(60000)){throw 'Uninstaller timed out'}
  if($process.ExitCode -ne 0){throw 'Uninstaller failed'}
  if(Test-Path -LiteralPath "$target/Tuhe.exe"){throw 'Uninstaller left application executable'}
  if(Test-Path -LiteralPath 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio'){throw 'Uninstall registry key remains'}
  if(!(Test-Path -LiteralPath $sentinel) -or !(Test-Path -LiteralPath "$export/keep.png")){throw 'Uninstaller removed user data'}
  Write-Output 'PASS silent install, registry, shortcuts, installed startup, silent uninstall and user-data preservation.'
}finally{
  foreach($key in $registry){
    if($backups.ContainsKey($key)){& reg.exe import $backups[$key] | Out-Null}
    elseif(Test-Path -LiteralPath "HKCU:\$key"){
      $value=Get-ItemProperty -LiteralPath "HKCU:\$key"
      if($value.InstallDir -eq $target -or $value.InstallLocation -eq $target){Remove-Item -LiteralPath "HKCU:\$key" -Recurse -Force}
    }
  }
  foreach($link in $links){
    if($linkBackups.ContainsKey($link)){
      New-Item -ItemType Directory -Path (Split-Path $link -Parent) -Force | Out-Null
      Copy-Item -LiteralPath $linkBackups[$link] -Destination $link -Force
    }elseif(Test-Path -LiteralPath $link){
      $shortcut=(New-Object -ComObject WScript.Shell).CreateShortcut($link)
      if($shortcut.TargetPath.StartsWith($target,[StringComparison]::OrdinalIgnoreCase)){Remove-Item -LiteralPath $link}
    }
  }
  if(Test-Path -LiteralPath $sentinel){Remove-Item -LiteralPath $sentinel}
}
