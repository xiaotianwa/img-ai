'use strict'
// Kept separate from creation workflows so onboarding can evolve independently.
const onboarding=(()=>{
 const revision=1,key='onboarding'
 const steps=[
  {
   title:'欢迎使用图合',get tag(){return 'TUHE STUDIO · '+sys.version},icon:'spark',
   description:'从一个想法、一张参考图，或一组素材开始创作。',
   cards:[
    ['image','自由生图','直接输入描述，或添加一张、多张参考图共同生成。支持比例、分辨率与生成数量。'],
    ['layers','模板与批量','导入自己的底图，安排文字和 AI 区域，将素材 A、B 配对后逐张生成与导出。'],
    ['grid','创作灵感','191 条中文提示词配有预览图，另有 12 种风格。支持使用识图模型反推参考图提示词。']
   ],
   tip:'通用版的模板库初始为空。每次打开进入自由生图空白页，历史成品可在「记录」中查找。'
  },
  {
   title:'先连接模型，再生成第一张图',tag:'01 / 连接与创作',icon:'gear',
   description:'使用你自己的 API 密钥，选择渠道中支持生图的模型。',
   cards:[
    ['gear','配置 API','左下角打开 API，选择 OpenAI、兼容服务、Gemini 或火山方舟，填写地址、密钥和模型。'],
    ['check','测试连接','测试仅查询模型列表。查询成功后，还需通过一次实际生成确认生图权限和额度。'],
    ['spark','写描述并生成','无需参考图即可文生图。多张参考图可排序并注明用途，再选择比例、分辨率与数量。']
   ],
   tip:'每次生成前都会显示模型、发送内容和请求次数。批量逐张执行，可在当前张完成后停止后续任务。'
  },
  {
   title:'模板排版，也可以批量完成',tag:'02 / 模板与批量',icon:'layers',
   description:'把固定的背景、可变的姓名和 AI 图像组合成自己的模板。',
   cards:[
    ['type','文字留在本地','文字图层支持 {姓名}、{序号}、{A}、{B}。更换姓名可继续使用已生成的角色缓存。'],
    ['image','独立贴图','生成独立主体后放到指定区域，适合人物合照。去白底可能影响浅色服装，可关闭。'],
    ['brush','区域重绘','同时发送底图与参考图，依靠位置提示或支持时的蒙版编辑。最终只合成选区，边缘仍可能出现接缝。']
   ],
   tip:'导入 A、B 素材后选择固定、顺序、循环或随机配对，也能导入姓名名单。先试生成一张，确认效果后再批量执行。'
  },
  {
   title:'了解费用与数据，再开始创作',tag:'03 / 数据与输出',icon:'help',
   description:'图合连接你选择的服务商，实际生成能力与计费由该服务商决定。',
   cards:[
    ['gear','数据与密钥','密钥由当前 Windows 账户加密保存在本机。生成时，提示词与所选参考图会发送到已配置的服务商。'],
    ['fit','4K 与生成进度','4K 按长边 4096 像素导出。模型返回不足时会本地放大。进度条显示完成张数和处理阶段。'],
    ['folder','导出与恢复','成品自动保存为 PNG，默认在「图片 / 图合成品」。保存失败可重试保存。网络超时请先查服务记录，避免重复计费。']
   ],
   tip:'请使用有权处理的素材。图合不提供内置生图额度，也不会自动调用付费生图。随时可从「帮助」重新打开本引导。'
  }
 ]
 let index=0,open=false
 function draw(){
  const page=steps[index]
  modal(page.title,`<section class="welcome" aria-label="新手引导">
   <div class="welcomeTop"><img src="assets/icons/app-icon.png" width="64" height="64" alt=""><div><span>${page.tag}</span><p>${page.description}</p></div></div>
   <ol class="welcomeSteps" aria-label="引导步骤">${steps.map((s,i)=>`<li ${i===index?'aria-current="step"':''}><span>${i+1}</span><b>${['认识图合','连接模型','模板批量','费用与输出'][i]}</b></li>`).join('')}</ol>
   <div class="welcomeCards">${page.cards.map(([icon,title,body])=>`<article>${ic(icon)}<div><h3>${title}</h3><p>${body}</p></div></article>`).join('')}</div>
   <p class="welcomeTip">${ic('help')}<span>${page.tip}</span></p>
   <div class="welcomeFooter"><button id="welcomeSkip" class="bare">稍后了解</button><button id="welcomeDetails" class="bare">详细帮助</button><span class="grow" aria-live="polite">第 ${index+1} / ${steps.length} 步</span>${index?btn('welcomeBack','上一步'):''}${btn('welcomeNext',index===steps.length-1?'开始创作':'下一步','primary',index===steps.length-1?'check':'right')}</div>
  </section>`,760)
  on('welcomeSkip',()=>finish('skipped'))
  on('welcomeDetails',async()=>{await finish('completed');$('certificate').hidden?freeStudioView.help():help()})
  on('welcomeBack',()=>{index--;draw()})
  on('welcomeNext',()=>index===steps.length-1?finish('completed'):(index++,draw()))
  requestAnimationFrame(()=>$('welcomeNext')?.focus())
 }
 async function finish(status){
  await store(key,{revision,status,version:sys.version||'1.0.0',updatedAt:new Date().toISOString()})
  open=false;closeDlg()
 }
 function show(){index=0;open=true;draw()}
 async function auto(){
  const saved=await store(key)
  if(saved?.revision>=revision)return false
  show();return true
 }
 dlg.addEventListener('cancel',()=>{if(open)finish('skipped')})
 dlg.addEventListener('close',()=>{if(open){open=false;store(key,{revision,status:'skipped',version:sys.version||'1.0.0',updatedAt:new Date().toISOString()})}})
 return {show,auto}
})()
const onboardingReady=ready.then(async()=>{
 // free.js registers its ready handler first and renders the empty creation page.
 on('guide',()=>onboarding.show())
 return onboarding.auto()
})
