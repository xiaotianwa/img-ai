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
 static void AddFile(MultipartFormDataContent form,string data,string field,string file){
  var body=new ByteArrayContent(Convert.FromBase64String(data));body.Headers.ContentType=new MediaTypeHeaderValue("image/png");form.Add(body,field,file);
 }
 static async Task<string> Generate(Map d){
   string slot=S(d,"slot"),url=Endpoint(d),model=S(d,"model"),prompt=S(d,"prompt");
   string size=S(d,"size"),aspect=S(d,"aspect"),tier=S(d,"tier");
   string key=Secret(KeyPath(slot),url,"");
   url=ServiceRoot(slot,url);
   string[] images=((System.Collections.IEnumerable)d["images"]).Cast<string>().ToArray();
   var req=new HttpRequestMessage(HttpMethod.Post,url);
   if(slot=="gemini"){
    req.RequestUri=new Uri(url+"/models/"+Uri.EscapeDataString(model)+":generateContent");
    req.Headers.Add("x-goog-api-key",key);
    var parts=new List<object>{new{text=prompt}};
    foreach(var data in images)parts.Add(new{inlineData=new{mimeType="image/png",data}});
    var imageConfig=new Map{{"aspectRatio",aspect==""?"1:1":aspect}};
    if(tier!="")imageConfig.Add("imageSize",tier);
    req.Content=new StringContent(json.Serialize(new{contents=new[]{new{parts}},generationConfig=new{responseModalities=new[]{"TEXT","IMAGE"},imageConfig}}),Encoding.UTF8,"application/json");
   }else{
    req.Headers.Authorization=new AuthenticationHeaderValue("Bearer",key);
    if(slot=="ark"){
     if(model.IndexOf("seedance",StringComparison.OrdinalIgnoreCase)>=0)throw new Exception("Seedance 是视频模型，请改用 Seedream 生图模型。");
     req.RequestUri=new Uri(url+"/images/generations");
     var payload=new Map{{"model",model},{"prompt",prompt},{"size",size==""?"2K":size},{"response_format","url"},{"stream",false},{"watermark",true}};
     if(images.Length>0)payload.Add("image",images.Select(i=>"data:image/png;base64,"+i).ToArray());
     req.Content=new StringContent(json.Serialize(payload),Encoding.UTF8,"application/json");
    }else if(images.Length==0){
     req.RequestUri=new Uri(url+"/images/generations");
     req.Content=new StringContent(json.Serialize(new{model,prompt,size=size==""?"1024x1024":size,n=1}),Encoding.UTF8,"application/json");
    }else{
     req.RequestUri=new Uri(url+"/images/edits");
     var form=new MultipartFormDataContent();
     form.Add(new StringContent(model),"model");form.Add(new StringContent(prompt,Encoding.UTF8),"prompt");
     form.Add(new StringContent(size==""?"1024x1024":size),"size");
     if(S(d,"alpha")=="yes")form.Add(new StringContent("transparent"),"background");
     int i=0;foreach(var im in images)AddFile(form,im,images.Length==1?"image":"image[]","input"+(++i)+".png");
     if(S(d,"mask")!="")AddFile(form,S(d,"mask"),"mask","mask.png");
     req.Content=form;
    }
   }
   using(req)using(var res=await client.SendAsync(req)){
    var text=await res.Content.ReadAsStringAsync();
    if(!res.IsSuccessStatusCode){
     string error=images.Length==0?"检查地址、额度和模型的文生图权限":"检查地址、模型、额度和参考图支持情况";
     try{var err=json.Deserialize<Map>(text)["error"] as Map;if(err!=null)error=S(err,"message").Replace(key,"***");}catch{}
     throw new Exception("HTTP "+(int)res.StatusCode+" · "+String.Concat(error.Take(220)));
    }
    try{
     dynamic body=json.DeserializeObject(text);
     if(slot=="gemini"){
      foreach(Map part in body["candidates"][0]["content"]["parts"]){
       if(part.ContainsKey("inlineData"))return S((Map)part["inlineData"],"data");
      }
     }else{
      Map img=body["data"][0];
      if(S(img,"b64_json")!="")return S(img,"b64_json");
      Uri link;
      if(Uri.TryCreate(S(img,"url"),UriKind.Absolute,out link)&&link.Scheme=="https"&&!link.IsLoopback)
        return Convert.ToBase64String(await client.GetByteArrayAsync(link));
     }
    }catch{}
    throw new Exception("接口未返回可读图片，请确认模型支持"+(images.Length==0?"文生图":"参考图编辑")+"，查看服务商的生成记录。");
   }
 }
}
