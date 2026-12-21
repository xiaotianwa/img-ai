param()
$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot -Parent
Set-Location $root
$version=(Get-Content VERSION -Raw).Trim()
$notes="docs/releases/v$version.md"
if(!(Test-Path -LiteralPath $notes)){throw 'Release notes are missing'}
if(!$env:GH_TOKEN){throw 'GH_TOKEN must be provided by the release job'}
$files=@(Get-ChildItem -LiteralPath "$root/release" -File | ForEach-Object {$_.FullName})
if($files.Count -ne 3){throw 'Expected installer, portable ZIP and SHA256SUMS.txt'}
# Keep localized command arguments in this UTF-8 BOM file for Windows PowerShell 5.1.
& gh release create "v$version" @files --verify-tag --title "图合 $version" --notes-file $notes --latest
if($LASTEXITCODE){throw 'GitHub release creation failed'}
