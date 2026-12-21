'use strict'
const $=id=>document.getElementById(id),uid=()=>crypto.randomUUID(),copy=o=>structuredClone(o),clamp=(n,l,h)=>Math.min(h,Math.max(n,l))
const pending=new Map()
window.chrome.webview.addEventListener('message',e=>{
 const {id,result,error}=e.data,cb=pending.get(id)
 if(cb){pending.delete(id);error?cb.reject(Error(error)):cb.resolve(result)}
})
function host(cmd,data={}){return new Promise((resolve,reject)=>{
 const id=uid();pending.set(id,{resolve,reject});window.chrome.webview.postMessage({id,cmd,data})
})}
let db,sys,state,T,config,records,templates,edit=false,active=0,zoom=0,running=false,stop=false
function initDB(){return new Promise((ok,no)=>{
 const req=indexedDB.open('tuhe',1);req.onupgradeneeded=()=>{for(const k of ['main','images','cache'])req.result.createObjectStore(k)}
 req.onsuccess=()=>{db=req.result;ok()};req.onerror=()=>no(req.error)
})}
function store(k,v,table='main'){return new Promise((ok,no)=>{
 const tx=db.transaction(table,v===undefined?'readonly':'readwrite'),os=tx.objectStore(table),r=v===undefined?os.get(k):v===null?os.delete(k):os.put(v,k)
 tx.oncomplete=()=>ok(r.result);tx.onabort=()=>no(tx.error)
})}
function clearTable(t){return new Promise((ok,no)=>{const tx=db.transaction(t,'readwrite');tx.objectStore(t).clear();tx.oncomplete=ok;tx.onabort=()=>no(tx.error)})}
function save(){state.t=T;return store('state',state)}
const profiles={openai:['OpenAI','https://api.openai.com/v1','gpt-image-1.5'],custom:['OpenAI 兼容','', ''],gemini:['Google Gemini','https://generativelanguage.googleapis.com/v1beta','gemini-3.1-flash-image'],ark:['火山方舟 · 豆包','https://ark.cn-beijing.volces.com/api/v3','doubao-seedream-5-0-flash-260915']}
profiles.scai=['SCAI','https://api.zmlmfling.com/v1','']
const prompt0='让图 A 和图 B 中的两个角色亲密拥抱。保留各自的外貌、服饰和配饰，A 在左，B 在右。可爱的 Q 版插画，线条细腻，色彩柔和。'
function artLayer(){return {kind:'ai',x:.5,y:.276,w:.42,h:.485,mode:'cut',src:'AB',cut:true,prompt:prompt0,align:'bottom'}}
function textLayer(){return {kind:'text',x:.1,y:.428,w:.32,h:.12,text:'持证人：{姓名}',size:62,font:'Microsoft YaHei',bold:true,color:'#844a36',align:'center',stroke:0,outline:'#ffffff'}}
function demo(){return {id:'demo',name:'真爱粉纪念证书',bg:certificate(),bgId:'demo',layers:[artLayer(),textLayer()]}}
function example(){return {t:demo(),A:[{id:'a',name:'布丁'}],B:[{id:'b',name:'小熊'}],pair:'fixed',names:[],idx:0,random:[0],done:{}}}
function pairs(){
 const {A,B,pair,random,names}=state
 if(pair==='names')return Array.from({length:Math.max(1,names.length)},(_,i)=>({a:A[0],b:B[0],i,name:names[i]?.trim()||A[0].name}))
 const both=T.layers.some(l=>l.kind==='ai'&&l.src.includes('B'))
 const count=both&&pair==='seq'?Math.min(A.length,B.length):A.length
 return A.slice(0,count).map((a,i)=>{let b=B[pair==='fixed'?0:pair==='random'?random[i]:i%B.length];return {a,b,i,name:names[i]?.trim()||a.name}})
}
function reshuffle(){state.random=state.A.map(()=>Math.floor(Math.random()*state.B.length));state.idx=0}
function outSize(c,opt=T.quality){
 const ratio=opt==='4k'?Math.max(1,4096/Math.max(c.width,c.height)):1
 return [Math.round(c.width*ratio),Math.round(c.height*ratio)]
}
function picture(src){return new Promise((ok,no)=>{
 const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('图片无法解码，请使用有效的 PNG、JPEG 或 WebP 图片。'));im.src=src
})}
const fileURL=f=>new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(f)})
async function inputURL(f){
 if(f.id==='a'||f.id==='b')return avatars[+(f.id==='b')]
 const blob=await store(f.id,undefined,'images')
 if(!blob)throw Error('请重新导入素材')
 return fileURL(blob)
}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const raw=c=>c.toDataURL('image/png').split(',')[1],png=s=>'data:'+'image/png;base64,'+s
function fit(ctx,im,x,y,w,h,bottom=false){
 const s=Math.min(w/im.width,h/im.height),a=im.width*s,b=im.height*s
 ctx.drawImage(im,x+(w-a)/2,y+(h-b)*(bottom?1:.5),a,b)
}
function checkSize(im){
 if(!im.width||im.width>12000||im.height>12000||im.width*im.height>36000000)throw Error('底图过大，请使用 3600 万像素以内、单边不超过 12000 像素的图片。')
}
async function referencePNG(url){
 const im=await picture(url)
 checkSize(im)
 const s=Math.min(1,1536/Math.max(im.width,im.height))
 const c=canvas(Math.max(1,Math.round(im.width*s)),Math.max(1,Math.round(im.height*s)))
 c.getContext('2d').drawImage(im,0,0,c.width,c.height)
 return raw(c)
}
function removeWhite(im){
 const w=im.width,h=im.height,c=canvas(w,h),ctx=c.getContext('2d')
 ctx.drawImage(im,0,0)
 const img=ctx.getImageData(0,0,w,h),d=img.data
 if([3,4*w-1,d.length-1,d.length-4*w+3].filter(k=>d[k]<40).length>=3)return im
 const q=new Uint32Array(w*h)
 let top=0,n=0
 function add(i){
  const j=i*4
  if(d[j+3]&&Math.min(d[j],d[j+1],d[j+2])>=237){d[j+3]=0;q[n++]=i}
 }
 for(let i=0;i<w;i++){add(i);add(w*(h-1)+i)}
 for(let i=0;i<h;i++){add(i*w);add(i*w+w-1)}
 while(top<n){let i=q[top++];if(i%w)add(i-1);if(i%w<w-1)add(i+1);if(i>=w)add(i-w);if(i<w*(h-1))add(i+w)}
 ctx.putImageData(img,0,0);return c
}
function profile(){return config[config.slot]||{base:profiles[config.slot][1],model:profiles[config.slot][2]}}
function keyFor(l,r){
 let p=profile()
 return JSON.stringify([config.slot,p.base,p.model,p.alpha,l.src,l.src.includes('A')?r.a.id:'',l.src.includes('B')?r.b.id:'',l.prompt,l.mode,l.mode==='paint'?[T.bgId,l.x,l.y,l.w,l.h]:''])
}
function square(bg,l){
 const s=1024/Math.max(bg.width,bg.height),dx=(1024-bg.width*s)/2,dy=(1024-bg.height*s)/2
 return [dx+l.x*bg.width*s,dy+l.y*bg.height*s,l.w*bg.width*s,l.h*bg.height*s]
}
async function generate(l,r,bg){
 const images=[],paint=l.mode==='paint',p=profile()
 let mask='',prompt=l.prompt.trim()
 if(paint){
  const c=canvas(1024,1024),ctx=c.getContext('2d')
  fit(ctx,bg,0,0,1024,1024)
  images.push(raw(c))
  const rect=square(bg,l)
  ctx.fillStyle='black';ctx.fillRect(0,0,1024,1024);ctx.clearRect(...rect)
  mask=raw(c)
  prompt+='。第一张图为完整底图，后面的参考图依次为 '+l.src.split('').join('、')+'。请保持第一张图的位置、尺寸和边缘留白不变，仅在以下矩形内融合角色，返回完整正方形底图。按 1024×1024 坐标系，左、上、宽、高为 '+rect.map(Math.round).join('、')+'。'
 }else prompt+='。参考图依次为 '+l.src.split('').join('、')+'。仅输出独立主体，完整居中，边缘留少量空隙，不含文字和阴影。'+(p.alpha?'使用透明背景。':'使用纯白色背景，角色边缘需有清晰轮廓。')
 for(const src of l.src){
  images.push(await referencePNG(await inputURL(src==='A'?r.a:r.b)))
 }
 if(config.slot==='ark')prompt+=' 画布宽高比为 1:1，正方形构图。'
 const result=await host('ai',{slot:config.slot,base:p.base,model:p.model,alpha:!paint&&p.alpha?'yes':'no',images,prompt,mask})
 const im=await picture(png(result));checkSize(im)
 await store(keyFor(l,r),result,'cache')
 return im
}
function drawText(ctx,l,r,x,y,w,h){
 const text=l.text.replace(/\{(姓名|A|B|序号)\}/g,(_,k)=>({姓名:r.name,A:r.a.name,B:r.b.name,序号:r.i+1})[k])
 const font=n=>(l.bold?'bold ':'')+n+'px "'+l.font+'",sans-serif'
 let size=Math.min(l.size,h*.84)
 ctx.font=font(size);size*=Math.min(1,(w-2*l.stroke)/Math.max(ctx.measureText(text).width,1))
 ctx.font=font(Math.max(1,size));ctx.fillStyle=l.color;ctx.textAlign=l.align;ctx.textBaseline='middle'
 const px=x+(l.align==='left'?l.stroke:l.align==='right'?w-l.stroke:w*.5)
 ctx.lineJoin='round';ctx.lineWidth=l.stroke*2;ctx.strokeStyle=l.outline
 if(l.stroke)ctx.strokeText(text,px,y+h*.5)
 ctx.fillText(text,px,y+h*.5)
}
async function compose(r,ai=false,force=-1,exporting=ai){
 const bg=await picture(T.bg);checkSize(bg)
 const c=canvas(...outSize(bg,exporting?T.quality:'original')),ctx=c.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(bg,0,0,c.width,c.height)
 const scale=c.width/bg.width
 let placeholder=false,sample=false
 const layers=T.layers
 for(const i of layers.map((_,i)=>i).sort((a,b)=>Number(layers[a].kind==='text')-Number(layers[b].kind==='text'))){
  const l=layers[i],x=Math.round(l.x*c.width),y=Math.round(l.y*c.height),w=Math.round(l.w*c.width),h=Math.round(l.h*c.height)
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
  if(l.kind==='text')drawText(ctx,{...l,size:l.size*scale,stroke:l.stroke*scale},r,x,y,w,h)
  else{
   const data=await store(keyFor(l,r),undefined,'cache')
   let im
   if(ai&&(!data||i===force))im=await generate(l,r,bg)
   else if(data)im=await picture(png(data))
   if(im&&l.mode==='paint'){
    const rect=square(bg,l).map((v,j)=>v*(j%2?im.height:im.width)/1024)
    ctx.drawImage(im,...rect,x,y,w,h)
   }else if(im)fit(ctx,l.cut?removeWhite(im):im,x,y,w,h,l.align==='bottom')
   else if(r.a.id==='a'&&r.b.id==='b'&&l.src==='AB'){fit(ctx,await picture(duo),x,y,w,h,true);sample=true}
   else{
    placeholder=true
    for(const [j,k] of [...l.src].entries()){
     const ref=await picture(await inputURL(k==='A'?r.a:r.b))
     fit(ctx,ref,x+j*w/l.src.length,y,w/l.src.length,h)
    }
   }
  }
  ctx.restore()
 }
 return {c,placeholder,sample}
}
function parseNames(text){
 const list=text.replace(/^\uFEFF/,'').split(/\r?\n/).map(row=>row[0]==='"'?(row.match(/^"((?:[^"]|"")*)"/)?.[1]||'').replace(/""/g,'"'):row.split(/[,\t]/)[0])
 return cleanNames(list)
}
function cleanNames(list){
 const names=list.map(s=>s.trim())
 while(names.length&&!names[names.length-1])names.pop()
 if(/^(姓名|持证人|昵称|name)$/i.test(names[0]))names.shift()
 return names
}
async function importTemplate(obj){
 if(!obj||typeof obj.bg!=='string'||!/^data:image\/(png|jpeg|webp);base64,/i.test(obj.bg)||!Array.isArray(obj.layers)||obj.layers.length>100)throw Error('无效的图合模板')
 checkSize(await picture(obj.bg))
 const layers=obj.layers.map(a=>{
  if(!['text','ai'].includes(a.kind))throw Error('图层类型错误')
  let l=a.kind==='text'?textLayer():artLayer()
  for(const k of Object.keys(l))if(typeof l[k]===typeof a[k])l[k]=a[k]
  if(!['A','B','AB'].includes(l.src||'A')||!['cut','paint'].includes(l.mode||'cut'))throw Error('图片来源或模式有误')
  if(l.kind==='text'){l.size=clamp(l.size,1,2000);l.stroke=clamp(l.stroke,0,100)}
  l.w=clamp(l.w,.02,1);l.h=clamp(l.h,.02,1);l.x=clamp(l.x,0,1-l.w);l.y=clamp(l.y,0,1-l.h)
  return l
 })
 return {id:uid(),quality:obj.quality==='4k'?'4k':'original',name:String(obj.name||'导入模板').slice(0,80),bgId:uid(),bg:obj.bg,layers}
}
