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
 static readonly HttpClient probeClient=new HttpClient(new HttpClientHandler{AllowAutoRedirect=false,UseCookies=false}){
  Timeout=TimeSpan.FromSeconds(12),MaxResponseContentBufferSize=4*1024*1024
 };
 internal static async Task<object> TestConnection(Map d){
  string slot=S(d,"slot"),baseUrl=Endpoint(d),model=S(d,"model").Trim(),path=KeyPath(slot);
  // Only decrypt the saved credential for its original address. A draft never writes to disk.
  string key=S(d,"key").Trim();
  if(key=="")key=Secret(path,baseUrl,"");
  if(key.Any(c=>c<33||c>126))throw new Exception("密钥格式异常，请检查是否有空格或多余字符。");
  string url=ServiceRoot(slot,baseUrl);
  bool google=slot=="gemini";
  var clock=System.Diagnostics.Stopwatch.StartNew();
  using(var req=new HttpRequestMessage(HttpMethod.Get,url+"/models"+(google?"?pageSize=1000":""))){
   if(google)req.Headers.Add("x-goog-api-key",key);
   else req.Headers.Authorization=new AuthenticationHeaderValue("Bearer",key);
   req.Headers.CacheControl=new CacheControlHeaderValue{NoCache=true};
   req.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
   try{
    using(var response=await probeClient.SendAsync(req)){
     int code=(int)response.StatusCode;
     long ms=clock.ElapsedMilliseconds;
     if(!response.IsSuccessStatusCode){
      string note;
      switch(code){
       case 400: note="请求被拒绝，请核对服务商、地址和密钥。";break;
       case 401: note="身份验证失败，请检查密钥是否正确或已过期。";break;
       case 403: note="无权查询模型，请检查密钥权限或服务商的访问限制。";break;
       case 404: case 405: case 501:
        return new{level="warn",code,ms,note="服务有响应，但无法查询模型。请核对基础地址，部分服务只提供生图接口。"};
       case 429: note="请求受限，请稍后重试或检查可用额度。";break;
       default: note=code>=500?"服务端暂时异常，请稍后重试。":code>=300&&code<400?"地址发生重定向。为保护密钥，未跟随跳转，请填写最终地址。":"模型查询失败，请核对服务商与接口地址。";break;
      }
      return new{level="bad",code,ms,note};
     }
     // Never send arbitrary server content or an echoed key to the settings view.
     Map body=null;
     try{body=json.Deserialize<Map>(await response.Content.ReadAsStringAsync());}
     catch(ArgumentException){}catch(InvalidOperationException){}
     if(body!=null&&body.ContainsKey("error")&&body["error"]!=null)
      return new{level="bad",code,ms,note="服务返回了错误，请检查密钥和访问权限。"};
     object value;
     var list=body!=null&&body.TryGetValue(google?"models":"data",out value)?value as System.Collections.IList:null;
     if(list==null)return new{level="warn",code,ms,note="服务有响应，但未返回模型列表。请检查是否填入了网页地址。"};
     var ids=list.OfType<Map>().Select(m=>S(m,google?"name":"id")).Where(s=>s!="").ToArray();
     if(S(d,"catalog")=="yes"){
      var all=ids.Select(s=>google&&s.StartsWith("models/")?s.Substring(7):s)
       .Where(s=>s.Length>0&&s.Length<=160&&!s.Any(char.IsControl)&&!s.Contains(key)&&!s.StartsWith("sk-",StringComparison.OrdinalIgnoreCase)).Distinct().OrderBy(s=>s).ToArray();
      var marked=list.OfType<Map>().Where(m=>S(m,"domain")=="ImageGeneration").Select(m=>S(m,"id")).Intersect(all).ToArray();
      return new{level="ok",code,ms,all,marked};
     }
     if(slot=="ark"){
      var models=list.OfType<Map>().ToArray();
      var available=models.Where(m=>S(m,"domain")=="ImageGeneration"||S(m,"id").StartsWith("doubao-seedream-")).Select(m=>S(m,"id")).Where(s=>System.Text.RegularExpressions.Regex.IsMatch(s,@"^[a-zA-Z0-9_.-]{1,110}$")&&s!=key).Distinct().ToArray();
      var match=models.FirstOrDefault(m=>S(m,"id")==model);
      string note="方舟连接成功，模型列表查询通过。",level="ok";
      if(model.StartsWith("ep-",StringComparison.OrdinalIgnoreCase))note+="专用接入点不在基础模型列表中，生图权限需试生成确认。";
      else if(model.IndexOf("seedance",StringComparison.OrdinalIgnoreCase)>=0||S(match??new Map(),"domain")=="VideoGeneration"){level="warn";note+="所填为视频模型，请改选 Seedream 图片模型。";}
      else if(model=="")note+="请选择图片模型或填写接入点 ID。";
      else if(match==null){level="warn";note+="未找到所填模型，请核对版本或选择下方模型。";}
      else if(S(match,"domain")!=""&&S(match,"domain")!="ImageGeneration"){level="warn";note+="该模型未标为图片生成模型。";}
      else note+="已找到所填模型，生图权限需试生成确认。";
      return new{level,code,ms,note,available};
     }
     if(ids.Length==0)return new{level="warn",code,ms,note="已连接，未读到可用模型。请检查账号的模型权限。"};
     if(slot=="custom"||slot=="scai"){
      var available=ids.Where(s=>s.Length<=160&&!s.Any(char.IsControl)&&!s.Contains(key)&&!s.StartsWith("sk-",StringComparison.OrdinalIgnoreCase)).Distinct()
       .OrderByDescending(s=>s.IndexOf("image",StringComparison.OrdinalIgnoreCase)>=0).ThenBy(s=>s).ToArray();
      bool missing=model!=""&&!ids.Contains(model);
      string note=missing?"已连接，列表中未找到所填模型。":model==""?"连接成功，请从列表选择生图模型。":"已找到所填模型，文生图和参考图能力需分别试生成确认。";
      return new{level=missing?"warn":"ok",code,ms,note,available};
     }
     if(model=="")return new{level="ok",code,ms,note="连接成功，已读取模型列表。填写模型名后可再测试。"};
     if(!ids.Any(id=>id==(google?"models/"+model:model)))
      return new{level="warn",code,ms,note="已连接，返回的列表中未找到该模型。请核对名称，专用接入点可能不在列表中。"};
     return new{level="ok",code,ms,note="连接成功，已找到所填模型。"};
    }
   }catch(TaskCanceledException){throw new Exception("连接超时（12 秒），请检查网络、代理或接口地址。");}
    catch(HttpRequestException){throw new Exception("无法完成连接，请检查域名、网络、代理和 HTTPS 证书。");}
    catch(Exception){throw new Exception("测试未完成，请检查连接设置或服务返回格式。");}
  }
 }
}
