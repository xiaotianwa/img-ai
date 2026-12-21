param(
 [string]$Executable="$PSScriptRoot/../artifacts/Release/app/Tuhe.exe",
 [string]$Icon="$PSScriptRoot/../src/ui/assets/icons/app.ico",
 [string]$Preview="$PSScriptRoot/../src/ui/assets/icons/app-icon.png"
)
$ErrorActionPreference='Stop'
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.IO;
using System.Linq;
using System.Drawing;
using System.Collections.Generic;
using System.Runtime.InteropServices;
public static class TuheIconTest {
    [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)]
    static extern IntPtr LoadLibraryEx(string file,IntPtr reserved,uint flags);
    [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)]
    static extern IntPtr FindResource(IntPtr module,IntPtr name,IntPtr type);
    [DllImport("kernel32.dll")] static extern IntPtr LoadResource(IntPtr module,IntPtr info);
    [DllImport("kernel32.dll")] static extern uint SizeofResource(IntPtr module,IntPtr info);
    [DllImport("kernel32.dll")] static extern IntPtr LockResource(IntPtr resource);
    [DllImport("kernel32.dll")] static extern bool FreeLibrary(IntPtr module);
    delegate bool EnumName(IntPtr module,IntPtr type,IntPtr name,IntPtr parameter);
    [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)]
    static extern bool EnumResourceNames(IntPtr module,IntPtr type,EnumName callback,IntPtr parameter);
    static byte[] Resource(IntPtr module,IntPtr name,int type){
        var info=FindResource(module,name,(IntPtr)type);
        if(info==IntPtr.Zero)throw new Exception("Missing embedded icon resource");
        var result=new byte[SizeofResource(module,info)];
        Marshal.Copy(LockResource(LoadResource(module,info)),result,0,result.Length);
        return result;
    }
    public static void Check(string exe,string icon,string preview){
        var source=File.ReadAllBytes(icon);
        if(BitConverter.ToUInt16(source,2)!=1||BitConverter.ToUInt16(source,4)!=10)throw new Exception("ICO frame count");
        int[] expected={16,20,24,32,40,48,64,96,128,256};
        var sizes=new List<int>();
        var frames=new List<byte[]>();
        for(int i=0;i<10;i++){
            int position=6+i*16,size=source[position]==0?256:source[position];
            int count=BitConverter.ToInt32(source,position+8),offset=BitConverter.ToInt32(source,position+12);
            var frame=source.Skip(offset).Take(count).ToArray();
            using(var stream=new MemoryStream(frame))
            using(var image=new Bitmap(stream)){
                if(image.Width!=size||image.Height!=size||image.GetPixel(0,0).A!=0||image.GetPixel(size/2,size/2).A<240)throw new Exception("Invalid icon dimensions or alpha");
            }
            sizes.Add(size);frames.Add(frame);
        }
        if(!sizes.SequenceEqual(expected))throw new Exception("ICO size coverage");
        var module=LoadLibraryEx(Path.GetFullPath(exe),IntPtr.Zero,0x22);
        if(module==IntPtr.Zero)throw new Exception("Unable to load executable resources");
        int groups=0,checkedFrames=0;
        try{
            EnumName callback=(m,t,n,p)=>{
                groups++;
                var group=Resource(m,n,14);
                if(BitConverter.ToUInt16(group,4)!=10)throw new Exception("Embedded frame count");
                for(int i=0;i<10;i++){
                    int entry=6+i*14;
                    int id=BitConverter.ToUInt16(group,entry+12);
                    if(!Resource(m,(IntPtr)id,3).SequenceEqual(frames[i]))throw new Exception("Executable icon differs from source");
                    checkedFrames++;
                }
                return true;
            };
            if(!EnumResourceNames(module,(IntPtr)14,callback,IntPtr.Zero))throw new Exception("No executable icon group");
            GC.KeepAlive(callback);
        }finally{FreeLibrary(module);}
        if(groups!=1||checkedFrames!=10)throw new Exception("Unexpected icon group");
        using(var image=new Bitmap(preview)){
            if(image.Width!=256||image.Height!=256||image.GetPixel(0,0).A!=0)throw new Exception("PNG preview invalid");
        }
        Console.WriteLine("PASS Windows executable embeds all 10 new icon sizes. PNG transparency verified.");
    }
}
'@
[TuheIconTest]::Check($Executable,$Icon,$Preview)
