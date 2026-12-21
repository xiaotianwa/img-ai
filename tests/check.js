(async()=>{
 const report=[],sleep=n=>new Promise(ok=>setTimeout(ok,n))
 const assert=(x,t)=>{if(!x)throw Error(t);report.push('OK '+t)}
 try{
  await ready
  await onboardingReady
  assert(dlg.open&&$('welcomeNext')&&!(await store('onboarding')),'first launch onboarding opens')
  await host('snap',{n:'onboarding'})
  for(let i=0;i<3;i++)$('welcomeNext').click()
  assert($('dialogTitle').textContent.includes('费用')&&$('modal').textContent.includes('4096'),'onboarding explains data fees and 4K')
  await $('welcomeNext').onclick()
  assert(!dlg.open&&(await store('onboarding')).status==='completed','onboarding completion persisted')
  assert(!await onboarding.auto()&&!dlg.open,'onboarding hidden after completion')
  $('guide').click();assert(dlg.open&&$('welcomeNext'),'help reopens onboarding')
  await $('welcomeSkip').onclick()
  assert(!dlg.open&&(await store('onboarding')).status==='skipped'&&!await onboarding.auto(),'skip onboarding persists')
  $('guide').click()
  await $('welcomeDetails').onclick()
  assert($('dialogTitle').textContent==='自由生图'&&$('modal').textContent.includes('纯文生图'),'onboarding links detailed help')
  closeDlg()
  await host('testWindow',{width:1000,height:700})
  $('guide').click()
  await sleep(150)
  const next=$('welcomeNext').getBoundingClientRect()
  await host('snap',{n:'onboarding-small'})
  assert(next.width>=43.9&&next.height>=43.9,'small window onboarding actions remain accessible '+JSON.stringify({w:next.width,h:next.height,sh:dlg.scrollHeight,ch:dlg.clientHeight}))
  await $('welcomeSkip').onclick()
  await host('testWindow',{width:1360,height:900})
  await sleep(170)
  const brand=document.querySelector('.brand img')
  await brand.decode()
  assert(brand.naturalWidth===256&&brand.naturalHeight===256&&/^\d+\.\d+\.\d+$/.test(sys.version),'version and app icon loaded')
  assert(!Object.hasOwn(profiles,'jimeng'),'cancelled Jimeng channel absent')
  assert(!$('freeStudio').hidden&&$('certificate').hidden&&$('writePrompt')&&!$('freePrompt').value,'open fresh canvas')
  const outputLabel=$('freePath').querySelector('span'),outputText=outputLabel.textContent
  outputLabel.textContent='图片 / 图合成品'
  await host('snap',{n:'start'})
  outputLabel.textContent=outputText
  $('openAtlas').click();await sleep(380)
  assert($('atlasList').children.length===191&&$('atlasCat').options.length===32&&document.querySelector('.atlasPreview').naturalWidth,'gallery entries with bundled preview')
  assert($('case47').offsetHeight>135&&$('case47').querySelector('b').offsetHeight>10,'gallery tile and title visible')
  await host('snap',{n:'atlas'})
  assert(promptAtlas.every(x=>/[一-龥]/.test(x.title)&&/[一-龥]/.test(x.text)&&x.original&&$('case'+x.id).querySelector('img').getAttribute('src')===x.pic)&&new Set(promptAtlas.map(x=>x.pic)).size===191,'localized gallery and preview mapping')
  for(let i=0;i<191;i+=6)await Promise.all(promptAtlas.slice(i,i+6).map(async x=>{
   const img=new Image();img.src=x.pic;await img.decode()
   if(!img.naturalWidth)throw Error('missing '+x.id)
   img.removeAttribute('src')
  }))
  assert(true,'decoded every local case preview')
  $('atlasZoom').click()
  assert(document.querySelector('.sampleViewer[open] img').src===document.querySelector('.atlasPreview').src,'zoom preview')
  document.querySelector('.sampleViewer[open] button').click()
  $('atlasText').value='草稿';$('atlasText').dispatchEvent(new Event('input'))
  $('case6').click();$('case47').click()
  assert($('atlasText').value==='草稿','gallery draft retained')
  $('atlasQuery').value='#101';$('atlasQuery').dispatchEvent(new Event('input'))
  $('atlasSource').click()
  assert(document.querySelector('.sampleViewer[open] article').innerText.includes('winter')&&$('atlasText').value.includes('棋盘')&&$('atlasList').children.length===1,'source and Chinese draft')
  document.querySelector('.sampleViewer[open] button').click()
  $('atlasQuery').value='水彩';$('atlasQuery').dispatchEvent(new Event('input'))
  assert($('atlasList').children.length>0&&$('atlasList').children.length<191,'filter gallery')
  $('atlasUse').click();assert($('freePrompt').value.length>40,'apply gallery')
  $('freePrompt').value='';$('pickStyle').click();await sleep(200);await host('snap',{n:'style'})
  assert($('look12').getBoundingClientRect().bottom<=dlg.getBoundingClientRect().bottom,'style grid fits')
  const photos=[...document.querySelectorAll('.styleGrid img,#look0 img')]
  await Promise.all(photos.map(x=>x.decode()))
  assert(photos.length===13&&new Set(photos.map(img=>img.src)).size===13,'all style images loaded')
  $('zoom10').click()
  assert(document.querySelector('.sampleViewer[open] img').src.endsWith('clay.jpg')&&!creative.instruction(),'style zoom preserves selection')
  document.querySelector('.sampleViewer[open] button').click()
  $('look3').click();assert(creative.instruction().includes('湿画法'),'style chosen')
  $('pickStyle').click();$('look0').click()
  $('home').click()
  library();assert(!$('use0')&&!$('clearTemplates'),'no builtins');closeDlg()
  templates=[{...demo(),id:'my1'},{...demo(),id:'my2'}];T=templates[0];library()
  $('del1').click();await $('ok').onclick()
  assert(templates.length===1,'single template delete')
  $('clearTemplates').click();$('cancel').click();assert(templates.length===1,'cancel deletion')
  library();$('clearTemplates').click();await $('ok').onclick()
  assert(!(await store('templates')).length&&T.id==='blank'&&!$('use0'),'clear all and blank')
  closeDlg()
  function chooseOutput(ratio,res,total){
   $('freeRatio').value=ratio;$('freeRes').value=res;$('freeTotal').value=total
   $('freeTotal').dispatchEvent(new Event('change'))
  }
  state=example();T=state.t;config={slot:'openai'};await clearTable('cache');await render();await sleep(470)
  await host('snap',{n:'preview'})
  assert(current.sample&&current.c.width===1600,'initial demo')
  await host('write',{name:'示例',png:raw(current.c)})
  const initial=$('prompt').value
  $('expand').click();$('longPrompt').value='test';$('cancel').click()
  assert(!dlg.open&&$('prompt').value===initial,'prompt cancel')
  $('expand').click();$('longPrompt').value='test';$('applyPrompt').click()
  assert($('prompt').value==='test'&&T.layers[0].prompt==='test','expanded prompt apply')
  $('prompt').value=initial;$('prompt').dispatchEvent(new Event('input'))
  $('edit').click();await sleep(200);await host('snap',{n:'editor'})
  $('guide').click();$('closeDialog').click()
  assert(!dlg.open&&$('x').type==='number'&&$('x').value!=='','editor dialog close')
  $('addText').click();assert(T.layers.length===3,'editor add');$('undo').click()
  assert(T.layers.length===2,'editor cancel')
  assert(parseNames('姓名\n布丁\n小星').join()==='布丁,小星','CSV')
  const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
  const names=await host('sheetTest',{
   'xl/workbook.xml':'<workbook xmlns="'+ns+'" xmlns:r="urn:r"><sheets><sheet r:id="id1"/></sheets></workbook>',
   'xl/_rels/workbook.xml.rels':'<Relationships><Relationship Id="id1" Target="worksheets/sheet1.xml"/></Relationships>',
   'xl/sharedStrings.xml':'<sst xmlns="'+ns+'"><si><t>姓名</t></si><si><t>布丁</t></si></sst>',
   'xl/worksheets/sheet1.xml':'<worksheet xmlns="'+ns+'"><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c></row><row r="2"><c r="A2" t="s"><v>1</v></c></row><row r="4"><c r="A4" t="inlineStr"><is><t>小星</t></is></c></row></sheetData></worksheet>'})
  assert(cleanNames(names).join()==='布丁,,小星','XLSX preserves rows')
  let im=await picture(avatars[0]),c=canvas(360,400);c.getContext('2d').drawImage(im,0,0)
  const file=async n=>new File([await new Promise(ok=>c.toBlob(ok))],n+'.png',{type:'image/png'})
  await refs('A',await Promise.all([10,1,2].map(file)))
  await refs('B',await Promise.all([1,2].map(file)))
  assert(pairs().map(r=>r.name).join()==='1,2,10','natural files')
  state.pair='seq';assert(pairs().length===2,'seq')
  state.pair='cycle';assert(pairs()[2].b.name==='1','cycle')
  state.pair='random';reshuffle();assert(pairs().every(r=>r.b),'random')
  state.pair='fixed'
  const base='http://127.0.0.1:18763/v1'
  const probe=(args={})=>host('probe',{slot:'custom',base,model:'test',key:'test',...args})
  const timeout=probe({base:base.replace('v1','slow')}).then(()=>false,e=>e.message.includes('超时'))
  for(let slot of ['gemini','ark','custom','openai']){
   assert((await probe({slot})).level==='ok',slot+' probe before saving')
   await host('key',{slot,base,key:'test'})
   assert((await probe({slot,key:''})).level==='ok',slot+' saved key probe')
   config.slot=slot;config[slot]={model:'test',base}
   const {placeholder}=await compose(pairs()[0],true)
   assert(!placeholder,slot+' local API')
  }
  state.names=['新姓名']
  assert(!(await compose(pairs()[0])).placeholder,'rename uses cache')
  T.layers[0].mode='paint';let layer=await compose(pairs()[0],true)
  assert(!layer.placeholder,'mask')
  const bg=await picture(T.bg),reference=canvas(bg.width,bg.height)
  reference.getContext('2d').drawImage(bg,0,0)
  const px=reference.getContext('2d').getImageData(0,0,bg.width,bg.height).data
  const got=layer.c.getContext('2d').getImageData(0,0,bg.width,bg.height).data
  for(let y=0;y<bg.height;y++)for(let x=0;x<bg.width;x++){
   if(T.layers.some(l=>x>=Math.round(l.x*bg.width)&&x<Math.round(l.x*bg.width)+Math.round(l.w*bg.width)&&y>=Math.round(l.y*bg.height)&&y<Math.round(l.y*bg.height)+Math.round(l.h*bg.height)))continue
   for(let j=(y*bg.width+x)*4,k=j+4;j<k;j++)if(px[j]!==got[j])throw Error('background mismatch')
  }
  assert(true,'background pixel comparison')
  assert((await probe({base:base+'/images/edits'})).level==='ok','normalize edit endpoint')
  assert((await probe({base:base+'/images/generations'})).level==='ok','normalize generation endpoint')
  const ark=await probe({slot:'ark',base:base+'/images/generations',model:'ep-test'})
  assert(ark.level==='ok'&&ark.available.join()==='doubao-seedream-5-0-flash-260915','Ark model list + deployment')
  assert((await probe({slot:'ark',base:base+'/contents/generations/tasks',model:'doubao-seedance-test'})).level==='warn','flag video API')
  // The test writes keys through the host directly, bypassing the UI save handler.
  sys.keys=(await host('init')).keys
  apiDialog('ark');$('model').value='ep-demo';$('base').value=base+'/images/generations';await $('probe').onclick()
  assert($('arkModel').options.length===2,'Ark dropdown')
  $('arkModel').selectedIndex=1;$('arkModel').dispatchEvent(new Event('change'))
  await $('probe').onclick();await sleep(150)
  assert($('model').value==='doubao-seedream-5-0-flash-260915'&&$('probeStatus').classList.contains('ok'),'select Ark model')
  await host('snap',{n:'ark'});closeDlg()
  assert((await probe({model:'no-such-model'})).level==='warn','unknown model')
  assert((await probe({key:'draft'})).code===401&&(await probe({key:''})).level==='ok','invalid draft does not overwrite')
  assert(await probe({base:base+'-new',key:''}).then(()=>false,e=>e.message.includes('重新输入')),'saved key blocked for changed URL')
  for(const [id,level] of [['html','warn'],[403,'bad'],[404,'warn'],[429,'bad'],[500,'bad']]){
   assert((await probe({base:base.replace('v1',id)})).level===level,'probe result '+id)
  }
  sys.keys=(await host('init')).keys
  apiDialog('custom');await $('probe').onclick()
  assert($('probeStatus').classList.contains('ok')&&!$('probe').disabled,'settings button saved key')
  assert($('arkModel').options.length>=2,'third party model list')
  assert(await probe({slot:'scai'}).then(()=>false,e=>e.message.includes('SCAI')),'separate SCAI credential and origin')
  await sleep(200);await host('snap',{n:'api'})
  $('model').value='missing';$('model').dispatchEvent(new Event('input'))
  assert(!$('probeStatus').classList.contains('ok'),'invalidates old result')
  $('key').value='bad';await $('probe').onclick()
  assert($('probeStatus').textContent.includes('401'),'settings bad key')
  closeDlg()
  apiDialog('scai')
  assert($('base').value==='https://api.zmlmfling.com/v1'&&$('base').readOnly&&!$('model').value&&!$('key').value,'SCAI defaults')
  await sleep(190);await host('snap',{n:'scai'});closeDlg()
  assert(await timeout,'timeout')
  namesDialog();closeDlg();pairList();closeDlg();library();closeDlg()
  T.layers[0].mode='cut'
  let task=run(pairs(),false,false);assert(!$('pause').closest('[inert]'),'pause accessible');$('pause').click();await task
  assert(Object.keys(state.done).length===1,'pause')
  pairList();$('filter').value='pending';$('filter').dispatchEvent(new Event('change'))
  assert(!$('row0')&&$('row1')&&$('row2'),'remaining pairs after pause');closeDlg()
  historyDialog();$('filter').value='success';$('filter').dispatchEvent(new Event('change'))
  assert($('results').textContent.includes('已保存'),'history filter');closeDlg()
  await run(pairs().slice(1),false,true)
  assert(Object.keys(state.done).length===3,'continue')
  assert((await store('state')).done[2],'persistence')
  let exported={...T,bg:current.c.toDataURL()}
  assert((await importTemplate(exported)).layers.length===2,'template import')
  const progress=JSON.stringify(state.done)
  $('free').click();$('freeGenerate').click()
  assert(!dlg.open&&$('freeNote').textContent.includes('描述')&&$('freeMode').textContent==='纯文生图','text requires prompt')
  await $('freeAB').onclick();$('frDel1').click();$('freeGenerate').click()
  assert(!dlg.open&&document.activeElement===$('freePrompt'),'free missing prompt')
  for(const kind of ['SINGLE','MULTI']){
   if(kind==='MULTI'){
    const pasted=new DataTransfer()
    c.width=81;c.height=53;pasted.items.add(await file(17))
    c.width=64;c.height=128;pasted.items.add(await file(18))
    document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:pasted}))
    for(let n=0;n<50&&$('freeAdd').closest('[inert]');n++)await sleep(30)
    assert($('freeCount').textContent==='3','multiple clipboard files')
    $('frRole1').value='场景';$('frRole1').dispatchEvent(new Event('input'))
    $('frUp1').click()
    assert($('frRole0').value==='场景'&&$('freeCount').textContent==='3','free reorder + role')
   }
   $('freePrompt').value='FREE_'+kind
   for(const slot of ['openai','custom','ark','gemini']){
    config.slot=slot
    $('freeGenerate').click()
    assert(dlg.open&&$('modal').textContent.includes('FREE_'+kind),'free prompt review '+kind+' '+slot)
    const before=records.length
    await $('ok').onclick()
    if(kind==='MULTI')assert($('freeStrip').textContent.includes('81 × 53'),'reference upload order '+slot)
    assert(records.length===before+1&&records[0].file.endsWith('.png')&&records[0].t.includes('自由生图')&&$('freeSwitch'),'free save '+kind+' '+slot+' '+$('freeNote').textContent)
    $('freeSwitch').click()
   }
  }
  $('home').click()
  assert(!$('certificate').hidden&&JSON.stringify(state.done)===progress,'free preserves batch progress')
  $('free').click()
  assert($('freePrompt').value==='FREE_MULTI'&&$('frRole0').value==='场景','free restores draft')
  const originalHost=host
  let calls=0,writeFail=true
  try{
   host=async(cmd,data)=>{
    if(cmd==='ai')calls++
    if(cmd==='write'&&writeFail)throw Error('test write failure')
    return originalHost(cmd,data)
   }
   $('freeGenerate').click();$('cancel').click()
   assert(!calls,'free cancel')
   $('freeGenerate').click();await $('ok').onclick()
   assert($('freeRetry')&&calls===1,'free recoverable save')
   writeFail=false;await $('freeRetry').onclick()
   assert(!$('freeRetry')&&calls===1,'free retry without re-running AI')
  }finally{host=originalHost}
  chooseOutput('source','2K',1)
  assert($('freeDims').textContent==='2048 × 1340 px','source dimensions')
  $('frUp2').click();$('frUp1').click()
  assert($('freeDims').textContent==='1024 × 2048 px','ratio follows first reference')
  $('frDown0').click();$('frDown1').click()
  chooseOutput('16:9','4K',2)
  $('freePrompt').value='FREE_MULTI GEMINI_4K'
  $('freeGenerate').click()
  assert($('modal').textContent.includes('4096 × 2304')&&$('modal').textContent.includes('2 次请求'),'4K and charges')
  const before=records.length
  await $('ok').onclick()
  assert(records.length===before+2&&records[0].file!==records[1].file,'two outputs')
  const gallery=[...$('freeCanvas').querySelectorAll('img')]
  await Promise.all(gallery.map(i=>i.decode()))
  assert(gallery.length===2&&gallery.every(i=>i.naturalWidth===4096&&i.naturalHeight===2304),'full resolution 4K files')
  config.slot='openai'
  chooseOutput('9:16','1K',4)
  $('freePrompt').value='FREE_MULTI PORTRAIT'
  host=async(cmd,data)=>{
   if(cmd==='ai'){
    assert(!$('freeStop').closest('[inert]')&&!$('freeStop').hidden,'stop enabled')
    assert($('freeProgress').classList.contains('working')&&$('freeProgress').textContent.includes('模型正在生成'),'live progress')
    await sleep(180);await originalHost('snap',{n:'progress'})
    $('freeStop').click()
   }
   return originalHost(cmd,data)
  }
  try{$('freeGenerate').click();await $('ok').onclick()}finally{host=originalHost}
  assert(records.length===before+3&&$('freeStrip').textContent.includes('576 × 1024')&&$('freeNote').textContent.includes('已停止'),'stop after current')
  config.slot='ark';config.ark.model='doubao-seedream-4-5-test'
  chooseOutput('1:1','4K',1)
  $('freePrompt').value='FREE_MULTI ARK_4K'
  $('freeGenerate').click();await $('ok').onclick()
  assert(records.length===before+4&&$('freeStrip').textContent.includes('4096 × 4096'),'Ark 4K square')
  config.ark.model='doubao-seedream-5-0-flash-260915'
  chooseOutput('source','4K',1)
  $('freePrompt').value='FREE_MULTI ARK_FLASH'
  $('freeGenerate').click()
  assert($('modal').textContent.includes('本地放大'),'Flash upscale disclosed')
  await $('ok').onclick()
  assert(records.length===before+5&&$('freeStrip').textContent.includes('4096 × 2680'),'Flash source 4K')
  $('freeClear').click();await $('ok').onclick()
  assert($('freeRatio').value==='1:1'&&$('freePrompt').value==='FREE_MULTI ARK_FLASH'&&$('freeMode').textContent==='纯文生图','switch back to text')
  for(const slot of ['ark','openai','custom','gemini']){
   config.slot=slot
   if(slot==='custom'||slot==='openai'){
    config[slot].base=base+(slot==='custom'?'/images/edits':'/images/generations')
    await host('key',{slot,base:config[slot].base,key:'test'})
   }
   const count=slot==='custom'?3:1,dim=slot==='gemini'?'4096 × 2304':slot==='ark'?'1024 × 1024':'576 × 1024'
   chooseOutput(slot==='gemini'?'16:9':slot==='ark'?'1:1':'9:16',slot==='gemini'?'4K':'1K',count)
   const old=records.length
   $('freePrompt').value='TEXT_ONLY_'+slot
   $('freeGenerate').click()
   assert($('modal').textContent.includes('纯文生图')&&$('modal').textContent.includes(count+' 次请求'),'text review '+slot)
   await $('ok').onclick()
   assert(records.length===old+count&&records[0].t.includes('纯文生图')&&records[0].file.includes('纯文生图_')&&$('freeStrip').textContent.includes(dim),'text results '+slot+' '+$('freeNote').textContent)
  }
  await $('freeAB').onclick()
  assert($('freeMode').textContent==='参考图生图'&&!$('freeRatio').options[0].disabled,'back to reference mode')
  for(const slot of ['openai','custom','ark','gemini']){
   config.slot=slot
   await $('pickModel').onclick()
   assert($('imageList').options.length>1,'model list '+slot)
   $('imageList').selectedIndex=1;$('imageList').dispatchEvent(new Event('change'))
   const id=$('modelDraft').value
   await $('modelApply').onclick()
   assert(creative.current().model===id,'model choice '+slot)
   await $('reversePrompt').onclick()
   $('visionKind').value='style';$('visionImage').value='1';$('visionImage').dispatchEvent(new Event('change'))
   $('visionModel').value='test'
   assert($('visionKind').getBoundingClientRect().right<$('visionLang').getBoundingClientRect().left,'reverse options fit')
   await $('understand').onclick()
   assert($('visionResult').value.includes(slot==='gemini'?'暖光':'水彩'),'vision '+slot+' '+$('error').textContent)
   if(slot==='custom'){await sleep(200);await host('snap',{n:'reverse'})}
   $('visionUse').click();assert($('freePrompt').value.length>4,'vision apply')
  }
  assert($('freeProgress').querySelector('progress').value===1,'progress completed')
  report.push('PASS')
 }catch(e){report.push('ERROR '+e+'\n'+e.stack)}
 await host('report',{msg:report.join('\n')})
})()
