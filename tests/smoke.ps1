param([string]$Executable="$PSScriptRoot/../artifacts/Release/app/Tuhe.exe")
$ErrorActionPreference='Stop'
Add-Type -TypeDefinition @'
using System;
using System.Text;
using System.Collections.Generic;
using System.Runtime.InteropServices;
public static class TuheWindowSmoke {
    delegate bool EnumWindow(IntPtr window,IntPtr parameter);
    [DllImport("user32.dll")] static extern bool EnumWindows(EnumWindow callback,IntPtr parameter);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr window,out uint pid);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr window,StringBuilder text,int length);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr window,StringBuilder text,int length);
    [DllImport("user32.dll",SetLastError=true)] static extern IntPtr SendMessageTimeout(IntPtr window,uint message,IntPtr w,IntPtr l,uint flags,uint timeout,out IntPtr result);
    [DllImport("user32.dll")] static extern bool PostMessage(IntPtr window,uint message,IntPtr w,IntPtr l);
    public static IntPtr Find(int pid,string version){
        IntPtr found=IntPtr.Zero;
        bool dialog=false;
        EnumWindow callback=(window,parameter)=>{
            uint owner;GetWindowThreadProcessId(window,out owner);
            if(owner!=(uint)pid)return true;
            var title=new StringBuilder(512);GetWindowText(window,title,title.Capacity);
            var name=new StringBuilder(256);GetClassName(window,name,name.Capacity);
            if(name.ToString()=="#32770")dialog=true;
            if(title.ToString().Contains(version)&&name.ToString().StartsWith("WindowsForms")){
                IntPtr result;
                if(SendMessageTimeout(window,0,IntPtr.Zero,IntPtr.Zero,2,3000,out result)==IntPtr.Zero)throw new Exception("Window is unresponsive");
                found=window;
                Console.WriteLine("Responsive production window "+title);
            }
            return true;
        };
        EnumWindows(callback,IntPtr.Zero);GC.KeepAlive(callback);
        if(dialog)throw new Exception("Production app displayed an error dialog");
        return found;
    }
    public static void Close(IntPtr window){
        if(!PostMessage(window,0x10,IntPtr.Zero,IntPtr.Zero))throw new Exception("Unable to close test window");
    }
}
'@
$app=Start-Process -FilePath ([IO.Path]::GetFullPath($Executable)) -WindowStyle Hidden -PassThru
try {
  Start-Sleep -Seconds 7
  $app.Refresh()
  if($app.HasExited){throw 'Production application exited early'}
  $window=[TuheWindowSmoke]::Find($app.Id,(Get-Item -LiteralPath $Executable).VersionInfo.ProductVersion)
  if($window -eq [IntPtr]::Zero){throw 'Production main window not found'}
  $children=@(Get-CimInstance Win32_Process -Filter "ParentProcessId=$($app.Id)" | Where-Object {$_.Name -eq 'msedgewebview2.exe'})
  if(!$children){throw 'WebView2 runtime did not start'}
  [TuheWindowSmoke]::Close($window)
  if(!$app.WaitForExit(10000)){throw 'Production application did not close'}
  Write-Output "PASS production startup, responsive window, WebView2 runtime and clean exit. $Executable"
} finally {
  if(!$app.HasExited){$app.Kill()}
}
