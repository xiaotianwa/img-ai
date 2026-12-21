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
 static readonly string[] slots={"openai","custom","scai","gemini","ark"};
 static string KeyPath(string slot){if(!slots.Contains(slot))throw new Exception("未知接口");return Path.Combine(home,slot+".bin");}
 static string Secret(string path,string uri,string key){
  var salt=Encoding.UTF8.GetBytes(uri);
  if(key!="")File.WriteAllBytes(path,ProtectedData.Protect(Encoding.UTF8.GetBytes(key),salt,DataProtectionScope.CurrentUser));
  if(!File.Exists(path))throw new Exception("请先填写 API Key");
  try{return Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(path),salt,DataProtectionScope.CurrentUser));}
  catch{throw new Exception("地址已变更，请重新输入该服务的密钥");}
 }
}
