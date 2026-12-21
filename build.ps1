param([ValidateSet('Release','Test')][string]$Configuration='Release')
$ErrorActionPreference='Stop'
& "$PSScriptRoot/scripts/build.ps1" -Configuration $Configuration
