'use strict'
const icons={
 pair:'M9 7h9m-3-3 3 3-3 3M15 17H6m3-3-3 3 3 3M4 7h1m14 10h1',
 studio:'M3 6a2 2 0 0 1 2-2h7m8 8v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6m0 11 6-6 5 5 2-2 4 4M18 2q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5Z',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 moon:'M20 14A9 9 0 1 1 10 3a8 8 0 0 0 10 11Z',
 compare:'M12 2v20M8 5H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4M16 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4M12 13l3-3 6 6',
 full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 type:'M4 8V4h16v4m-8-4v16m-4 0h8',
 down:'m6 9 6 6 6-6',
 arrow:'M12 20V4m-7 7 7-7 7 7',
 dots:'M4 12h.5M12 12h.5M20 12h.5',
 check:'m4 12 5 5L20 6',
 gear:'M10 3h4l.6 2.2 2 .9 2-1 2.2 3.7-1.7 1.6v3.2l1.7 1.6-2.2 3.7-2-1-2 .9L14 21h-4l-.6-2.2-2-.9-2 1-2.2-3.7 1.7-1.6v-3.2L3.2 8.8l2.2-3.7 2 1 2-.9z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 fit:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5 M8 9h8v6H8z',
 expand:'M14 4h6v6m0-6-7 7m-3 9H4v-6m0 6 7-7',
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
 upload:'M12 16V3m-5 5 5-5 5 5 M4 15v5h16v-5',
 layers:'M12 3 2 8l10 5 10-5z M2 12l10 5 10-5 M2 16l10 5 10-5',
 brush:'M9 13 19 3a1.5 1.5 0 0 1 2 2L13 16 M3 21c4-2 0-8 6-8 5 0 6 9-6 8Z',
 work:'M3 4h18v16H3z M3 9h18 M9 9v11',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',time:'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l3 2',set:'M4 7h7m4 0h5M4 17h3m4 0h9 M11 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M7 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',help:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0 M9.5 9a2.5 2.5 0 1 1 3.5 2.3q-1 .5-1 2 M12 16h.01',close:'M6 6l12 12M18 6L6 18',folder:'M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2z M3 10h18',edit:'M4 16L16 4l4 4L8 20H4z M13 7l4 4',left:'M14 6l-6 6 6 6',right:'M10 6l6 6-6 6',spark:'M10 3Q10 13 1 13Q10 13 10 22Q10 13 19 13Q10 13 10 3M19 2v6M16 5h6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',save:'M12 3v12M7 10l5 5 5-5M4 16v4h16v-4',image:'M3 5h18v15H3z M3 17l6-7 5 6 3-3 4 5 M16 9h.1',refresh:'M20 9a8.5 8.5 0 1 0 0 7 M20 4v6h-6',list:'M8 6h13M8 12h13M8 18h13M3 6h.2M3 12h.2M3 18h.2'}
