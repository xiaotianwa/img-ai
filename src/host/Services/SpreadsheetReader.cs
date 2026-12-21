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
 static string[] Sheet(byte[] data){
  using(var zip=new ZipArchive(new MemoryStream(data))){
   XNamespace x="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
   Func<string,XDocument> read=path=>{
    var ent=zip.GetEntry(path);
    if(ent==null||ent.Length>32*1024*1024)throw new Exception("无法读取工作表，请另存为 UTF-8 CSV");
    using(var s=ent.Open())return XDocument.Load(s);
   };
   var strings=zip.GetEntry("xl/sharedStrings.xml")==null?new string[0]:read("xl/sharedStrings.xml").Descendants(x+"si").Select(t=>t.Value).ToArray();
   var first=read("xl/workbook.xml").Descendants(x+"sheet").First();
   string rid=first.Attributes().First(a=>a.Name.LocalName=="id").Value;
   string target=(string)read("xl/_rels/workbook.xml.rels").Root.Elements().First(z=>(string)z.Attribute("Id")==rid).Attribute("Target");
   var xml=read(target.StartsWith("/")?target.Substring(1):"xl/"+target);
   var result=new List<string>();
   foreach(var row in xml.Descendants(x+"row")){
    var c=row.Elements(x+"c").FirstOrDefault(t=>System.Text.RegularExpressions.Regex.IsMatch((string)t.Attribute("r")??"","^A[0-9]+$"));
    if(c==null)continue;
    string v=(string)c.Element(x+"v")??(string)c.Element(x+"is")??"";
    if((string)c.Attribute("t")=="s")v=strings[int.Parse(v)];
    int rowId;
    if(!int.TryParse((string)row.Attribute("r"),out rowId))rowId=result.Count+1;
    if(rowId>100000)throw new Exception("名单最多支持 10 万行");
    while(result.Count<rowId-1)result.Add("");
    result.Add(v);
   }return result.ToArray();
  }
 }
}
