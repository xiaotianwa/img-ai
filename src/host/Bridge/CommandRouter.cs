using System;
using System.Linq;
using System.IO;
using System.Text;
using System.Drawing;
using System.Windows.Forms;
using System.Web.Script.Serialization;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Threading.Tasks;
using System.IO.Compression;
using System.Xml.Linq;
using System.Net.Http;
using System.Net.Http.Headers;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;
using Map=System.Collections.Generic.Dictionary<string,object>;

partial class Tuhe {
 async void Message(object sender,CoreWebView2WebMessageReceivedEventArgs e){
  if(e.Source!=site)return;
  var m=json.Deserialize<Map>(e.WebMessageAsJson);string id=(string)m["id"];
  try{
   var result=await DispatchCommand((string)m["cmd"],(Map)m["data"]);
   if(!IsDisposed)view.CoreWebView2.PostWebMessageAsJson(json.Serialize(new{id,result}));
  }catch(Exception x){if(!IsDisposed)view.CoreWebView2.PostWebMessageAsJson(json.Serialize(new{id,error=x is TaskCanceledException?"请求超时，请先检查服务商记录，再决定是否重试。":x.Message}));}
 }
 static string S(Map d,string k){return d.ContainsKey(k)?Convert.ToString(d[k]):"";}
 async Task<object> DispatchCommand(string cmd,Map d){
  switch(cmd){
   case "init":
    return new{output,version=Application.ProductVersion,fonts=FontFamily.Families.Select(f=>f.Name).ToArray(),keys=slots.Where(x=>File.Exists(KeyPath(x))).ToArray()};
   case "folder":
    using(var f=new FolderBrowserDialog{Description="选择 PNG 成品文件夹",SelectedPath=output}){
     if(f.ShowDialog(this)==DialogResult.OK){output=f.SelectedPath;File.WriteAllText(Path.Combine(home,"output.txt"),output);}
    }return output;
   case "open":Directory.CreateDirectory(output);System.Diagnostics.Process.Start("explorer.exe","\""+output+"\"");return null;
   case "write":
    Directory.CreateDirectory(output);
    var bytes=Convert.FromBase64String(S(d,"png"));
    if(bytes.Length<8||bytes[0]!=137||bytes[1]!=80)throw new Exception("PNG 数据无效");
    var name=String.Concat(S(d,"name").Take(90).Select(c=>Path.GetInvalidFileNameChars().Contains(c)?'_':c)).Trim(' ','.');
    if(String.IsNullOrEmpty(name))name="成品";
    if(System.Text.RegularExpressions.Regex.IsMatch(name,@"^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)",System.Text.RegularExpressions.RegexOptions.IgnoreCase))name="_"+name;
    for(int i=1;i<100000;i++){
     string file=Path.Combine(output,name+(i==1?"":"_"+i)+".png");
     if(File.Exists(file))continue;
     using(var stream=File.Open(file,FileMode.CreateNew,FileAccess.Write))await stream.WriteAsync(bytes,0,bytes.Length);
     return file;
    }throw new Exception("同名文件过多");
   case "template":
    using(var f=new SaveFileDialog{FileName="图合模板.tuhe",Filter="图合模板|*.tuhe"}){
     if(f.ShowDialog(this)==DialogResult.OK){File.WriteAllText(f.FileName,S(d,"body"),new UTF8Encoding(false));return true;}
    }return false;
   case "xlsx":return Sheet(Convert.FromBase64String(S(d,"body")));
   case "forget":File.Delete(KeyPath(S(d,"slot")));return null;
   case "key":Secret(KeyPath(S(d,"slot")),Endpoint(d),S(d,"key"));return true;
   case "probe":return await TestConnection(d);
   case "describe":return await Describe(d);
   case "ai":return await Generate(d);
#if TEST
   case "sheetTest":
    using(var mem=new MemoryStream()){
     using(var zip=new ZipArchive(mem,ZipArchiveMode.Create,true)){
      foreach(var pair in d)using(var writer=new StreamWriter(zip.CreateEntry(pair.Key).Open()))writer.Write(pair.Value);
     }
     return Sheet(mem.ToArray());
    }
   case "testWindow":
    Size=new Size(Convert.ToInt32(d["width"]),Convert.ToInt32(d["height"]));return true;
   case "snap":
    using(var s=File.Create(Path.Combine(root,S(d,"n")+".png")))await view.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,s);
    return true;
   case "report":File.WriteAllText(Path.Combine(root,"report.txt"),S(d,"msg"));BeginInvoke(new Action(()=>Close()));return true;
#endif
  }throw new Exception("未知操作");
 }
}
