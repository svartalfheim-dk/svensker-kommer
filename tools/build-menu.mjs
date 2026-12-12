// Kør med npm run dev i en anden terminal. Brug almindeligt startguld på Christiansborg.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {towers} from '../src/game.js'
import {mkdir} from 'node:fs/promises'

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const shots=process.env.SHOTS
if(shots)await mkdir(shots,{recursive:true})

async function run(touch){
  const viewport=touch?{width:390,height:844}:{width:1366,height:768}
  const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch})
  const errors=[]
  page.setDefaultTimeout(45000)
  page.on('pageerror',err=>errors.push(err.message))
  const on=sel=>page.locator(sel)
  const click=sel=>touch?on(sel).tap():on(sel).click()
  const capture=async name=>{
    if(!shots)return
    await page.waitForTimeout(300)
    await page.screenshot({path:`${shots}/${name}${touch?'-mobil':''}.png`})
  }
  const expanded=async open=>{
    await page.waitForFunction(open=>document.querySelector('#deck').hidden===!open,open,{timeout:3500})
    assert.equal(await on('#build-toggle').getAttribute('aria-expanded'),String(open))
    assert.equal(await on('#deck').isVisible(),open)
    assert.equal(await on('.card:visible').count(),open?9:0)
  }
  const checkLayout=async()=>{
    const errors=await page.evaluate(()=>{
      const buttons=[...document.querySelectorAll('#build-toggle,.card,#actions button,#camera button,#skills button')].filter(el=>el.offsetWidth)
      return buttons.filter(el=>{
        const r=el.getBoundingClientRect()
        return r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||
          !el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))||
          el.matches('.card')&&el.scrollWidth>el.clientWidth+1
      }).map(el=>el.id||el.textContent.trim())
    })
    assert.deepEqual(errors,[],JSON.stringify(page.viewportSize()))
  }
  await page.goto(process.env.URL||'http://127.0.0.1:4180/')
  await page.waitForFunction(()=>window.app)
  await page.evaluate(()=>document.fonts.ready)
  await expanded(false)
  await capture('Bane')
  const toggle='#build-toggle'
  await click(toggle);await expanded(true)
  assert.deepEqual(await on('.card strong').allTextContents(),towers.map(t=>t.name))
  assert.deepEqual(await on('.card .role').allTextContents(),towers.map(t=>t.role))
  assert.deepEqual(await on('.card .cost').allTextContents(),towers.map(t=>String(t.cost)))
  await capture('Forsvar')
  if(touch){
    for(const [width,height] of [[320,568],[360,740],[568,320],[667,375],[844,390],[768,1024],[390,844]]){
      await page.setViewportSize({width,height})
      await page.waitForFunction(w=>app.view.w===w,width)
      await checkLayout()
    }
    await click(toggle);await expanded(false)
    // Et strøg op over knappen skal åbne kortene én gang.
    const {x,y,width,height}=await on(toggle).boundingBox()
    const cdp=await page.context().newCDPSession(page)
    const drag=(type,dy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+width/2,y:y+height/2-dy}]})
    await drag('touchStart',0);await drag('touchMove',55);await drag('touchEnd',0)
    await page.waitForTimeout(250);await expanded(true)
  }else{
    await page.keyboard.press('Escape');await expanded(false)
    assert.equal(await on('#modal').isVisible(),false)
    await page.keyboard.press('t');await expanded(true)
    await on('[data-id="2"]').hover()
    assert.match(await on('#tip').innerText(),/frostbølge/i)
    await page.keyboard.press('3')
    await expanded(false);await page.keyboard.press('Escape')
    await expanded(false);await click(toggle)
  }
  await click('[data-id="2"]');await expanded(false)
  assert.equal(await on('.pad.eligible').count(),9)
  assert.match(await on('#placement').innerText(),/Snedronningen/i)
  await capture('Snedronningen')
  await click('#cancel-build')
  assert.equal(await on('.eligible').count(),0)
  await click('[data-p="8"]')
  await expanded(true)
  assert.match(await on('#tip').innerText(),/Tagplads/)
  await click('[data-id="2"]')
  await expanded(false);assert.equal(await on('#balance').textContent(),'250')
  await click('[data-p="8"]')
  assert.match(await on('#tools').innerText(),/Andersens/)
  assert.match(await on('#tools').innerText(),/40 %/)
  await capture('Eventyr')
  await click('#upgrade');await click('#unpick')
  await click(toggle);await expanded(true)
  // Kort med for høj pris bærer aria-disabled, men forklarer stadig det manglende beløb ved tryk.
  const expensive=on('[data-id="3"]')
  assert.equal(await expensive.getAttribute('aria-disabled'),'true')
  await page.waitForTimeout(210)
  const {x,y,width,height}=await expensive.boundingBox()
  if(touch)await page.touchscreen.tap(x+width/2,y+height/2)
  else await page.mouse.click(x+width/2,y+height/2)
  await expanded(true)
  assert.match(await on('#message').innerText(),/mangler 45/)
  await click('#start');await expanded(false)
  await click('[data-p="1"]')
  assert.equal(await on('#start').innerText(),'Start bølge')
  await click('#start')
  await click(toggle);await expanded(true)
  const before=await page.evaluate(()=>app.game.time)
  await page.waitForFunction(t=>app.game.time>t+.1,before)
  await click('[data-id="1"]')
  await expanded(false)
  await click('[data-p="2"]')
  assert.equal(await page.evaluate(()=>app.game.pads[2].tower.stats.name),'Tivolikanonen')
  await checkLayout()
  await capture('Kamp')
  assert.deepEqual(errors,[])
  console.log(touch?'Touch':'Mus','· menu, ni navne, roller og priser, byggepladser, træning og kamp OK')
  await page.close()
}
try{await run(false);await run(true)}finally{await browser.close()}
