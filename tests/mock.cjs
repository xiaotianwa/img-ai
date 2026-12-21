const http=require('node:http'),fs=require('node:fs')
const server=http.createServer(async(req,res)=>{
 const data=[];for await(const p of req)data.push(p)
 let body=Buffer.concat(data).toString('utf8')
 if(req.method==='GET'){
  console.log('query',req.url)
  if(body||!req.url.includes('/models'))throw Error('unexpected probe')
  if(req.url==='/v1/models?pageSize=1000'&&req.headers['x-goog-api-key']==='test')return res.end('{"models":[{"name":"models/test"},{"name":"models/gemini-image-sample"}]}')
  if(req.headers.authorization!=='Bearer test'){res.statusCode=401;return res.end('unauthorized')}
  if(req.url==='/v1/models')return res.end('{"data":[{"id":"test"},{"id":"doubao-seedream-5-0-flash-260915","domain":"ImageGeneration"},{"id":"video","domain":"VideoGeneration"}]}')
  if(req.url==='/html/models')return res.end('<html>proxy</html>')
  if(req.url==='/slow/models')return setTimeout(()=>res.end('{}'),14500)
  res.statusCode=Number(req.url.split('/')[1])||404
  return res.end('{}')
 }
 let image,answer
 if(req.url==='/v1/chat/completions'){
  const j=JSON.parse(body),parts=j.messages[0].content
  if(req.headers.authorization!=='Bearer test'||parts.length!==2||!parts[1].image_url.url.startsWith('data:'+'image/png;base64,')||!parts[0].text.includes('只提炼风格'))throw Error('vision prompt')
  return res.end(JSON.stringify({choices:[{message:{content:'浅青色透明水彩，留白与纸纹。'}}]}))
 }
 if(body.includes('正向生图提示词')){
  const j=JSON.parse(body)
  if(!j.contents[0].parts[1].inlineData.data)throw Error('gemini vision')
  return res.end(JSON.stringify({candidates:[{content:{parts:[{text:'清晨的暖光'}]}}]}))
 }
 if(body.includes('TEXT_ONLY_')){
  if(!req.headers['content-type'].includes('application/json')||body.includes('inlineData')||body.includes('场景')||body.includes('图 1'))throw Error('unexpected reference')
  const j=JSON.parse(body)
  if('image' in j||'images' in j||'mask' in j)throw Error('text-only image field')
  const data='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
  if(j.contents){
   if(req.url!=='/v1/models/test:generateContent'||j.contents[0].parts.length!==1||!j.contents[0].parts[0].text.includes('TEXT_ONLY_gemini')||j.generationConfig.imageConfig.aspectRatio!=='16:9'||j.generationConfig.imageConfig.imageSize!=='4K')throw Error('text-only Gemini')
   return res.end(JSON.stringify({candidates:[{content:{parts:[{inlineData:{data}}]}}]}))
  }
  if(req.url!=='/v1/images/generations'||req.headers.authorization!=='Bearer test'||!j.model)throw Error('text-only endpoint')
  if(j.prompt.includes('TEXT_ONLY_ark')){
   if(!j.watermark||j.stream!==false||j.response_format!=='url'||j.size!=='1024x1024')throw Error('Ark text-only')
  }else if(j.n!==1||j.size!=='1024x1536')throw Error('OpenAI text-only')
  return res.end(JSON.stringify({data:[{b64_json:data}]}))
 }
 const expected=body.includes('FREE_MULTI')?3:body.includes('FREE_SINGLE')?1:0
 if(expected&&(body.includes('独立主体')||body.includes('mask.png')||body.includes('纯白色背景')||expected===3&&!body.includes('图 1：场景')))throw Error('wrong free prompt')
 if(req.url.endsWith('edits')){
  if(body.includes('PORTRAIT')&&!body.includes('1024x1536'))throw Error('missing portrait size')
  let n=body.split('filename=').length-1
  if((expected?n!==expected:![2,4].includes(n))||req.headers.authorization!=='Bearer test')throw Error('bad multipart')
  const b=Buffer.concat(data),i=b.indexOf(Buffer.from([137,80,78,71])),j=b.indexOf(Buffer.from('IEND'),i)
  image=b.subarray(i,j+8).toString('base64')
  console.log('files',n)
 }else{
  let j=JSON.parse(body)
  if(j.contents){
   if(body.includes('GEMINI_4K')&&(j.generationConfig.imageConfig.imageSize!=='4K'||j.generationConfig.imageConfig.aspectRatio!=='16:9'))throw Error('wrong Gemini image config')
   if(j.contents[0].parts.length!==1+(expected||2))throw Error('Gemini count')
   image=j.contents[0].parts[1].inlineData.data;answer={candidates:[{content:{parts:[{inlineData:{data:image}}]}}]}}
  else {
   if(body.includes('ARK_FLASH')){
    const [w,h]=j.size.split('x').map(Number)
    if(!(Math.abs(w/h-81/53)<0.02&&w*h<=4624220&&w*h>=921600))throw Error('Flash aspect or area')
   }else if(j.size!==(body.includes('ARK_4K')?'4096x4096':'2K'))throw Error('Ark size mismatch')
   if(req.url!=='/v1/images/generations'||j.response_format!=='url'||j.stream!==false||j.watermark!==true||j.image.length!==(expected||2))throw Error('Ark request mismatch')
   image=j.image[0].split(',')[1]
  }
 }
 console.log(req.url,image.length)
 res.end(JSON.stringify(answer||{data:[{b64_json:image}]}))
})
server.listen(18763,'127.0.0.1')
setTimeout(()=>server.close(),120000)
