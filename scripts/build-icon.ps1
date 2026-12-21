param(
  [string]$Source="$PSScriptRoot/../assets/branding/app-icon-source.png",
  [string]$Icon="$PSScriptRoot/../src/ui/assets/icons/app.ico",
  [string]$Preview="$PSScriptRoot/../src/ui/assets/icons/app-icon.png"
)
$ErrorActionPreference='Stop'
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.IO;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Collections.Generic;
public static class TuheIconBuilder {
    static Bitmap Resize(Image source, int size) {
        var result=new Bitmap(size,size,PixelFormat.Format32bppArgb);
        using(var g=Graphics.FromImage(result))
        using(var attributes=new ImageAttributes()){
            g.CompositingMode=CompositingMode.SourceCopy;
            g.CompositingQuality=CompositingQuality.HighQuality;
            g.InterpolationMode=InterpolationMode.HighQualityBicubic;
            g.PixelOffsetMode=PixelOffsetMode.HighQuality;
            attributes.SetWrapMode(WrapMode.TileFlipXY);
            g.DrawImage(source,new Rectangle(0,0,size,size),0,0,source.Width,source.Height,GraphicsUnit.Pixel,attributes);
        }
        return result;
    }
    public static void Build(string input,string icon,string preview){
        int[] sizes={16,20,24,32,40,48,64,96,128,256};
        var frames=new List<byte[]>();
        using(var source=Image.FromFile(input)){
            if(source.Width!=source.Height)throw new InvalidDataException("Square source required");
            foreach(int size in sizes)
            using(var image=Resize(source,size))
            using(var stream=new MemoryStream()){
                image.Save(stream,ImageFormat.Png);
                frames.Add(stream.ToArray());
                if(size==256)image.Save(preview,ImageFormat.Png);
            }
        }
        using(var writer=new BinaryWriter(File.Create(icon))){
            writer.Write((ushort)0);writer.Write((ushort)1);writer.Write((ushort)sizes.Length);
            int offset=6+16*sizes.Length;
            for(int i=0;i<sizes.Length;i++){
                writer.Write((byte)(sizes[i]==256?0:sizes[i]));
                writer.Write((byte)(sizes[i]==256?0:sizes[i]));
                writer.Write((byte)0);writer.Write((byte)0);
                writer.Write((ushort)1);writer.Write((ushort)32);
                writer.Write(frames[i].Length);writer.Write(offset);
                offset+=frames[i].Length;
            }
            foreach(var frame in frames)writer.Write(frame);
        }
    }
}
'@
[TuheIconBuilder]::Build([IO.Path]::GetFullPath($Source),[IO.Path]::GetFullPath($Icon),[IO.Path]::GetFullPath($Preview))
Write-Output 'Built transparent PNG and 10-size Windows ICO.'