const ic=k=>k?`<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`:''
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const btn=(id,t,css='',icon='')=>`<button id="${id}" class="${css}">${ic(icon)}${t}</button>`
const select=(id,items,v)=>`<select id="${id}">${Object.entries(items).map(([k,s])=>`<option value="${esc(k)}" ${k==v?'selected':''}>${esc(s)}</option>`).join('')}</select>`
const field=(id,v,t='text',etc='')=>`<input id="${id}" type="${t}" value="${esc(v)}" ${etc}>`
const iconButton=(id,name,icon)=>`<button id="${id}" title="${name}" aria-label="${name}" class="bare">${ic(icon)}</button>`
const labels={tpl:'选择模板',pair:'配对方式',quality:'输出尺寸',name:'姓名',layerAI:'合成区域',active:'当前图层',align:'对齐方式',prompt:'合成提示词',lines:'姓名列表',bold:'加粗'}
function labelControls(root){
 for(const field of root.querySelectorAll('input,textarea,select')){
  const before=field.previousElementSibling
  if(before?.tagName==='LABEL'&&!before.querySelector('input'))before.htmlFor=field.id
  if(labels[field.id])field.setAttribute('aria-label',labels[field.id])
 }
}
const on=(id,fn,ev='onclick')=>{if($(id))$(id)[ev]=fn}
const dlg=document.querySelector('dialog'),closeDlg=()=>dlg.close()
function modal(t,html,w=500){
 const symbol={'图片预览':'image','API 设置':'gear','模板库':'grid','生成记录':'time','使用帮助':'help','编辑提示词':'edit','批量填写姓名':'list'}[t]||'work'
 $('dialogTitle').innerHTML=ic(symbol)+esc(t)
 dlg.style.width=w+'px';$('modal').innerHTML=html+'<p id="error" role="alert"></p>';labelControls(dlg);if(!dlg.open)dlg.showModal();else $('closeDialog').focus();dlg.scrollTop=0
}
let timer
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3500)}
function fail(err){const m=err?.message||String(err);if(dlg.open&&$('error')){$('error').textContent=m;$('error').scrollIntoView({block:'nearest'})}else toast(m)}
window.onunhandledrejection=e=>fail(e.reason);window.onerror=(s,url,line,col,err)=>fail(err||s)
function ask(t,html,fn,label='确定'){
 modal(t,html+`<div class="end">${btn('cancel','取消')}${btn('ok',label,'primary')}</div>`)
 on('cancel',closeDlg);on('ok',async()=>{closeDlg();await fn()})
}
const types='.png,.jpg,.jpeg,.webp'
function pick(accept,fn,multiple=false,folder=false){
 const input=document.createElement('input');input.type='file';input.accept=accept;input.multiple=multiple;input.webkitdirectory=folder
 input.onchange=async()=>{if(input.files.length)await fn(Array.from(input.files))}
 input.click()
}
let stamp=0,curAI=0,current,backup
function changed(full=false){
 const hadProgress=Object.keys(state.done).length>0
 state.done={}
 if(full)return render()
 save();preview()
 if(!edit&&hadProgress)footer()
}
async function refs(k,files){
 files=files.filter(f=>/\.(jpe?g|png|webp)$/i.test(f.name)).sort((a,b)=>a.name.localeCompare(b.name,'zh-CN',{numeric:true}))
 if(!files.length)throw Error('未找到 PNG、JPEG 或 WebP 图片')
 const list=[]
 for(const f of files){const id=uid();await store(id,f,'images');list.push({id,name:f.name.replace(/\.[^.]+$/,'')})}
 let old=state[k];state[k]=list;if(k==='A')state.names=[]
 reshuffle();changed(true);await save()
 for(const f of old)await store(f.id,null,'images')
}
function src(k,f){
 const title='素材'
 return `<div class="src">
  <button class="photo" id="file${k}" aria-label="选择${title} ${k} 图片" title="点击更换 · ${esc(f.name)}">
   <img id="img${k}" alt="${esc(f.name)}">
   <span class="slot">${k}</span><span class="change">${ic('refresh')} 更换</span>
  </button>
  ${iconButton('inspect'+k,'查看完整素材 '+k,'expand')}
  <div class="row srcCaption"><span class="grow clip" title="${esc(f.name)}">${esc(f.name)}</span>${state[k].length>1?`<small>×${state[k].length}</small>`:''}${iconButton('dir'+k,'导入文件夹 '+k,'folder')}</div>
 </div>`
}
function kit(l){
 if(!l)return edit?'':'<div class="prompt-wrap row"><b class="grow">导入底图，开始制作证书</b>'+btn('blankStart','导入底图','primary','plus')+'</div>'
 return `<div class="prompt-wrap">
  <div class="row prompt-head">${ic('spark')}<label for="prompt">画面描述</label>
  ${!edit&&aiList().length>1?select('layerAI',Object.fromEntries(aiList().map(([i],n)=>[i,'区域 '+(n+1)])),curAI):''}
  <div class="grow"></div>${btn('modeInfo','模式说明','link','help')}${btn('certModel','选择模型','link','spark')}${iconButton('expand','展开编辑提示词','expand')}</div>
  <textarea id="prompt" rows="3" placeholder="描述角色、动作和画风…">${esc(l.prompt)}</textarea>
  <div class="row prompt-actions"><div class="seg">${btn('cut','独立贴图',l.mode==='cut'?'on':'','layers')}${btn('paint','区域重绘',l.mode==='paint'?'on':'','brush')}</div>
  ${l.mode==='cut'?`<label class="toggle"><input id="remove" type="checkbox" ${l.cut?'checked':''}>去白底</label>`:'<small>上传完整底图</small>'}
  ${edit?'':`<div class="grow"></div>${btn('trial','试生成一张','primary','spark')}`}</div></div>
  ${edit?`<label>参考素材</label>${select('source',{AB:'A 与 B 两张图片',A:'仅 A',B:'仅 B'},l.src)}${l.mode==='cut'?`<label>对齐方式</label>${select('align',{bottom:'底部对齐',center:'居中'},l.align)}`:''}`:''}`
}
function bindKit(l){
 if(!l)return
 on('certModel',()=>creative.models(true))
 on('modeInfo',()=>modal('两种合成模式','<h3>独立贴图</h3><p>只把选中的角色素材和描述发给模型。模型画出主体，工作台在本地去白底并贴入指定位置。适合固定证书、边框和文字。白色衣服被误抠除时，可以关闭去白底。</p><h3>区域重绘</h3><p>上传整张底图和参考素材，让模型结合场景光影重画选区。工作台只取回指定矩形里的内容，选区外的底图不变。适合替换背景里的人物，选区边缘可能出现接缝。</p>'))
 on('expand',()=>{
  modal('编辑提示词','<textarea rows="10" aria-label="完整提示词" id="longPrompt">'+esc(l.prompt)+'</textarea><div class="end">'+btn('cancel','取消')+btn('applyPrompt','应用提示词','primary')+'</div>',610)
  $('longPrompt').focus()
  on('cancel',closeDlg);on('applyPrompt',()=>{l.prompt=$('longPrompt').value;$('prompt').value=l.prompt;closeDlg();changed()})
 })
 for(let k of ['cut','paint']){
  $(k).setAttribute('aria-pressed',l.mode===k)
  on(k,()=>{if(l.mode!==k){l.mode=k;changed(true)}})
 }
 on('prompt',e=>{l.prompt=e.target.value;changed()},'oninput')
 on('remove',e=>{l.cut=e.target.checked;changed()},'onchange')
 on('source',e=>{l.src=e.target.value;changed(true)},'onchange')
 on('align',e=>{l.align=e.target.value;changed()},'onchange')
}
function emptySheet(){
 const c=canvas(1600,1200),ctx=c.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)
 return {id:'blank',name:'空白画布',bg:c.toDataURL(),bgId:'blank',layers:[]}
}
const aiList=()=>T.layers.map((l,i)=>[i,l]).filter(([i,l])=>l.kind==='ai')
function setup(r){
 const choices=aiList()
 if(!choices.some(([i])=>i===curAI))curAI=choices[0]?.[0]??-1
 const l=T.layers[curAI],seq=state.pair==='seq'&&state.A.length!==state.B.length
 $('composer').innerHTML=kit(l);on('blankStart',()=>chooseBg(true))
 $('side').innerHTML=`<section>
 <div class="row sub"><h2 class="grow">参考素材</h2>${btn('pairlist','配对清单','link','list')}</div>
 <div class="source-grid">${src('A',r.a)}${src('B',r.b)}</div>
 <div class="row pairSetting">${ic('pair')}${select('pair',{fixed:'固定 B · 遍历 A',seq:'按文件名顺序配对',cycle:'循环 B · 遍历 A',random:'随机分配 B',names:'固定首张 A 和 B · 遍历名单'},state.pair)}${state.pair==='random'?btn('mix','重排','link'):''}</div>
 ${seq?'<div class="hint">只生成 A 和 B 均有图片的配对。</div>':''}
 </section>
 <section class="identity"><div class="row sub"><label class="grow" for="name">${T.layers.some(l=>l.text?.includes('持证人'))?'持证人姓名':'姓名'}</label>${btn('names','导入名单','link','upload')}</div>
 <div class="person row">${ic('type')}${field('name',state.names[r.i]||'','text',`placeholder="${esc(r.a.name)}（取自 A 文件名）"`)}${iconButton('rename','修改姓名','edit')}</div></section>
 <section class="layers"><div class="row sub"><h2 class="grow">图层</h2>${btn('edit','编辑模板','link','edit')}</div>
 ${T.layers.map((layer,i)=>`<button class="layer" id="layer${i}"><span>${ic(layer.kind==='text'?'type':'spark')}</span>
 <span class="grow clip">${layer.kind==='text'?esc(layer.text):'AI 合成区 '+(aiList().findIndex(([idx])=>idx===i)+1)}</span>${ic('right')}</button>`).reverse().join('')}
 <button class="layer" id="baseLayer"><img id="bgThumb" alt=""><span class="grow clip">背景底图</span>${ic('right')}</button></section>`
 $('bgThumb').src=T.bg
 T.layers.forEach((_,i)=>on('layer'+i,()=>beginEditor(i)))
 on('baseLayer',()=>inspect(T.bg,T.name))
 for(const k of ['A','B']){
  const el=$('img'+k);inputURL(k==='A'?r.a:r.b).then(url=>el.src=url)
  on('inspect'+k,async()=>inspect(el.src||await inputURL(k==='A'?r.a:r.b),el.alt))
  on('file'+k,()=>pick(types,files=>refs(k,files),true))
  on('dir'+k,()=>pick(types,files=>refs(k,files),true,true))
 }
 on('rename',()=>{$('name').focus();$('name').select()})
 on('names',namesDialog);on('name',e=>{state.names[r.i]=e.target.value;changed()},'oninput')
 on('pair',e=>{state.pair=e.target.value;reshuffle();changed(true)},'onchange')
 on('mix',()=>{reshuffle();changed(true)})
 on('pairlist',pairList)
 on('layerAI',e=>{curAI=+e.target.value;render()},'onchange')
 bindKit(l)
}
function namesDialog(){
 modal('批量填写姓名',`<div class="info">每行一个姓名，空行用素材 A 的文件名。Excel 读取第一张表的 A 列。</div>
 <label><input type="checkbox" id="repeatPair" ${state.pair==='names'?'checked':''}> 固定首张 A 和 B，只替换姓名</label>
 <div class="row mt">${btn('xls','导入 Excel / CSV','','folder')}${btn('resetN','使用文件名','bare')}</div>
 <textarea class="mt" rows="9" id="lines" placeholder="布丁&#10;小熊&#10;奶茶">${esc(state.names.join('\n'))}</textarea><div class="hint" id="hintN"></div><div class="end">${btn('applyN','应用名单','primary')}</div>`)
 function count(){const n=$('lines').value?$('lines').value.split('\n').length:0;if($('repeatPair').checked){$('hintN').textContent='固定首张 A 和 B，按名单导出 '+Math.max(1,n)+' 张。';return}$('hintN').textContent=`名单 ${n} 行 · 配对 ${state.pair==='names'?state.A.length:pairs().length} 组。超出的姓名不会导出。`}
 count();on('repeatPair',count,'onchange');on('lines',count,'oninput')
 on('resetN',()=>{$('lines').value='';count()})
 on('xls',()=>pick('.xlsx,.csv,.txt',async([f])=>{
  if(f.size>10*1024*1024)throw Error('请使用小于 10 MB 的名单')
  const names=/\.xlsx$/i.test(f.name)?cleanNames(await host('xlsx',{body:(await fileURL(f)).split(',')[1]})):parseNames(await f.text())
  $('lines').value=names.join('\n');count()
 }))
 on('applyN',()=>{
  const mode=$('repeatPair').checked?'names':state.pair==='names'?'fixed':state.pair
  if(mode!==state.pair){state.pair=mode;reshuffle()}
  state.names=$('lines').value.split('\n');closeDlg();changed(true)})
}
// Shared local search and pagination keep large batches responsive.
function browse(title,toolbar,items,filters,placeholder,match,content,bind,initial=0){
 const size=10
 let page=Math.floor(initial/size),list=items
 modal(title,`<div class="row browse-tools">
  <input type="search" id="query" placeholder="${placeholder}" aria-label="${placeholder}">
  ${select('filter',filters,'all')}${toolbar}
 </div><div id="results"></div>
 <div class="row pages"><small class="grow" role="status" id="count"></small>
 ${iconButton('backPage','上一页','left')}<span id="page"></span>${iconButton('forwardPage','下一页','right')}</div>`,760)
 $('filter').setAttribute('aria-label','筛选状态')
 function show(){
  const slice=list.slice(page*size,(page+1)*size)
  $('results').innerHTML=slice.length?content(slice):`<div class="empty">${ic('list')}${items.length?'没有匹配的结果，请更换关键词或筛选条件。':'还没有生成记录。导出预览后，可在这里查看保存路径。'}</div>`
  $('count').textContent='共 '+list.length+' 条'
  $('page').textContent=(page+1)+' / '+Math.max(1,Math.ceil(list.length/size))
  $('backPage').disabled=page===0
  $('forwardPage').disabled=(page+1)*size>=list.length
  if(bind)bind(slice)
  dlg.scrollTop=0
 }
 function search(){
  const q=$('query').value.trim().toLowerCase()
  list=items.filter(item=>match(item,$('filter').value,q))
  page=0;show()
 }
 on('query',search,'oninput');on('filter',search,'onchange')
 on('backPage',()=>{page--;show()});on('forwardPage',()=>{page++;show()})
 show();$('query').focus()
}
function pairList(){
 const rows=pairs(),done=Object.keys(state.done).length
 browse('配对清单 · 已批量导出 '+done+' / '+rows.length,'',rows,
  {all:'全部配对',pending:'待批量导出',done:'已批量导出'},'搜索姓名或素材文件名',
  (r,f,q)=>(f==='all'||!!state.done[r.i]===(f==='done'))&&[r.name,r.a.name,r.b.name].some(s=>s.toLowerCase().includes(q)),
  list=>`<div class="pairRow caption"><span>序号</span><span>素材 A</span><span>素材 B</span><span>姓名</span><span>批量状态</span><span>预览</span></div>`+
   list.map(r=>`<button class="pairRow" id="row${r.i}" ${r.i===state.idx?'aria-current="true"':''}>
    <small>${r.i+1}</small>${[r.a,r.b].map(f=>`<span class="pairFile"><img alt=""><span class="clip" title="${esc(f.name)}">${esc(f.name)}</span></span>`).join('')}<span class="clip" title="${esc(r.name)}">${esc(r.name)}</span>
    <small class="${state.done[r.i]?'good':''}">${state.done[r.i]?'已导出':'待导出'}</small>${ic('right')}</button>`).join(''),
  list=>{
   const urls=new Map()
   for(const r of list){
    const row=$('row'+r.i)
    row.querySelectorAll('img').forEach((img,j)=>{
     const file=j?r.b:r.a
     if(!urls.has(file.id))urls.set(file.id,inputURL(file))
     urls.get(file.id).then(url=>{if(img.isConnected)img.src=url}).catch(()=>img.hidden=true)
    })
    row.onclick=()=>{closeDlg();state.idx=r.i;render()}
   }
  },state.idx)
}
function useTemplate(id){
 const t=templates.find(t=>t.id===id)
 if(t){T=copy(t);edit=false;active=0;state.idx=0;zoom=0;closeDlg();changed(true)}
}
function chooseBg(fresh){
 pick(types,async([f])=>{
  const url=await fileURL(f),im=await picture(url);checkSize(im)
  if(fresh){backup=copy(T);T=demo();T.id=uid();T.name=f.name.replace(/\.[^.]+$/,'');active=0;edit=true}
  T.bg=url;T.bgId=uid();zoom=0
  if(fresh){
   let [a,t]=T.layers;Object.assign(a,{x:.568,y:.271,w:.355,h:.477})
   Object.assign(t,{x:.096,y:.405,w:.277,h:.09,size:Math.round(im.width*.036),align:'left'})
  }
  closeDlg();changed(true)
 })
}
async function saveTemplate(asNew=false){
 if(!T.name.trim())throw Error('请填写模板名称')
 if(['demo','kit','blank'].includes(T.id)||asNew){T.id=uid();if(asNew)T.name+=' 副本'}
 templates=[copy(T),...templates.filter(t=>t.id!==T.id)]
 await store('templates',templates);edit=false;backup=null;changed(true);toast('已保存到模板库')
}
function library(){
 async function remove(ids){
  const remaining=templates.filter(t=>!ids.includes(t.id))
  await store('templates',remaining);templates=remaining
  if(ids.includes(T.id)){T=emptySheet();state.done={};edit=false;backup=null;active=0}
  else if(backup&&ids.includes(backup.id))backup=emptySheet()
  await render();library()
 }
 modal('模板库',`<div class="row">${btn('newTpl','导入底图','primary','plus') }${btn('importTpl','导入 .tuhe 模板','','folder')}<div class="grow"></div>${templates.length?btn('clearTemplates','全部删除','bare danger'):''}</div>
 ${templates.length?'':'<div class="emptyLibrary"><b>模板库为空</b><p>导入一张底图开始排版，或载入已有的 .tuhe 文件。</p></div>'}
 <p class="hint">切换模板会替换布局和提示词。如需保留，请先在编辑器中保存。</p>
 <div class="gallery">`+templates.map((t,n)=>`<div class="card">
 <button id="use${n}" class="cover" title="使用此模板"><img alt="${esc(t.name)}" loading="lazy" id="lib${n}">
 <span class="row"><b class="clip grow">${esc(t.name)}</b>${ic('right')}</span></button>
 <div class="row"><small class="grow">我的模板 · ${t.layers.length} 层</small>${btn('out'+n,'导出','link') }${btn('del'+n,'删除','bare danger')}</div>
 </div>`).join('')+'</div>',810)
 on('newTpl',()=>chooseBg(true))
 on('importTpl',()=>pick('.tuhe',async([f])=>{
  const t=await importTemplate(JSON.parse(await f.text()));templates.unshift(t);await store('templates',templates);library()
 }))
 on('clearTemplates',()=>ask('删除全部模板？',`<p>将删除模板库里的全部 ${templates.length} 个模板，正在使用的模板会重置为空白画布。已导出的文件不受影响。</p>`,()=>remove(templates.map(t=>t.id)),'全部删除'))
 ;templates.forEach((t,n)=>{
  $('lib'+n).src=t.bg;on('use'+n,()=>useTemplate(t.id))
  on('out'+n,async()=>{
   const im=await picture(t.bg),c=canvas(im.width,im.height);c.getContext('2d').drawImage(im,0,0)
   if(await host('template',{body:JSON.stringify({name:t.name,layers:t.layers,quality:t.quality,bg:c.toDataURL()})}))closeDlg()
  })
  on('del'+n,()=>ask('删除模板？','<p>'+esc(t.name)+'</p>',()=>remove([t.id]),'删除'))
 })
}
function editor(){
 const l=T.layers[active]
 const fonts=Object.fromEntries([...new Set(['Microsoft YaHei','SimHei','SimSun','KaiTi','FangSong',...sys.fonts])].map(s=>[s,({'Microsoft YaHei':'微软雅黑',SimHei:'黑体',SimSun:'宋体',KaiTi:'楷体',FangSong:'仿宋'})[s]||s]))
 $('composer').replaceChildren()
 $('side').innerHTML=`<section><div class="row"><h2 class="grow">${ic('layers')}模板编辑</h2>${btn('replace','更换底图','link','image')}</div>
 <label>模板名称</label>${field('tname',T.name,'text','maxlength="80"')}
 <div class="row mt">${btn('addText','文字','grow','plus')}${btn('addArt','AI 区域','grow','plus')}</div>
 <div class="hint">拖动方框移动图层，拖右下角缩放。文字始终在上方。</div></section>
 ${l?`<section><div class="row">${select('active',Object.fromEntries(T.layers.map((v,i)=>[i,(i+1)+' · '+(v.kind==='text'?v.text:'AI 合成区')])),active)}${btn('deleteLayer','删除','bare danger')}</div>
 <div class="grid">${Object.entries({x:'左边距',y:'上边距',w:'宽度',h:'高度'}).map(([k,s])=>`<div><label>${s} (%)</label>${field(k,+(l[k]*100).toFixed(2),'number','step="0.1"')}</div>`).join('')}</div></section>
 <section>${l.kind==='ai'?kit(l):`<label>文字内容</label>${field('text',l.text)}
 <div class="hint">可插入 {姓名}、{A}、{B}、{序号}，超长自动缩小</div>
 <label>字体</label>${select('font',fonts,l.font)}<div class="grid"><div><label>字号 (px)</label>${field('size',l.size,'number')}</div><div><label>文字颜色</label>${field('color',l.color,'color')}</div><div><label>描边 (px)</label>${field('stroke',l.stroke,'number')}</div><div><label>描边颜色</label>${field('outline',l.outline,'color')}</div></div>
 <div class="row mt">${select('align',{left:'左对齐',center:'居中',right:'右对齐'},l.align)}<span style="white-space:nowrap"><input id="bold" type="checkbox" ${l.bold?'checked':''}>加粗</span></div>`}</section>`:''}`
 labelControls($('side'))
 on('tname',e=>{T.name=e.target.value;$('tools').querySelector('b').textContent='编辑模板 · '+T.name;save()},'oninput')
 on('replace',()=>chooseBg(false))
 on('active',e=>{active=+e.target.value;editor();boxes();$('active').focus()},'onchange')
 function add(v){
  if(T.layers.length>=100)throw Error('每个模板最多 100 个图层')
  Object.assign(v,{x:.2,y:.2,w:.4});active=T.layers.push(v)-1;changed(true)
 }
 on('addText',()=>add(textLayer()));on('addArt',()=>add(artLayer()))
 on('deleteLayer',()=>{T.layers.splice(active,1);active=0;changed(true)})
 if(!l)return
 if(l.kind==='ai')bindKit(l)
 else for(let k of ['text','font','color','bold','align','size','stroke','outline'])on(k,e=>{
  let v=e.target.value
  l[k]=k==='bold'?e.target.checked:k==='size'?clamp(+v,1,2000):k==='stroke'?clamp(+v,0,100):v;changed()
 },'oninput')
 for(let k of ['x','y','w','h'])on(k,e=>{
  l[k]=clamp(+e.target.value/100,k==='w'||k==='h'?.02:0,1-l[{x:'w',y:'h',w:'x',h:'y'}[k]])
  e.target.value=+(l[k]*100).toFixed(2);boxes();changed()
 },'onchange')
}
function positionBox(el,l){
 Object.assign(el.style,{left:l.x*100+'%',top:l.y*100+'%',width:l.w*100+'%',height:l.h*100+'%'})
}
function boxes(){
 $('boxes').replaceChildren()
 if(!edit){
  T.layers.forEach(l=>{
   if(l.kind!=='text'||!l.text.includes('{姓名}'))return
   const target=document.createElement('button')
   target.className='hotspot';target.title='点击修改姓名';target.setAttribute('aria-label','在画布上修改姓名')
   positionBox(target,l);$('boxes').append(target)
   target.onclick=()=>editName(target)
  })
  return
 }
 T.layers.forEach((l,i)=>{
  const el=document.createElement('div');$('boxes').append(el)
  el.className='box'+(i===active?' selected':'');positionBox(el,l)
  el.innerHTML=`<span>${i+1} · ${l.kind==='ai'?'AI 区域':'文字'}</span><em></em>`
  el.onpointerdown=e=>{
   e.preventDefault();active=i;editor();el.setPointerCapture(e.pointerId)
   for(const b of document.querySelectorAll('.box'))b.classList.toggle('selected',b===el)
   const start={...l},resize=e.target.tagName==='EM'
   el.onpointermove=m=>{
    const dx=(m.clientX-e.clientX)/$('sheet').clientWidth,dy=(m.clientY-e.clientY)/$('sheet').clientHeight
    if(resize){l.w=clamp(start.w+dx,.02,1-l.x);l.h=clamp(start.h+dy,.02,1-l.y)}
    else{l.x=clamp(start.x+dx,0,1-l.w);l.y=clamp(start.y+dy,0,1-l.h)}
    positionBox(el,l);for(const k of 'xywh')$(k).value=+(l[k]*100).toFixed(2)
   }
   el.onlostpointercapture=()=>{el.onpointermove=null;changed()}
  }
 })
}
function beginEditor(i){
 backup=copy(T);edit=true;active=Math.max(i,0);render();$('side').scrollTop=0;$('tname').focus()
}
function inspect(url,name){
 modal('图片预览',`<img class="inspect" alt="${esc(name)}"><p class="truncate">${esc(name)}</p>`,860)
 dlg.querySelector('.inspect').src=url
}
function editName(target){
 const field=$('name'),index=state.idx
 const input=document.createElement('input')
 input.className='inlineName';input.setAttribute('aria-label','持证人姓名')
 input.value=field.value||pairs()[index].name
 Object.assign(input.style,{left:target.style.left,top:target.style.top,width:target.style.width,height:target.style.height,fontSize:clamp(target.offsetHeight*.43,14,42)+'px'})
 function finish(commit){
  input.onblur=null
  document.removeEventListener('pointerdown',outside,true)
  input.remove()
  if(commit&&field.isConnected&&index===state.idx&&input.value!==pairs()[index].name){
   field.value=input.value
   field.dispatchEvent(new Event('input'))
  }
 }
 function outside(e){if(e.target!==input)finish(true)}
 input.onblur=()=>finish(true)
 document.addEventListener('pointerdown',outside,true)
 input.onkeydown=e=>{
  if(e.isComposing||!['Enter','Escape'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  finish(e.key==='Enter');target.focus()
 }
 target.after(input);input.focus();input.select()
}
function fullView(on){
 document.body.classList.toggle('focusMode',on)
 $('focusMode').setAttribute('aria-pressed',String(on))
 $('focusMode').title=on?'退出专注模式 (Esc)':'专注模式'
 $('focusMode').setAttribute('aria-label',$('focusMode').title)
 resize()
}
function compare(on){
 $('sheet').classList.toggle('original',on)
 if($('draft'))$('draft').disabled=on
 if($('status'))$('status').hidden=on
 $('compare').setAttribute('aria-pressed',String(on))
 $('compare').title=on?'返回合成图':'查看原始底图'
 $('compare').setAttribute('aria-label',$('compare').title)
 if(on){
  const im=new Image();im.alt='原始底图';im.id='original';im.src=T.bg;$('sheet').append(im)
 }else $('original')?.remove()
}
function resize(){
 if(!current||$('certificate').hidden)return
 const {width:w,height:h}=current.c,s=$('stage')
 const scale=zoom||Math.max(.01,Math.min((s.clientWidth-56)/w,(s.clientHeight-36)/h))
 $('sheet').style.width=Math.round(w*scale)+'px';$('sheet').style.height=Math.round(h*scale)+'px'
 $('percent').textContent=Math.round(scale*100)+'%';if($('dims'))$('dims').textContent=outSize(current.c).join(' × ')+' px'
}
async function preview(){
 if($('original'))compare(false)
 const token=++stamp,r=pairs()[state.idx]
 const result=await compose(r)
 if(token!==stamp)return
 current=result;const {c,sample,placeholder}=current
 const v=$('view');v.width=c.width;v.height=c.height;v.getContext('2d').drawImage(c,0,0)
 v.setAttribute('aria-label',T.name+' · '+r.name+' · '+(placeholder?'试排':'预览'))
 $('status').classList.toggle('waiting',placeholder)
 $('status').textContent=placeholder?'试排 · 待合成':sample?'内置示例':'可离线导出'
 if($('draft')){
  $('draft').lastChild.textContent=placeholder?'导出试排':'导出预览'
  $('draft').title=placeholder?'仅保存当前排版，人物尚未合成':'将画布保存为 PNG，不调用 API'
 }
 resize()
}
function render(){
 const rows=pairs();state.idx=clamp(state.idx,0,rows.length-1)
 let r=rows[state.idx]
 const focus=document.activeElement.id
 const pos=$('side').scrollTop
 if(edit)editor();else setup(r)
 $('side').scrollTop=pos
 if($('original'))compare(false)
 const hasKey=sys.keys.includes(config.slot)
 const templatesById=Object.fromEntries([...templates,T].map(t=>[t.id,t.name]))
 $('tools').innerHTML=`<strong>图合</strong><span class="slash">/</span>
 ${edit?`<b class="clip">编辑模板 · ${esc(T.name)}</b>`:
 `<div class="template">${select('tpl',templatesById,T.id)}${ic('down')}</div>
 ${iconButton('newbg','导入底图','plus')}`}
 <span id="status" role="status"></span><div class="grow"></div>
 <button class="bare" id="provider" title="API 设置 · ${hasKey?'已保存密钥':'未配置密钥'}"><span class="dot ${hasKey?'ready':''}"></span>${esc(profiles[config.slot][0])}${ic('down')}</button>
 ${edit?'':btn('draft','导出预览','export','save')}`
 on('provider',()=>apiDialog())
 on('newbg',()=>chooseBg(true))
 on('tpl',e=>useTemplate(e.target.value),'onchange')
 $('pager').innerHTML=`<div class="row cluster">${iconButton('prev','上一组','left')}<span id="num" aria-live="polite">${r.i+1} <small>/</small> ${rows.length}</span>${iconButton('next','下一组','right')}</div>
 <div class="row cluster zoom">${iconButton('smaller','缩小','minus')}<span id="percent"></span>${iconButton('larger','放大','plus')}<span class="divider"></span>${iconButton('fit','适应窗口','fit')}</div>
 <div class="row cluster">${iconButton('compare','查看原始底图','compare')}${iconButton('focusMode','专注模式','full')}</div>`
 on('compare',()=>compare(!$('original')))
 on('focusMode',()=>fullView(!document.body.classList.contains('focusMode')))
 $('focusMode').setAttribute('aria-pressed',document.body.classList.contains('focusMode'))
 $('compare').setAttribute('aria-pressed','false')
 $('prev').disabled=!r.i;$('next').disabled=r.i===rows.length-1
 on('prev',()=>{state.idx--;render()});on('next',()=>{state.idx++;render()})
 on('fit',()=>{zoom=0;resize()})
 for(const k of ['smaller','larger'])on(k,()=>{if(!current)return;zoom=clamp(($('sheet').clientWidth/current.c.width)*(k==='smaller'?.8:1.25),.02,4);resize()})
 on('edit',()=>beginEditor(curAI))
 on('trial',()=>prepare(true))
 on('draft',async e=>{
  const button=e.currentTarget
  if(current?.placeholder){
   ask('保存素材试排？','<p>当前画布只显示参考图的位置。导出试排会原样保存画布。要合成人物，请取消并点击「试生成一张」。</p>',()=>exportView(button),'导出试排')
  }else await exportView(button)
 })
 async function exportView(button){
  button.disabled=true;button.setAttribute('aria-busy','true')
  try{
  const {c,placeholder,sample}=await compose(r,false,-1,true)
  const file=await host('write',{name:r.name+(placeholder?'_试排':sample?'_示例':'_成品'),png:raw(c)})
  await record(r,file);toast('已保存到 '+file)
  }finally{button.disabled=false;button.removeAttribute('aria-busy')}
 }
 boxes();footer();labelControls(document.querySelector('main'))
 if(focus&&!dlg.open&&!running&&document.activeElement===document.body){
  const target=$(focus)
  if(target?.disabled&&['prev','next'].includes(focus))$(focus==='prev'?'next':'prev').focus()
  else target?.focus()
 }
 save();return preview()
}
function footer(){
 if(running)return
 if(edit){
  $('foot').innerHTML=`<small>仅保存底图、图层与提示词，分享时不含密钥和名单。</small><div class="row actions">${btn('undo','取消') }${btn('copy','另存为副本')}${btn('saveTpl','保存模板','primary')}</div>`
  on('undo',()=>{T=backup;edit=false;changed(true)})
  on('copy',()=>saveTemplate(true));on('saveTpl',()=>saveTemplate())
  return
 }
 let n=pairs().length,done=Object.keys(state.done).length,partial=done>0&&done<n
 $('foot').innerHTML=`<div class="row sub"><h2 class="grow">输出</h2><small id="dims">${current?outSize(current.c).join(' × ')+' px':''}</small></div>
 <div class="row output">${select('quality',{original:'原尺寸','4k':'4K'},T.quality||'original')}
 <button id="path" class="bare" title="更换输出目录 · ${esc(sys.output)}">${ic('folder')}<span class="clip">${esc(sys.output.split(/[\\/]/).filter(Boolean).pop()||sys.output)}</span></button>${btn('open','打开','link')}</div>
 <div class="row actions">${btn('batch',partial?'继续剩余 '+(n-done)+' 组':(aiList().length?'批量生成':'批量导出')+' · '+n+' 张','primary','layers')}</div>`
 $('quality').setAttribute('aria-label','输出尺寸')
 on('quality',e=>{T.quality=e.target.value;state.done={};save();resize();footer();$('quality').focus()},'onchange')
 on('path',async()=>{let output=await host('folder');if(output!==sys.output)state.done={};sys.output=output;footer();save()});on('open',()=>host('open'))
 on('batch',()=>prepare(false,partial))
}
async function record(r,file,error='',title=T.name){
 records.unshift({date:new Date().toLocaleString(),name:r.name,t:title,file,error})
 records=records.slice(0,300);await store('records',records)
}
function historyDialog(){
 browse('生成记录',btn('openDir','输出目录','','folder')+btn('clearH','清空记录','bare danger'),records,
  {all:'全部记录',success:'已保存',failed:'失败'},'搜索姓名、模板或文件名',
  (v,f,q)=>(f==='all'||!!v.error===(f==='failed'))&&[v.name,v.t,v.file,v.error].some(s=>s?.toLowerCase().includes(q)),
  list=>list.map(v=>`<div class="item truncate">
   <div class="row"><b class="clip">${esc(v.name)}</b><small class="grow clip">${esc(v.t)}</small>
   <small>${esc(v.date)}</small><small class="${v.error?'badText':'good'}">${v.error?'失败':'已保存'}</small></div>
   <div class="hint selectable">${esc(v.file||v.error)}</div></div>`).join(''))
 $('clearH').disabled=!records.length
 on('clearH',()=>ask('清空生成记录？','<p>已导出的图片文件会保留。</p>',async()=>{records=[];await store('records',records)}))
 on('openDir',()=>host('open'))
}
async function prepare(trial,partial){
 const trigger=trial?$('trial'):$('batch')
 if(trigger?.disabled)return
 const controls=[$('batch'),$('trial')].filter(Boolean)
 controls.forEach(el=>el.disabled=true)
 if(trigger)trigger.setAttribute('aria-busy','true')
 try{await review(trial,partial,trigger)}
 finally{
  controls.forEach(el=>el.disabled=false)
  trigger?.removeAttribute('aria-busy')
 }
}
async function review(trial,partial,trigger){
 const revision=stamp
 const layers=aiList(),rows=pairs().filter(r=>trial?r.i===state.idx:!partial||!state.done[r.i])
 if(layers.some(([,l])=>!l.prompt.trim()))throw Error('请先为每个 AI 区域填写提示词')
 let missing=0,seen=new Set()
 for(const r of rows)for(const [,l] of layers){
  const key=keyFor(l,r)
  if(!seen.has(key)&&!await store(key,undefined,'cache'))missing++
  if(!trigger?.isConnected||dlg.open||revision!==stamp)return
  seen.add(key)
 }
 if(missing&&!sys.keys.includes(config.slot)){apiDialog(config.slot,true);return}
 const demoUsed=layers.some(([,l])=>l.src.includes('A')&&state.A[0].id==='a'||l.src.includes('B')&&state.B[0].id==='b')
 const target=`<div class="info truncate"><b>${esc(profile().model)}</b><br>${esc(profile().base)}<br>会发送提示词和所选参考图，可能产生费用。${layers.some(([,l])=>l.mode==='paint')?'区域重绘还会上传整张底图。':''}</div>`
 const msg=`<div class="summary">
 <div><small>导出 PNG</small><b>${rows.length} 张</b></div>
 <div><small>预计生成请求</small><b>${missing} 次</b></div>
 <div><small>输出尺寸</small><b>${outSize(current.c).join(' × ')}</b></div></div>
 ${missing?target:'<div class="info local">可直接在本机导出，无需上传图片或调用 API。</div>'}
 ${demoUsed&&missing?'<p class="notice">包含内置示例素材。要使用自己的图片，请取消并替换素材。</p>':''}
 <p class="truncate selectable">保存到 ${esc(sys.output)}</p><small>同名文件会自动编号，已有文件将保留。</small>`
 const reroll=trial&&layers.length&&!missing
 ask(trial?'确认当前图片':'确认批量任务',msg+(reroll?btn('reroll','用 AI 重新生成当前区域…','link','refresh'):''),()=>run(rows,trial,partial),missing?'确认生成':'直接导出')
 on('reroll',()=>{
  if(!sys.keys.includes(config.slot)){apiDialog(config.slot,true);return}
  ask('重新生成当前区域',`<p>将发送 1 次生成请求，替换这组素材在当前区域的缓存，并导出新图片。</p>${target}`,()=>run(rows,true,false,curAI),'确认生成')
 })
}
async function run(rows,trial,partial,force=-1){
 if(running)return
 running=true;stop=false;let ok=0,errors=[]
 if(!trial&&!partial)state.done={}
 $('tools').inert=true;document.querySelector('header').inert=true;$('side').inert=true;document.querySelector('article').inert=true
 try{
  for(const r of rows){
   if(stop)break
   state.idx=r.i
   $('foot').innerHTML=`<div class="row" role="status"><b class="grow clip">${esc(r.name)}</b><small>正在处理 ${ok+1} / ${rows.length}</small></div><div id="batchMeter" class="taskMeter"></div>${btn('pause','完成当前张后暂停')}`
   const meter=taskProgress($('batchMeter'),rows.length);meter(ok,'正在合成')
   $('pause').focus();on('pause',()=>{stop=true;$('pause').disabled=true;$('pause').textContent='本张完成后暂停…'})
   try{
    const {c}=await compose(r,true,force);meter(ok,'正在保存')
    const file=await host('write',{name:r.name+'_'+T.name,png:raw(c)})
    if(!trial)state.done[r.i]=true
    await record(r,file);ok++;await save();await render()
   }catch(e){errors.push(r.name+' · '+e.message);await record(r,'',e.message);break}finally{meter(ok,'已保存',true)}
  }
 }finally{
  running=false;$('side').inert=false;document.querySelector('article').inert=false;$('tools').inert=false;document.querySelector('header').inert=false
  footer();await preview()
 }
 if(errors.length)modal('任务已暂停',`<p>已导出 ${ok} 张。${esc(errors[0])}</p><p>请检查后继续，已完成的批量任务自动跳过。</p>`)
 else toast(`${stop?'已暂停':'已完成'} · 保存 ${ok} 张 PNG`)
}
function apiDialog(k=config.slot,needed=false){
 const p=config[k]||{base:profiles[k][1],model:profiles[k][2]},has=sys.keys.includes(k)
 const providers=Object.entries(profiles)
 modal('API 设置',`<div class="connections">
 <div class="providers"><small>服务商</small>
 ${providers.map(([slot,[name]])=>`<button id="service-${slot}" aria-pressed="${slot===k}">
 ${ic(({openai:'spark',custom:'set',gemini:'studio',ark:'layers',scai:'work'})[slot])}<span class="clip">${esc(name)}</span></button>`).join('')}
 <p class="hint">密钥由当前 Windows 账户加密保存在本机。</p></div>
 <div class="account"><div class="row"><h2 class="grow">${esc(profiles[k][0])}</h2><small class="${has?'good':''}">${has?'已保存密钥':'未配置密钥'}</small></div>
 ${needed?'<div class="info mt">生成图片需要 API 密钥。请选择支持当前生图模式的模型，填写密钥并保存。</div>':''}
 <label>接口地址</label>${field('base',p.base,'text',k==='scai'?'readonly':'placeholder="https://example.com/v1"')}
 <div class="hint">${k==='gemini'?'自动追加 /models/模型:generateContent':k==='ark'?'可以填写 /api/v3 或完整 /images/generations 地址。支持 Seedream 图片模型和 ep- 接入点。':'纯文生图使用 /images/generations，参考图使用 /images/edits。可填写基础地址。'}</div>
 <label>模型名称或接入点 ID</label>${field('model',p.model)}
 ${k==='scai'?'<div class="hint">模型可先留空，填写密钥后点测试连接。请选支持所需生图模式的模型。</div>':''}
 <label>API Key</label>${field('key','','password',`autocomplete="new-password" placeholder="${has?'已保存，更改地址时需重新填写':'在此粘贴密钥'}"`)}
 ${['custom','scai','openai'].includes(k)?`<label><input type="checkbox" id="alpha" ${p.alpha?'checked':''}> 请求透明背景（仅适用于支持该参数的模型）</label>`:''}
 <div id="probeStatus" role="status" aria-live="polite" class="hint">测试只查询模型列表，不上传图片。实际生图权限和参考图数量限制以模型响应为准。</div>
 <div id="arkList"></div>
 <div class="end">${btn('probe','测试连接','choice')}${has?btn('forget','移除密钥','bare danger'):''}${btn('apiSave','保存并使用','primary')}</div></div></div>`,790)
 const serviceIds=providers.map(([slot])=>'service-'+slot)
 providers.forEach(([slot])=>on('service-'+slot,()=>{if(slot!==k){apiDialog(slot);$('service-'+slot).focus()}}))
 const status=$('probeStatus'),test=$('probe'),hint=status.textContent
 const controls=[...serviceIds,'base','model','key','apiSave','forget','probe'].map($).filter(Boolean)
 const choices=$('arkList')
 for(const id of ['base','model','key'])on(id,()=>{status.className='hint';status.textContent=hint;if(id!=='model')choices.replaceChildren()},'oninput')
 on('probe',async()=>{
  const base=$('base').value.trim().replace(/\/+$/,''),model=$('model').value.trim(),key=$('key').value.trim()
  function show(level,text){
   status.className='probeStatus '+level;status.textContent=text
   if(dlg.open&&status.isConnected)status.scrollIntoView({block:'nearest'})
  }
  if(!base){$('base').focus();return show('bad','请先填写接口地址。')}
  if(!key&&!has){$('key').focus();return show('bad','请先填写 API Key。')}
  $('error').textContent=''
  choices.replaceChildren()
  controls.forEach(el=>el.disabled=true)
  test.textContent='测试中…'
  show('pending','正在查询模型列表，最多等待 12 秒…')
  try{
   const result=await host('probe',{slot:k,base,model,key})
   show(result.level,result.note+'  HTTP '+result.code+' · '+result.ms+' ms')
   if(result.available?.length&&status.isConnected){
    choices.innerHTML='<label>'+(k==='ark'?'账号可见的图片模型':'账号可见的模型 · 包含非生图模型')+'</label>'+select('arkModel',Object.fromEntries([['','选择模型填入上方'],...result.available.map(id=>[id,id])]),model)
    labelControls(choices);on('arkModel',e=>{if(e.target.value){$('model').value=e.target.value;$('model').dispatchEvent(new Event('input'))}},'onchange')
   }
  }catch(err){show('bad',err.message)}
  finally{controls.forEach(el=>el.disabled=false);test.textContent='测试连接'}
 })
 on('forget',async()=>{await host('forget',{slot:k});sys.keys=sys.keys.filter(s=>s!==k);render();apiDialog(k)})
 on('apiSave',async()=>{
  const base=$('base').value.trim().replace(/\/+$/,''),model=$('model').value.trim(),key=$('key').value.trim()
  if(!base||!model){$(!base?'base':'model').focus();return fail(Error(!base?'请填写接口地址':'请填写模型名称'))}
  if(k==='ark'&&/seedance/i.test(model))throw Error('Seedance 是视频模型，请填写 Seedream 模型或图片接入点 ID。')
  await host('key',{slot:k,base,key});sys.keys=[...new Set([...sys.keys,k])]
  config[k]={base,model,vision:config[k]?.base===base?config[k]?.vision:'',alpha:!!$('alpha')?.checked};config.slot=k;await store('config',config)
  closeDlg()
  if($('certificate').hidden)await render()
  else changed(true)
  toast('设置已保存')
 })
}
function help(){
 modal('使用帮助',`<div class="info">点击画布中的姓名即可修改，按 Enter 确认，按 Esc 取消。也可以直接在右侧输入姓名。确认画布后点击「导出预览」，即可在本机保存 PNG。</div>
 <h3>查看细节与对比底图</h3><p>点击素材右上角的双箭头查看原图。画布下方的对比按钮切换底图，最右侧的按钮进入专注模式。按 Esc 可逐步退出。</p>\n <h3>同一张合照，换多个名字</h3><p>点击「导入名单」，勾选「固定首张 A 和 B，只替换姓名」，每行填写一个名字。应用后检查配对清单，再批量导出。</p>
 <h3>每组素材一张成品</h3><p>点击 A 下方的文件夹导入主体素材，点击 B 的缩略图选择另一组参考图。选择「固定 B · 遍历 A」，默认按 A 的文件名填写姓名。重新导入 A 会重置名单。</p>
 <h3>先试一张，再批量生成</h3><p>「导出试排」只保存素材位置。要合成人物，请在左下角「API」里测试并保存密钥，点击「试生成一张」。确认窗口会显示预计请求次数。批量任务可在当前张完成后暂停。</p>
 <h3>更换底图与输出尺寸</h3><p>点击模板名旁的加号导入底图，拖动图层调整位置，拖动右下角调整大小。独立贴图只上传所选素材，区域重绘还会上传底图。4K 输出按原比例将长边提升到至少 4096 像素。</p>
  <div class="row">${btn('clearCache','清空 AI 缓存','bare danger')}</div>`,560)

 on('clearCache',()=>ask('清除 AI 缓存？','<p>已导出的图片不会删除。再次生成可能产生费用。</p>',async()=>{await clearTable('cache');changed(true)}))
}
async function start(){
 await initDB()
 sys=await host('init');config=await store('config')||{slot:'openai'}
 templates=await store('templates')||[];records=await store('records')||[]
 state=await store('state')
 if(!state)state={...example(),t:emptySheet()}
 T=state.t
 for(const el of document.querySelectorAll('[data-i]'))el.insertAdjacentHTML('afterbegin',ic(el.dataset.i))
 on('home',()=>{
  if($('certificate').hidden){freeStudioView.leave();return}
  if(edit){edit=false;render()}$('side').scrollTop=0
 })
 on('queue',()=>{freeStudioView.leave();pairList()})
 on('lib',()=>{freeStudioView.leave();library()})
 on('history',historyDialog);on('guide',()=>$('certificate').hidden?freeStudioView.help():help());on('api',()=>apiDialog());on('closeDialog',closeDlg)
 function theme(light){
  document.body.classList.toggle('light',light)
  $('theme').innerHTML=ic(light?'moon':'sun')+(light?'深色':'浅色')
  $('theme').title=light?'切换为深色主题':'切换为浅色主题'
 }
 theme(await store('theme')==='light')
 on('theme',()=>{const light=!document.body.classList.contains('light');theme(light);store('theme',light?'light':'dark')})
 window.onkeydown=e=>{
  if(e.key!=='Escape'||dlg.open||e.isComposing||e.target.classList?.contains('inlineName'))return
  if($('original'))compare(false)
  else if(document.body.classList.contains('focusMode'))fullView(false)
 }
 window.onresize=resize
 try{await render()}catch(e){toast('证书草稿载入失败，可从模板库重新导入。')}
}
const ready=start()
