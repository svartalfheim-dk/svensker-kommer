import {chromium} from 'playwright'
import {maps} from '../src/game.js'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'/tmp/sk-screens'
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const width=Number(process.env.W||1280),height=Number(process.env.H||800)
const page=await browser.newPage({viewport:{width,height}})
page.setDefaultTimeout(90000)
const errors=[]
page.on('pageerror',e=>errors.push(String(e)))
const ids=process.argv.length>2?process.argv.slice(2).map(Number):maps.map((_,i)=>i)
try{
  await page.goto('http://127.0.0.1:4180/')
  await page.waitForFunction(()=>window.app)
  const toggle=page.locator('#build-toggle'),deck=page.locator('#deck')
  for(const id of ids){
    const status=await page.evaluate(i=>{
      if(app.game.index!==i)app.load(i)
      const g=app.game
      const rect=el=>el.getBoundingClientRect()
      const hidden=app.hud.pads.filter(p=>{
        const {x,y,width,height}=rect(p)
        return document.elementFromPoint(x+width/2,y+height/2)!==p
      }).map(p=>p.dataset.p)
      const clip=[...document.querySelectorAll('#build-toggle,#level,#actions button,.resources')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.id||el.dataset.id)
      return {name:g.map.name,hidden,clip}
    },id)
    // Pladserne måles med fri bane. Kortene måles, mens menuen er åben.
    await toggle.click()
    await deck.waitFor({state:'visible'})
    const clippedCards=await deck.locator('.card').evaluateAll(cards=>
      cards.filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.dataset.id))
    status.clip.push(...clippedCards)
    await toggle.click()
    await deck.waitFor({state:'hidden'})
    console.log(id,JSON.stringify(status))
    if(status.hidden.length)errors.push([id,status.hidden])
    await page.screenshot({path:dir+'/'+id+'.png'})
  }
  await page.close()
  const w=Math.min(512,width),h=Math.round(w*height/width)
  for(let n=0;n<ids.length;n+=6){
    const group=ids.slice(n,n+6)
    const sheet=await browser.newPage({viewport:{width:2*w,height:Math.ceil(group.length/2)*h}})
    const images=await Promise.all(group.map(async id=>'<img alt="'+maps[id].name+'" src="data:image/png;base64,'+(await readFile(dir+'/'+id+'.png')).toString('base64')+'" width="'+w+'" height="'+h+'">'))
    await sheet.setContent('<style>body{display:grid;grid-template-columns:1fr 1fr;margin:0;background:#112437}</style>'+images.join(''))
    await sheet.screenshot({path:dir+'/overview'+(n/6)+'.png'})
    await sheet.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
