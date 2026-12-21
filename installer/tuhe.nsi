Unicode true
!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "x64.nsh"
!include "WinVer.nsh"
Name "图合 ${APP_VERSION}"
OutFile "${OUTPUT_FILE}"
InstallDir "$LOCALAPPDATA\Programs\TuheStudio"
InstallDirRegKey HKCU "Software\TuheStudio" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 32
ManifestDPIAware true
VIProductVersion "${APP_VERSION}.0"
VIAddVersionKey /LANG=2052 "ProductName" "图合 · AI 创作工作台"
VIAddVersionKey /LANG=2052 "CompanyName" "xiaotianwa"
VIAddVersionKey /LANG=2052 "FileDescription" "图合 Windows x64 安装程序"
VIAddVersionKey /LANG=2052 "FileVersion" "${APP_VERSION}"
VIAddVersionKey /LANG=2052 "ProductVersion" "${APP_VERSION}"
VIAddVersionKey /LANG=2052 "LegalCopyright" "Copyright 2026 xiaotianwa"
!define MUI_ICON "..\src\ui\assets\icons\app.ico"
!define MUI_UNICON "..\src\ui\assets\icons\app.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "欢迎安装图合 ${APP_VERSION}"
!define MUI_WELCOMEPAGE_TEXT "AI 图片创作、参考图融合与模板批量合成。$\r$\n$\r$\n本安装包为通用版，模板库初始为空。生图功能使用你自己配置的 API，可能产生服务商费用。$\r$\n$\r$\n程序安装到当前用户目录，无需管理员权限。请先关闭已运行的图合。"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "..\LICENSE"
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Tuhe.exe"
!define MUI_FINISHPAGE_RUN_NOTCHECKED
!define MUI_FINISHPAGE_RUN_TEXT "打开图合并查看新手引导"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH
!insertmacro MUI_LANGUAGE "SimpChinese"
Var RuntimeInstalled
Var RuntimeExit

Function .onInit
 ${IfNot} ${RunningX64}
  MessageBox MB_ICONSTOP "此安装包仅支持 Windows x64。"
  Abort
 ${EndIf}
 ${IfNot} ${AtLeastWin10}
  MessageBox MB_ICONSTOP "图合 ${APP_VERSION} 需要 Windows 10 或更高版本。"
  Abort
 ${EndIf}
 SetRegView 64
 StrCpy $0 0
 ReadRegDWORD $0 HKLM "SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full" "Release"
 ${If} $0 < 528040
  MessageBox MB_ICONSTOP "请先安装 .NET Framework 4.8 或更高版本，再运行本安装程序。"
  Abort
 ${EndIf}
 StrCpy $RuntimeInstalled "0"
 SetRegView 32
 ReadRegStr $0 HKLM "SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
 ${If} $0 != ""
 ${AndIf} $0 != "0.0.0.0"
  StrCpy $RuntimeInstalled "1"
 ${EndIf}
 ReadRegStr $0 HKCU "SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
 ${If} $0 != ""
 ${AndIf} $0 != "0.0.0.0"
  StrCpy $RuntimeInstalled "1"
 ${EndIf}
 SetRegView 64
FunctionEnd

Section "图合主程序（必需）" MainSection
 SectionIn RO
 SetShellVarContext current
 SetOutPath "$INSTDIR"
 File /r "${APP_DIR}\*"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateDirectory "$SMPROGRAMS\图合"
 CreateShortcut "$SMPROGRAMS\图合\图合.lnk" "$INSTDIR\Tuhe.exe" "" "$INSTDIR\Tuhe.exe" 0
 CreateShortcut "$SMPROGRAMS\图合\卸载图合.lnk" "$INSTDIR\Uninstall.exe"
 WriteRegStr HKCU "Software\TuheStudio" "InstallDir" "$INSTDIR"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio" "DisplayName" "图合"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio" "DisplayVersion" "${APP_VERSION}"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio" "Publisher" "xiaotianwa"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio" "DisplayIcon" "$INSTDIR\Tuhe.exe"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio" "InstallLocation" "$INSTDIR"
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio" "UninstallString" '$\"$INSTDIR\Uninstall.exe$\"'
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio" "QuietUninstallString" '$\"$INSTDIR\Uninstall.exe$\" /S'
 WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio" "URLInfoAbout" "https://github.com/xiaotianwa/img-ai"
 WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio" "NoModify" 1
 WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio" "NoRepair" 1
SectionEnd

Section "WebView2 运行时（缺少时联网安装）" RuntimeSection
 ${If} $RuntimeInstalled == "1"
  DetailPrint "检测到 WebView2 运行时，跳过安装。"
 ${Else}
  InitPluginsDir
  SetOutPath "$PLUGINSDIR"
  File /oname=WebView2Setup.exe "${BOOTSTRAPPER}"
  DetailPrint "正在安装 Microsoft WebView2，需要联网下载。"
  ExecWait '"$PLUGINSDIR\WebView2Setup.exe" /silent /install' $RuntimeExit
  ${If} $RuntimeExit != 0
  ${AndIf} $RuntimeExit != 3010
   DetailPrint "WebView2 安装未完成，退出码 $RuntimeExit。请手动安装运行时。"
   IfSilent +2
   MessageBox MB_ICONEXCLAMATION "主程序已安装，但 WebView2 安装未完成。请联网后手动安装 Microsoft Edge WebView2 Runtime。"
  ${EndIf}
 ${EndIf}
SectionEnd

Section /o "创建桌面快捷方式" DesktopSection
 SetShellVarContext current
 CreateShortcut "$DESKTOP\图合.lnk" "$INSTDIR\Tuhe.exe" "" "$INSTDIR\Tuhe.exe" 0
SectionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
 !insertmacro MUI_DESCRIPTION_TEXT ${MainSection} "安装通用版应用、中文图库、图标和说明文档。保留已有用户设置与成品。"
 !insertmacro MUI_DESCRIPTION_TEXT ${RuntimeSection} "已安装时自动跳过。缺少时使用微软官方引导程序联网安装。"
 !insertmacro MUI_DESCRIPTION_TEXT ${DesktopSection} "为当前用户创建桌面快捷方式。"
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Section "Uninstall"
 SetShellVarContext current
 SetRegView 64
 # User profiles and exported artwork remain intact.
 Delete "$INSTDIR\Tuhe.exe"
 Delete "$INSTDIR\Microsoft.Web.WebView2.Core.dll"
 Delete "$INSTDIR\Microsoft.Web.WebView2.WinForms.dll"
 Delete "$INSTDIR\WebView2Loader.dll"
 Delete "$INSTDIR\README.md"
 Delete "$INSTDIR\LICENSE"
 Delete "$INSTDIR\THIRD_PARTY_NOTICES.md"
 Delete "$INSTDIR\WEBVIEW2-LICENSE.txt"
 Delete "$INSTDIR\WEBVIEW2-NOTICE.txt"
 RMDir /r "$INSTDIR\ui"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 Delete "$SMPROGRAMS\图合\图合.lnk"
 Delete "$SMPROGRAMS\图合\卸载图合.lnk"
 RMDir "$SMPROGRAMS\图合"
 Delete "$DESKTOP\图合.lnk"
 DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TuheStudio"
 DeleteRegKey HKCU "Software\TuheStudio"
SectionEnd
