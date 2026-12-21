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

partial class Tuhe:Form {
 WebView2 view=new WebView2{Dock=DockStyle.Fill,AllowExternalDrop=false};
 static string root=AppDomain.CurrentDomain.BaseDirectory;
 static string home=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"TuheStudio");
 static string site="https://tuhe.local/index.html";
 static JavaScriptSerializer json=new JavaScriptSerializer{MaxJsonLength=256*1024*1024};
 static HttpClient client=new HttpClient(new HttpClientHandler{AllowAutoRedirect=false}){Timeout=TimeSpan.FromMinutes(6),MaxResponseContentBufferSize=80*1024*1024};
 string output;
 Tuhe(){
  Text="图合 "+Application.ProductVersion+"  ·  AI 创作工作台";Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
  StartPosition=FormStartPosition.CenterScreen;
  Size s=Screen.PrimaryScreen.WorkingArea.Size;
  MinimumSize=new Size(Math.Min(980,s.Width),Math.Min(660,s.Height));
  Size=new Size(Math.Min(1680,s.Width),Math.Min(1060,s.Height));
  Controls.Add(view);Shown+=async (o,e)=>{
    try{
#if TEST
    home=Path.Combine(root,"profile");Directory.CreateDirectory(home);File.WriteAllText(Path.Combine(home,"output.txt"),Path.Combine(root,"out"));Size=new Size(1360,900);
#endif
    Directory.CreateDirectory(home);
    string p=Path.Combine(home,"output.txt");
    output=File.Exists(p)?File.ReadAllText(p):Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyPictures),"图合成品");
    var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(home,"Web"));
    await view.EnsureCoreWebView2Async(env);
    var web=view.CoreWebView2;
    float dpi;using(var g=CreateGraphics())dpi=g.DpiX/96f;
    Action fitWindow=()=>{double factor=Math.Min(ClientSize.Width/1210.0,ClientSize.Height/763.0);view.ZoomFactor=Math.Min(1,Math.Max(0.9,factor)/dpi);};
    fitWindow();Resize+=(a,b)=>{if(WindowState!=FormWindowState.Minimized)fitWindow();};
    web.Settings.AreDevToolsEnabled=false;web.Settings.AreDefaultContextMenusEnabled=false;
    web.Settings.IsPasswordAutosaveEnabled=false;web.Settings.IsGeneralAutofillEnabled=false;
    web.Settings.IsZoomControlEnabled=false;web.Settings.AreBrowserAcceleratorKeysEnabled=false;
    web.SetVirtualHostNameToFolderMapping("tuhe.local",Path.Combine(root,"ui"),CoreWebView2HostResourceAccessKind.Deny);
    web.NavigationStarting+=(a,b)=>b.Cancel=b.Uri!=site;
    web.NewWindowRequested+=(a,b)=>b.Handled=true;
    web.WebMessageReceived+=Message;
#if TEST
    web.NavigationCompleted+=async(a,b)=>{await web.ExecuteScriptAsync(File.ReadAllText(Path.Combine(root,"ui/check.js")));};
#endif
    web.Navigate(site);
    }catch(Exception x){MessageBox.Show("请检查 Edge WebView2 运行时是否已安装，并完整解压程序。\n"+x.Message);Close();}
  };
 }
}
