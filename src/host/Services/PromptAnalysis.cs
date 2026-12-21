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
 static async Task<string> Describe(Map d){
  string slot=S(d,"slot"),url=Endpoint(d),model=S(d,"model").Trim(),data=S(d,"image"),text=S(d,"prompt");
  if(model==""||text==""||data=="")throw new Exception("请选择参考图和识图模型。");
  string key=Secret(KeyPath(slot),url,"");
  url=ServiceRoot(slot,url);
  bool google=slot=="gemini";
  using(var req=new HttpRequestMessage(HttpMethod.Post,google?url+"/models/"+Uri.EscapeDataString(model)+":generateContent":url+"/chat/completions")){
   object payload;
   if(google){
    req.Headers.Add("x-goog-api-key",key);
    var parts=new object[]{new{text},new{inlineData=new{mimeType="image/png",data}}};
    payload=new{contents=new[]{new{parts}}};
   }else{
    req.Headers.Authorization=new AuthenticationHeaderValue("Bearer",key);
    var content=new object[]{new{type="text",text},new{type="image_url",image_url=new{url="data:"+"image/png;base64,"+data}}};
    payload=new{model,messages=new[]{new{role="user",content}},stream=false};
   }
   req.Content=new StringContent(json.Serialize(payload),Encoding.UTF8,"application/json");
   using(var res=await client.SendAsync(req)){
    if(!res.IsSuccessStatusCode)throw new Exception("识图失败，HTTP "+(int)res.StatusCode+"。请核对模型的图片理解能力、接口地址和额度。");
    try{
     dynamic body=json.DeserializeObject(await res.Content.ReadAsStringAsync());
     string output="";
     if(google){
      foreach(Map part in body["candidates"][0]["content"]["parts"])if(S(part,"thought")!="True")output+=S(part,"text");
     }else output=body["choices"][0]["message"]["content"];
     if(!String.IsNullOrWhiteSpace(output))return output.Trim().Replace(key,"***");
    }catch{}
    throw new Exception("模型未返回提示词，请选择支持图片理解的模型。");
   }
  }
 }
}
