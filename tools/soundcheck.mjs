import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {fieldFor} from './field-helper.mjs'

// Den fulde app med lokal server. Kør npm run dev i en anden terminal.
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const issues=[]
async function run(touch){
  const viewport=touch?{width:390,height:844}:{width:1280,height:720}
  const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch})
  page.on('pageerror',err=>issues.push(err.message))
  page.on('request',req=>{if(/^https?:/.test(req.url())&&new URL(req.url()).pathname!=='/')issues.push(req.url())})
  page.setDefaultTimeout(75000)
  const ready=()=>page.waitForFunction(()=>window.app)
  const button=s=>page.locator(s)
  const tap=s=>touch?button(s).tap():button(s).click()
  const field=fieldFor(page,touch)
  const checkVolume=async(key,percent)=>{
    const slider=button(`[data-volume="${key}"]`)
    const b=await slider.boundingBox()
    const pos={x:Math.floor(10+(b.width-20)*percent/100),y:b.height/2}
    if(touch)await slider.tap({position:pos})
    else await slider.click({position:pos})
    const amount=Number(await slider.inputValue())
    assert.ok(Math.abs(percent-amount)<2)
    assert.equal(await slider.evaluate(x=>x.nextElementSibling.textContent),amount+' %')
    await page.waitForFunction(([key,amount])=>Math.abs(app.audio.tracks[key].gain.value-amount/100)<.01,[key,amount])
    return amount
  }
  await page.goto('http://127.0.0.1:4180/')
  await ready()
  assert.deepEqual(await page.evaluate(()=>[Object.keys(app.audio.clips).length,!!app.audio.ctx]),[41,false])
  await tap('#pause')
  await page.waitForFunction(()=>app.audio.ctx?.state==='running')
  assert.match(await button('#listen').textContent(),/Slotstrappen/)
  await tap('#listen')
  await page.waitForFunction(()=>app.audio.previewing&&[...app.audio.voices].some(v=>v.score&&v.source.buffer))
  assert.ok(await page.evaluate(()=>app.paused&&app.game.time===0))
  const music=await checkVolume('music',38),effects=await checkVolume('effects',57),speech=await checkVolume('speech',43)
  if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+(touch?'/Mobil.png':'/Lydindstillinger.png')})
  await tap('#music')
  assert.ok(await button('#listen').isDisabled())
  assert.ok(await page.evaluate(()=>!app.audio.previewing&&!app.audio.timer))
  await tap('#music');await tap('#master')
  assert.ok(await button('[data-volume="effects"]').isDisabled())
  await tap('#master')
  await tap('#listen');await tap('.exit')
  assert.ok(await page.evaluate(()=>app.audio.timer&&!app.audio.previewing&&!app.paused))
  await page.reload();await ready()
  assert.deepEqual(await page.evaluate(()=>app.audio.levels),{music,effects,speech})
  await page.evaluate(()=>{
    const sound=app.audio,original=sound.sample.bind(sound)
    window.heard=[]
    sound.sample=(id,...args)=>{
      const played=original(id,...args)
      if(played)heard.push(id)
      return played
    }
  })
  await tap('#book');await tap('[data-entry="1"]');await tap('.exit')
  await tap('#start');await field.place(1,-1)
  await tap('#build-toggle')
  await tap('[data-id="0"]')
  const guard=await field.place(2,0)
  await field.select(guard)
  await tap('#upgrade');await tap('#sell')
  for(const name of ['openBook','page','closeBook','stepA','stepB','choose','setDown','latch','coins'])
    assert.ok(await page.evaluate(id=>heard.includes(id),name),name)
  assert.deepEqual(issues,[])
  console.log(touch?'Touch':'Mus','· 41 filer, lytteprøve, lydstyrker, gemt valg, bog, helteplads, køb og salg OK')
  await page.close()
}
try{await run(false);await run(true)}finally{await browser.close()}
