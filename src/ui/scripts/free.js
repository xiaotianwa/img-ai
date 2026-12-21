'use strict'
// This workspace never passes references through the certificate compositor.
const freeStudioView=(()=>{
 const root=$('freeStudio'),certificate=$('certificate')
 const pictures=[],results=[]
 let stopping=false,ratioPicked=false
 const ratios=['1:1','4:3','3:4','3:2','2:3','16:9','9:16','4:5','5:4','21:9']
 const ratioOf=r=>{const [a,b]=r.split(':');return a/b}
 const nearest=(list,r)=>list.reduce((a,b)=>Math.abs(Math.log(ratioOf(a)/r))<=Math.abs(Math.log(ratioOf(b)/r))?a:b)
 const dimensions=(ratio,edge)=>[Math.max(1,Math.round(edge*Math.min(1,ratio))),Math.max(1,Math.round(edge/Math.max(1,ratio)))]
 function options(){
  const ratio=$('freeRatio').value,res=$('freeRes').value,total=Number($('freeTotal').value)
  const first=pictures[0],r=ratio==='source'?(first?first.width/first.height:1):ratioOf(ratio)
  const edge=parseInt(res)*1024||0,model=creative.current().model||''
  const target=edge?dimensions(r,edge):null
  let size='',aspect='',tier='',request='',upscale=false
  if(config.slot==='gemini'){
   aspect=nearest(ratios,r)
   tier=edge&&!/gemini-2/i.test(model)?res:''
   request=aspect+' · '+(tier||'默认分辨率')
   upscale=!tier&&edge>1024
  }else if(config.slot==='ark'){
   const large=/seedream-4[.-][05]/i.test(model)
   const flash=/seedream-5[.-]0-(flash|pro)/i.test(model)
   const lite=/seedream-5[.-]0-lite/i.test(model)
   const latest=/seedream-5[.-]5/i.test(model)
   const max=large?4096:lite?3072:latest?2880:2048
   const minPixels=lite||/seedream-4[.-]5/i.test(model)?2048**2:1280*720
   const ratio=clamp(r,1/16,16)
   const pixels=clamp(edge?edge**2/Math.max(ratio,1/ratio):2048**2,minPixels,max**2)
   const dims=[Math.sqrt(pixels*ratio),Math.sqrt(pixels/ratio)].map(v=>Math.max(16,16*Math.round(v/16)))
   const short=ratio>=1?1:0
   while(dims[0]*dims[1]<minPixels||dims[1-short]>16*dims[short])dims[short]+=16
   while(dims[0]*dims[1]>max**2)dims[1-short]-=16
   if(!large&&!flash&&!lite&&!latest){
    size='2K';request='2K 档 · 提示词指定比例';upscale=edge>2048
   }else{
    size=dims.join('x');request=dims.join(' × ');upscale=edge>Math.max(...dims)
   }
  }else{
   let dims={'1:1':[1024,1024],'3:2':[1536,1024],'2:3':[1024,1536]}[nearest(['1:1','3:2','2:3'],r)]
   if(/gpt-image-2(?:[.-]|$)/i.test(model)){
    const rr=clamp(r,1/3,3),stretch=Math.max(rr,1/rr)
    const long=clamp(edge||Math.max(...dims),Math.sqrt(655360*stretch),Math.min(3840,Math.sqrt(8294400*stretch)))
    dims=dimensions(rr,long).map(n=>16*Math.round(n/16))
    const short=rr>=1?1:0
    if(dims[0]*dims[1]>8294400)dims[short]-=16
    if(dims[0]*dims[1]<655360||dims[1-short]>dims[short]*3)dims[short]+=16
   }
   size=dims.join('x');request=dims.join(' × ');upscale=edge>Math.max(...dims)
  }
  const label=ratio==='source'?'原图比例'+(first?`（图 1 · ${first.width} × ${first.height}）`:''):ratio
  const output=target?target.join(' × ')+' px':'随模型返回尺寸'
  const detail=`请求 ${request}${upscale?' · 本地放大':''}`
  return {r,label,output,detail,edge,total,size,aspect,tier,res}
 }
 function settings(){
  const count=pictures.length,ratio=$('freeRatio'),source=ratio.options[0]
  if(!count&&ratio.value==='source')ratio.value='1:1'
  if(count&&source.disabled&&ratio.value==='1:1'&&!ratioPicked)ratio.value='source'
  source.disabled=source.hidden=!count
  const plan=options()
  $('freeDims').textContent=plan.output
  $('freeCanvas').style.setProperty('--frameRatio',plan.r)
  $('freeMode').textContent=count?'参考图生图':'纯文生图'
  creative.paint();$('freeModel').textContent=plan.detail
  $('freeSummary').textContent=(count?`${count} 张参考图`:'纯文生图')+` · 生成 ${plan.total} 张 · ${plan.total} 次请求`
  if(!busy)$('freeGenerate').innerHTML=ic('spark')+`生成 ${plan.total} 张`
 }

 let last=null,showResult=false,busy=false
 function leave(){
  if(root.hidden)return
  root.hidden=true;certificate.hidden=false
  $('free').removeAttribute('aria-current');$('home').setAttribute('aria-current','page')
  resize()
 }
 function enter(){
  if(!root.hidden||running)return
  if(!root.childElementCount)mount()
  root.hidden=false;certificate.hidden=true
  $('home').removeAttribute('aria-current');$('free').setAttribute('aria-current','page')
  connection();draw()
 }
 function help(){
  modal('自由生图',`<div class="info">直接输入画面描述即可纯文生图。添加图片后自动切换到参考图生图，清空图片即可切回。可一次生成 1 到 8 张，每张会独立请求并保存。</div>
  <h3>纯文生图</h3><p>写下主体、环境、光线和画风，选择比例、分辨率和数量。默认比例为 1∶1。只发送文字和生成设置。</p>
  <h3>一张图片</h3><p>描述要保留和修改的部分，例如“保留发型和服饰，改成柔和的水彩肖像，加上春天的花园背景”。</p>
  <h3>多张图片</h3><p>用「图 1」「图 2」指定参考内容，或在每张图旁写上用途。调整排序后请核对描述中的编号。所有图片会按当前顺序发给同一个模型。</p>
  <h3>画幅和分辨率</h3><p>原图比例跟随图 1，改变排序会同步更新。1K、2K、4K 分别对应长边 1024、2048、4096 像素。模型返回比例不符时居中裁切，分辨率不足时本地放大。选择自动时不指定导出长边。</p>
  <h3>成品和隐私</h3><p>只有确认生成后才会发送参考图、用途和描述。成品会自动保存到输出目录，路径可在「记录」查看。关闭应用会清空本页草稿。</p>`)
 }
 function mount(){
  root.innerHTML=`<div class="row freeBar"><strong>图合</strong><span class="slash">/</span><b>自由生图</b><small id="freeMode"></small>
   <div class="grow"></div><button id="freeStop" hidden>完成当前张后停止</button>${btn('freeApi','','bare','gear')}${btn('freeDir','打开成品目录','','folder')}</div>
   <article>
    <div class="freeCanvas" id="freeCanvas"></div>
    <div id="freeProgress" class="taskMeter" hidden role="status"></div>
    <div class="row freeStrip" id="freeStrip"></div>
    <div class="prompt-wrap freeComposer">
     <div class="row prompt-head">${ic('spark')}<label for="freePrompt" class="grow">画面描述</label>${btn('openAtlas','提示词图库','link','grid')}<button id="pickStyle" class="link">${ic('brush')}<span>选择风格</span></button>${btn('reversePrompt','反推提示词','link','image')}${btn('freeExample','示例','link','edit')}</div>
     <textarea id="freePrompt" rows="3" placeholder="图 1 参考人物，图 2 参考服饰，图 3 参考场景。描述你希望看到的画面…"></textarea>
     <div class="row"><small class="grow" id="freeSummary"></small>${btn('freeGenerate','生成一张','primary','spark')}</div>
    </div>
   </article>
   <div class="panel">
    <aside>
     <section><div class="row sub"><h2 class="grow">参考图 <small id="freeCount"></small></h2>${btn('freeClear','清空','link')}</div>
     <div class="row">${btn('freeAdd','添加图片','choice grow','plus')}${btn('freeAB','添加当前 A / B','','layers')}</div>
     <div id="freeList"></div></section>
    </aside>
    <footer><div class="row"><b class="grow">生成设置</b><small>PNG · 自动保存</small></div>
    <button id="pickModel" class="row">${ic('spark')}<small>生图模型</small><span class="grow clip"></span>${ic('down')}</button>
    <div class="freeOptions">
     <label>画面比例${select('freeRatio',{source:'原图比例 · 图 1',...Object.fromEntries(ratios.map(r=>[r,r]))},'source')}</label>
     <label>分辨率${select('freeRes',{auto:'自动','1K':'1K','2K':'2K','4K':'4K'},'auto')}</label>
     <label>数量${select('freeTotal',Object.fromEntries(Array.from({length:8},(_,i)=>[i+1,(i+1)+' 张'])),1)}</label>
    </div>
    <div class="row freeOutput"><small class="grow">输出尺寸</small><b id="freeDims"></b></div>
    <div id="freeModel" class="hint truncate"></div>
    <button id="freePath" class="bare" title="更换输出目录">${ic('folder')}<span class="clip"></span></button>
    <div id="freeNote" role="status" aria-live="polite"></div></footer>
   </div>`
  for(const id of ['freeRes','freeTotal'])on(id,settings,'onchange')
  on('freeRatio',()=>{ratioPicked=$('freeRatio').value!=='source';settings()},'onchange')
  on('openAtlas',creative.atlas);on('pickStyle',creative.stylePicker)
  on('pickModel',()=>creative.models())
  on('reversePrompt',()=>creative.reverse(pictures))
  on('freeAdd',choose)
  document.addEventListener('paste',e=>{
   if(root.hidden||dlg.open||busy)return
   const files=Array.from(e.clipboardData?.files||[]).filter(f=>['image/png','image/jpeg','image/webp'].includes(f.type))
   if(files.length){e.preventDefault();addFiles(files)}
  })
  on('freeAB',async()=>{
   const {a,b}=pairs()[state.idx]
   await add([{name:a.name,url:await inputURL(a)},{name:b.name,url:await inputURL(b)}])
  })
  on('freeClear',()=>ask('清空参考图？','<p>会清空当前参考图和用途说明，原文件与已保存的成品不受影响。</p>',()=>{
   pictures.splice(0).forEach(dispose);reordered()
  },'清空'))
  on('freeGenerate',reviewFree)
  on('freeApi',()=>apiDialog())
  on('freeDir',()=>host('open'))
  on('freePath',async()=>{
   const output=await host('folder')
   if(sys.output!==output){
    sys.output=output;footer()
   }
   connection()
  })
  on('freeExample',()=>{
   const prompt=$('freePrompt')
   const apply=()=>{
    prompt.value=!pictures.length?'暮色中的海边小镇，白色灯塔亮起第一束灯光，远处有一艘帆船。薄雾中透出橘粉色晚霞，细腻的水彩插画，宁静温暖。':
     pictures.length===1?'保留图 1 中人物的五官、发型和服装，画一张柔和的水彩肖像，背景是傍晚的花园。':
     '保留图 1 和图 2 中两个角色各自的发型、服装与配饰。让他们侧身相拥，微笑看镜头。'+(pictures.length>=3?'参考图 3 的场景和光线。':'')+'温柔细腻的日系插画，浅粉色调。'
    prompt.focus()
   }
   if(prompt.value.trim())ask('替换画面描述？','<p>示例会替换当前输入的内容。</p>',apply,'替换')
   else apply()
  })
 }
 function connection(){
  if(root.hidden)return
  const has=sys.keys.includes(config.slot)
  $('freeApi').innerHTML=ic('gear')+esc(profiles[config.slot][0])+' · '+(has?'已保存密钥':'配置 API')
  settings()
  $('freePath').querySelector('span').textContent=sys.output
  $('freePath').title='更换输出目录 · '+sys.output
 }
 function note(text='',error=false){
  $('freeNote').classList.toggle('badText',error)
  $('freeNote').textContent=text
 }
 function lock(value){
  busy=value
  for(const el of root.querySelectorAll('article,.panel,#freeApi,#freeDir'))el.inert=value
  document.querySelector('header').inert=value
  if(value)$('freeGenerate').textContent='请稍候…'
  else settings()
 }
 function dispose(p){if(p.url.startsWith('blob:'))URL.revokeObjectURL(p.url)}
 function addFiles(files){return add(files.map(f=>({name:f.name,url:URL.createObjectURL(f)})))}
 function choose(){pick(types,addFiles,true)}
 async function add(items){
  if(busy){items.forEach(dispose);return}
  lock(true);note('正在读取参考图…')
  try{
   for(const item of items){
    const im=await picture(item.url)
    checkSize(im);item.role='';item.width=im.width;item.height=im.height
   }
   $('freeProgress').hidden=true;pictures.push(...items)
   showResult=false;note();draw()
   $('freeList').lastElementChild?.scrollIntoView({block:'nearest'})
  }catch(e){items.forEach(dispose);note('无法添加图片。'+e.message,true)}
  finally{lock(false)}
 }
 function draw(){
  const count=pictures.length
  $('freeClear').disabled=!count
  $('reversePrompt').disabled=!count;$('reversePrompt').title=count?'选择一张图分析':'请先添加一张参考图'
  $('freeCount').textContent=count||'可选'
  $('freePrompt').placeholder=count?'图 1 参考人物，图 2 参考服饰，图 3 参考场景。描述你希望看到的画面…':'描述你想生成的画面，例如清晨的森林小屋，薄雾穿过松林，温暖的手绘插画…'
  settings()
  $('freeList').innerHTML=pictures.map((p,i)=>`<div class="freeItem">
   <button id="frView${i}" class="refThumb" aria-label="查看图 ${i+1}"><img alt=""></button>
   <div class="grow"><div class="row"><b>图 ${i+1}</b><span class="grow clip" title="${esc(p.name)}">${esc(p.name)}</span>
   ${iconButton('frUp'+i,'上移图 '+(i+1),'arrow')}${iconButton('frDown'+i,'下移图 '+(i+1),'arrow')}${iconButton('frDel'+i,'移除图 '+(i+1),'close')}</div>
   ${field('frRole'+i,p.role,'text',`aria-label="图 ${i+1} 的用途" placeholder="用途（可选，如人物或场景）"`)}</div>
   </div>`).join('')+`<p class="hint">支持多选或 Ctrl + V 粘贴 PNG、JPG、WebP。参考图数量上限取决于模型。</p>`
  pictures.forEach((p,i)=>{
   $('frView'+i).firstElementChild.src=p.url
   on('frView'+i,()=>inspect(p.url,p.name))
   on('frRole'+i,e=>p.role=e.target.value,'oninput')
   on('frDel'+i,()=>{pictures.splice(i,1);dispose(p);reordered()})
   for(const [direction,delta] of [['Up',-1],['Down',1]]){
    const j=i+delta,button=$('fr'+direction+i)
    button.disabled=j<0||j>=count
    button.onclick=()=>{
     ;[pictures[i],pictures[j]]=[pictures[j],pictures[i]]
     reordered()
     $('frRole'+j).focus()
    }
   }
  })
  drawCanvas()
 }
 function reordered(){
  $('freeProgress').hidden=true;showResult=!pictures.length&&!!last
  draw();note(pictures.length?'图片编号已更新，请核对画面描述。':'已切换到纯文生图，请核对画面描述。')
 }
 function drawCanvas(){
  const stage=$('freeCanvas'),strip=$('freeStrip')
  stage.replaceChildren()
  strip.innerHTML=`<small class="grow">${showResult?'成品 '+results.length+' 张 · '+last.width+' × '+last.height+' · '+last.action:pictures.length?'参考图预览':'画幅预览'}</small>`
  if(last&&pictures.length){
   strip.innerHTML+=btn('freeSwitch',showResult?'查看参考图':'查看上次成品','link','compare')
   on('freeSwitch',()=>{showResult=!showResult;drawCanvas()})
  }
  if(last?.unsaved){
   strip.insertAdjacentHTML('beforeend',btn('freeRetry','重新保存','','save'))
   on('freeRetry',async()=>{lock(true);try{await saveResult()}finally{lock(false)}})
  }
  const list=showResult?results:pictures
  if(!list.length){
   stage.innerHTML=`<div class="textStage">
    <button id="writePrompt" aria-label="输入画面描述">${ic('spark')}<b>纯文生图</b><small>在下方描述画面，即可生成图片</small></button>
   </div>`
   on('writePrompt',()=>$('freePrompt').focus());return
  }
  const grid=document.createElement('div')
  grid.className='freeGrid'
  grid.style.setProperty('--cols',Math.min(3,Math.ceil(Math.sqrt(list.length))))
  grid.style.setProperty('--rows',list.length<=3?1:2)
  if(list.length===3)grid.style.setProperty('--cols',3)
  stage.append(grid)
  list.forEach((p,i)=>{
   const button=document.createElement('button'),img=new Image()
   img.src=p.url;img.alt=showResult?'生成结果':'图 '+(i+1)+' · '+p.name
   button.onclick=()=>inspect(p.url,p.name)
   button.append(img)
   if(!showResult||list.length>1)button.insertAdjacentHTML('beforeend',`<span>${showResult?'成品':'图'} ${i+1}</span>`)
   grid.append(button)
  })
 }


 function reviewFree(){
  if(busy)return
  const description=$('freePrompt').value.trim()
  if(!description){note('请填写画面描述。',true);$('freePrompt').focus();return}
  if(!sys.keys.includes(config.slot)){apiDialog(config.slot,true);return}
  const roles=pictures.map((p,i)=>p.role.trim()?`图 ${i+1}：${p.role.trim()}`:'').filter(Boolean)
  const plan=options(),p=creative.current()
  const ratio=pictures.length&&$('freeRatio').value==='source'?pictures[0].width+':'+pictures[0].height:$('freeRatio').value
  const prompt=[...roles,description,...(creative.instruction()?[creative.instruction()]:[]),`请生成一张完整图片，按宽高比 ${ratio} 构图，主体留在画面中心安全区域。`].join('\n')
  ask('确认自由生图',`<div class="info truncate">${pictures.length?pictures.length+' 张参考图和描述将发送至':'纯文生图，仅将描述和生成设置发送至'} ${esc(p.base)}。使用 ${esc(p.model)} 逐张生成，共 ${plan.total} 次请求，每次可能计费。</div>
   <h3>${plan.label} · ${plan.output} · ${plan.total} 张</h3>
   <p class="hint">${plan.detail}。返回比例不符时会居中裁切，按需等比缩放。放大无法补回原始细节。</p>
   <p class="freeReview">${esc(prompt)}</p><small class="truncate">保存到 ${esc(sys.output)}</small>
   ${last?.unsaved?'<p class="badText">上次成品还未保存，继续生成将替换它。</p>':''}`,()=>generateFree(prompt,plan),'确认生成')
 }
 async function saveResult(){
  try{
   const file=await host('write',{name:last.name,png:last.bytes})
   last.unsaved=false;delete last.bytes
   note('已保存到 '+file)
   try{await record(last,file,'',`自由生图 · ${last.count?last.count+' 张参考':'纯文生图'} · ${last.width} × ${last.height} · ${last.action}`)}
   catch(e){note('图片已保存，记录写入失败。'+e.message,true)}
  }catch(e){note('已生成，保存失败。请检查输出目录，再点「重新保存」。'+e.message,true)}
  drawCanvas()
 }
 async function renderOutput(result,plan){
  const im=await picture(png(result))
  checkSize(im)
  const w=im.width,h=im.height
  const cropW=Math.min(w,h*plan.r),cropH=Math.min(h,w/plan.r)
  const [width,height]=dimensions(plan.r,plan.edge||Math.round(Math.max(cropW,cropH)))
  const c=canvas(width,height),ctx=c.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(im,(w-cropW)/2,(h-cropH)/2,cropW,cropH,0,0,width,height)
  const action=[Math.abs(w-cropW)>.5||Math.abs(h-cropH)>.5?'居中裁切':'',width>cropW+.5?'本地放大':width<cropW-.5?'缩小':''].filter(Boolean).join('、')||'原尺寸'
  const blob=await new Promise(ok=>c.toBlob(ok,'image/png'))
  if(!blob)throw Error('无法编码成品，请降低分辨率。')
  c.width=c.height=1
  const bytes=(await fileURL(blob)).split(',')[1]
  return {width,height,bytes,action,url:URL.createObjectURL(blob),count:pictures.length,unsaved:true,
   name:!pictures.length?'纯文生图_'+new Date().toISOString().replace(/\D/g,'').slice(0,17):'自由生图_'+pictures[0].name.replace(/\.(png|jpe?g|webp)$/i,'')}
 }
 async function generateFree(prompt,plan){
  if(busy)return
  lock(true);stopping=false
  const stopButton=$('freeStop')
  stopButton.hidden=plan.total===1;stopButton.disabled=false
  stopButton.onclick=()=>{stopping=true;stopButton.disabled=true;note('正在完成当前一张，随后停止。')}
  let done=0
  const progress=taskProgress($('freeProgress'),plan.total);progress(0,'准备素材')
  try{
   const p=creative.current(),images=[]
   let length=0
   for(const item of pictures){
    note(`正在准备参考图 ${images.length+1} / ${pictures.length}…`)
    const data=await referencePNG(item.url)
    length+=data.length
    if(length>96*1024*1024)throw Error('参考图编码后超过 96 MB，请减少图片数量或缩小图片。')
    images.push(data)
    if(stopping)break
   }
   while(done<plan.total&&!stopping){
    note(`正在生成第 ${done+1} / ${plan.total} 张，请保持窗口打开…`)
    const {size,aspect,tier}=plan
    progress(done,`模型正在生成第 ${done+1} 张`)
    const result=await host('ai',{slot:config.slot,base:p.base,model:p.model,images,prompt,mask:'',alpha:'no',size,aspect,tier})
    progress(done,'处理画面尺寸')
    const item=await renderOutput(result,plan)
    if(!done)results.splice(0).forEach(dispose)
    results.push(item);last=item;showResult=true
    progress(done,'保存 PNG');await saveResult()
    if(last.unsaved)return
    done++
   }
   if(stopping&&done<plan.total)note(`已停止，已保存 ${done} / ${plan.total} 张。`)
   else if(done>1)note(`已保存全部 ${done} 张，可点击成品查看大图。`)
  }catch(e){note(`已保存 ${done} / ${plan.total} 张，任务停止。`+e.message,true)}
  finally{
   progress(done,done===plan.total?'已完成':stopping?'已停止':'生成中断',true)
   stopButton.hidden=true;lock(false)
  }
 }
 ready.then(()=>{on('free',enter);enter()})
 dlg.addEventListener('close',connection)
 return {leave,help}
})()
