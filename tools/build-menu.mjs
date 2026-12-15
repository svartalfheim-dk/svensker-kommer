// Kør med npm run dev i en anden terminal. Brug almindeligt startguld på Christiansborg.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {towers,towerKeys,towerFor} from '../src/game.js'
import {mkdir} from 'node:fs/promises'
import {fieldFor} from './field-helper.mjs'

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
  const field=fieldFor(page,touch)
  const capture=async name=>{
    if(!shots)return
    await page.waitForTimeout(300)
    await page.screenshot({path:`${shots}/${name}${touch?'-mobil':''}.png`})
  }
  const expanded=async(open,count=towers.length)=>{
    await page.waitForFunction(open=>document.querySelector('#deck').hidden===!open,open,{timeout:3500})
    assert.equal(await on('#build-toggle').getAttribute('aria-expanded'),String(open))
    assert.equal(await on('#deck').isVisible(),open)
    assert.equal(await on('.card:visible').count(),open?count:0)
  }
  const wave=()=>page.evaluate(()=>{
    const g=app.game
    return {
      state:g.state,wave:g.wave,time:g.time,spent:g.spent,buff:g.buff,wait:g.wait,
      enemies:g.enemies.map(({id,x,z,d,duck,stop,slow})=>({id,x,z,d,duck,stop,slow}))
    }
  })
  const frozen=async previous=>{
    await on('#resume-wave').waitFor({state:'visible'})
    const before=previous||await wave()
    assert.equal(before.state,'running')
    assert.ok(before.enemies.length)
    // Giv spillet flere rigtige billeder til at afsløre en fejlagtig genstart.
    await page.waitForTimeout(220)
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    assert.deepEqual(await wave(),before)
    return before
  }
  const resumed=async(before,speed)=>{
    await on('#resume-wave').waitFor({state:'hidden'})
    await page.waitForFunction(({time,spent})=>app.game.time>time+.1&&app.game.spent>spent+.1,before)
    const after=await wave()
    assert.equal(after.state,'running')
    assert.equal(after.wave,before.wave)
    assert.equal(await page.evaluate(()=>app.speed),speed)
    if(before.buff>0)assert.ok(after.buff<before.buff)
    await expanded(false)
    assert.ok(await on('#tools').isHidden())
    assert.ok(await on('#placement').isHidden())
  }
  const checkLayout=async()=>{
    await page.waitForFunction(()=>getComputedStyle(document.getElementById('deck')).opacity==='1')
    const errors=await page.evaluate(()=>{
      const buttons=[...document.querySelectorAll('#build-toggle,#resume-wave,.card,#actions button,#camera button,#skills button')].filter(el=>el.offsetWidth)
      const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
      const menu=document.getElementById('deck').getBoundingClientRect()
      return buttons.filter(el=>{
        const r=el.getBoundingClientRect()
        if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||
          !el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))return true
        if(!el.matches('.card'))return overlap(menu,r)
        const parts=[...el.querySelectorAll('strong,.role,.cost,.portrait')].map(e=>e.getBoundingClientRect())
        return el.scrollWidth>el.clientWidth+1||r.height<44||parts.some((p,i)=>
          p.left<r.left||p.right>r.right||p.bottom>r.bottom||parts.slice(i+1).some(q=>overlap(p,q)))
      }).map(el=>el.id||el.textContent.trim())
    })
    assert.deepEqual(errors,[],JSON.stringify(page.viewportSize()))
  }
  await page.goto(process.env.URL||'http://127.0.0.1:4180/')
  await page.waitForFunction(()=>window.app)
  await page.evaluate(()=>document.fonts.ready)
  await expanded(false)
  await field.empty()
  await capture('Bane')
  const toggle='#build-toggle'
  await click(toggle);await expanded(true)
  assert.deepEqual(await on('.card strong').allTextContents(),towers.map(t=>t.name))
  assert.deepEqual(await on('.card .role').allTextContents(),towers.map(t=>t.role))
  assert.deepEqual(await on('.card .cost').allTextContents(),towers.map(t=>String(t.cost)))
  assert.deepEqual(await on('.card').evaluateAll(cards=>cards.map(b=>b.getAttribute('aria-keyshortcuts'))),towerKeys)
  await checkLayout()
  await capture('Forsvar')
  if(touch){
    for(const [width,height] of [[320,480],[320,568],[360,740],[568,250],[568,320],[667,375],[844,390],[768,1024],[390,844]]){
      await page.setViewportSize({width,height})
      await page.waitForFunction(w=>app.view.w===w,width)
      await checkLayout()
      await capture('Menu-'+width+'x'+height)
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
  await field.placing()
  assert.equal(await on('[data-p]:visible').count(),2)
  assert.match(await on('[data-p="8"]').getAttribute('aria-label'),/Tagplads/)
  assert.match(await on('#placement').innerText(),/Snedronningen/i)
  await capture('Snedronningen')
  await click('#cancel-build')
  assert.equal(await on('.eligible').count(),0)
  await field.empty()
  await click(toggle);await expanded(true)
  await click('[data-id="2"]')
  const ice=await field.place(8,2)
  await expanded(false);assert.equal(await on('#balance').textContent(),'250')
  assert.equal(await page.evaluate(()=>app.game.pads[8].tower.stats.range),towers[2].range*1.25)
  await field.select(ice)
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
  await field.place(1,-1)
  assert.equal(await on('#start').innerText(),'Start bølge')
  await click('#speed')
  assert.equal(await page.evaluate(()=>app.speed),2)
  await click('#start')
  await page.waitForFunction(()=>app.game.time>.1&&app.game.spent>.1)
  await click(toggle);await expanded(true)
  const menu=await frozen()
  await checkLayout()
  await capture('Byggepause')
  await click('[data-id="1"]')
  await expanded(false)
  assert.match(await on('#placement').innerText(),/Tivolikanonen/i)
  await frozen(menu)
  const tivoli=await field.place(2,1)
  assert.equal(await page.evaluate(i=>app.game.pads[i].tower.stats.name,tivoli.id),'Tivolikanonen')
  await resumed(menu,2)
  await checkLayout()
  await capture('Kamp')

  // Start forfra med de normale 350 guld, så der er råd til en opgradering under kampen.
  await click('#pause');await click('[data-page="retry"]');await click('[data-page="reset"]')
  assert.equal(await on('#balance').textContent(),'350')
  await click('#hero');await click('[data-person="2"]');await click('[data-pick="2"]')
  await field.place(1,-1)
  const speed=await page.evaluate(()=>app.speed)
  await click('#start');await click('#start')
  const spot=await field.ground(4,0)
  await expanded(true)
  const terrain=await frozen()
  assert.ok(terrain.buff>0&&terrain.enemies.some(e=>e.duck>0))
  await click('[data-id="0"]')
  await resumed(terrain,speed)
  const guard=await field.select(spot)
  assert.match(await on('#tools').innerText(),/Livgarden/)
  const tower=await frozen()
  await click('#upgrade')
  assert.equal(await page.evaluate(i=>app.game.pads[i].tower.rank,guard.id),2)
  assert.ok(await on('#tools').isVisible())
  await frozen(tower)
  await click('#unpick')
  await resumed(tower,speed)

  await click('#hero')
  assert.match(await on('#tools').innerText(),/Andersen/)
  const hero=await frozen()
  await click('#resume-wave')
  await resumed(hero,speed)

  await click(toggle);await click('[data-id="0"]')
  const card=await frozen()
  await click('#cancel-build')
  await resumed(card,speed)
  if(!touch){
    await page.keyboard.press('t');await expanded(true)
    const keys=await frozen()
    for(const [i,tower] of towers.entries()){
      await page.keyboard.press(towerKeys[i])
      await expanded(false)
      assert.ok(await on('#placement').isVisible())
      assert.ok((await on('#placement').textContent()).includes(tower.name))
      assert.deepEqual(await wave(),keys)
    }
    await page.keyboard.press('Escape')
    assert.ok(await on('#modal').isHidden())
    await resumed(keys,speed)
    await page.keyboard.press('t');await expanded(true)
    const pause=await frozen()
    await page.keyboard.press('p')
    await on('#modal.pause').waitFor({state:'visible'})
    assert.deepEqual(await wave(),pause)
    await click('.menurow[data-page="close"]')
    await resumed(pause,speed)
  }
  // De fire rejsekort skal også virke, når holdet indeholder helt nye kort.
  await page.evaluate(()=>app.travel({hero:0,types:[2,9,10,11],stage:0,origin:0}))
  await click(toggle);await expanded(true,4)
  await checkLayout()
  assert.deepEqual(await on('.card:visible strong').allTextContents(),[2,9,10,11].map(i=>towers[i].name))
  await capture('Rejse')
  await click('[data-id="10"]')
  await expanded(false)
  assert.match(await on('#placement').innerText(),/Pølsevognen/i)
  if(!touch){
    await page.evaluate(()=>{app.leaveJourney();app.load(0,true,'hard')})
    await click(toggle)
    await on('[data-id="5"]').hover()
    assert.equal(await on('[data-id="5"] .role').innerText(),towerFor({long:true},5).role)
    assert.match(await on('#tip').innerText(),/395 guld inden finalen/)
    await page.evaluate(()=>{app.game.endless=true;app.game.wave=81;app.hud.refresh()})
    assert.match(await on('#tip').innerText(),/Frit spil · 5 guld/)
    await click('[data-id="5"]')
    await field.place(1,5)
    await click(toggle)
    const mint=on('[data-id="5"]')
    assert.equal(await mint.getAttribute('aria-disabled'),'true')
    await mint.hover()
    assert.match(await on('#tip').innerText(),/allerede bygget/)
    await page.keyboard.press('6')
    assert.match(await on('#message').innerText(),/kun have én mønt/)
  }
  assert.deepEqual(errors,[])
  console.log(touch?'Touch':'Mus','· menu, tolv navne, roller og priser, terræn, tage, træning, kamp, rejse og automatisk pause OK')
  await page.close()
}
try{await run(false);await run(true)}finally{await browser.close()}
