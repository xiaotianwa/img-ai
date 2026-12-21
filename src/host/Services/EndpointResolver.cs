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
 static string Endpoint(Map d){
   Uri uri;
   if(!Uri.TryCreate(S(d,"base"),UriKind.Absolute,out uri)||uri.UserInfo!=""||uri.Query!=""||uri.Fragment!=""||(uri.Scheme!="https"&&!(uri.Scheme=="http"&&uri.IsLoopback)))throw new Exception("请使用 HTTPS 接口地址，本机服务可用 HTTP。");
   string url=uri.AbsoluteUri.TrimEnd('/');
   if(S(d,"slot")=="scai"){
    const string gateway="https://api.zmlmfling.com";
    if(url==gateway||url==gateway+"/v1"||url==gateway+"/v1/images/edits"||url==gateway+"/v1/images/generations"||url==gateway+"/v1/models")return gateway+"/v1";
    throw new Exception("SCAI 预设只允许其官方地址。其他服务请选择 OpenAI 兼容。");
   }
   if(S(d,"slot")=="ark"){
    foreach(string suffix in new[]{"/images/generations","/contents/generations/tasks","/models"}){
     if(url.EndsWith(suffix,StringComparison.Ordinal)){url=url.Substring(0,url.Length-suffix.Length);break;}
    }
    if(uri.Host=="ark.cn-beijing.volces.com"&&url==uri.GetLeftPart(UriPartial.Authority))url+="/api/v3";
   }
   return url;
 }
 // Keep the exact saved address for credential lookup. Only normalize the outgoing request.
 static string ServiceRoot(string slot,string url){
  if(slot=="openai"||slot=="custom"){
   foreach(string suffix in new[]{"/images/edits","/images/generations"}){
    if(url.EndsWith(suffix,StringComparison.Ordinal))return url.Substring(0,url.Length-suffix.Length);
   }
  }
  return url;
 }
}
