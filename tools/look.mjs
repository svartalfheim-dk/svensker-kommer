import {chromium} from 'playwright'
const browser=await chromium.launch({args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const page=await browser.newPage({viewport:{width:+process.env.W||1440,height:+process.env.H||900}})
page.on('console',m=>{if(m.type()!=='debug')console.log(m.text().slice(0,300))})
page.on('pageerror',e=>console.log(e))
const t=Date.now()
page.setDefaultNavigationTimeout(90000)
await page.goto(process.env.URL||'http://127.0.0.1:4180/')
try{
 await page.waitForFunction(()=>window.app||!document.querySelector('#loading')||document.querySelector('#loading').hidden,{},{timeout:75000})
 console.log('load',Date.now()-t)
 for(let s of process.argv.slice(2)){
  if(s.startsWith('!')){console.log(await page.evaluate(s.slice(1)));continue}
  if(s.startsWith('#')){await page.locator(s).first().click();continue}
  if(s.startsWith('+')){await page.waitForTimeout(+s.slice(1));continue}
  await page.screenshot({path:'/tmp/'+s+'.png',timeout:60000})
  console.log(s,Date.now()-t)
 }
}finally{await browser.close()}
