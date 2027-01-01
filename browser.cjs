const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL('site/index.html').href)
  await p.waitForSelector('main h1')
  await p.click('a[href="#figures"].btn')
  await p.waitForSelector('.mini svg')
  await p.click('a[href="#fig/1"]')
  await p.waitForSelector('.plot svg')
  const download=p.waitForEvent('download')
  await p.click('#svg')
  assert.equal((await download).suggestedFilename(),'tinyfm-1.svg')
  await p.evaluate(()=>{
   for(let n=1;n<=66;n++){
    figure(n)
    if(!document.querySelector('.plot svg'))throw Error('Missing figure '+n)
   }
   for(let x of all)if(!study(x).includes('<svg'))throw Error(x.id)
   for(let t of keys)if(!term(t).includes('<h1>'))throw Error(t)
  })
  await p.setViewportSize({width:390,height:844})
  await p.click('a[href="#home"]')
  await p.waitForSelector('.hero')
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
