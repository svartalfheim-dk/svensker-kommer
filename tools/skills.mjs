// En rigtig åbning med 350 guld. Kun tiden styres under bølgerne.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const shots=process.env.SHOTS
if(shots)await mkdir(shots,{recursive:true})
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
async function run(mobile){
  const name=mobile?'touch':'mus'
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile})
  const errors=[]
  page.setDefaultTimeout(45000)
  page.on('pageerror',e=>errors.push(String(e)))
  const on=s=>page.locator(s)
  const click=s=>mobile?on(s).tap():on(s).click()
  const pad=i=>click(`[data-p="${i}"]`)
  const see=async tag=>{
    await page.evaluate(()=>{app.hud.clearToast();app.view.draw(app.game.time);app.fx.render(.08)})
    if(shots)await page.screenshot({path:`${shots}/${tag}-${name}.png`})
    assert.deepEqual(errors,[])
  }
  const info=()=>page.evaluate(()=>{
    const g=app.game
    return [g.hero,g.heroPad,g.heroXP,g.coins,g.lives,g.wave,g.pads[2].tower?.path]
  })
  const advance=sec=>page.evaluate(sec=>{
    const {game:g,fx}=app
    for(let i=0;i<sec*60&&g.state==='running';i++){
      g.tick(1/60)
      if(i%12===0)fx.clear()
    }
    app.hud.stats();app.view.draw(g.time);fx.render(.08)
  },sec)
  const ready=async()=>{
    await page.waitForFunction(()=>window.app)
    await page.evaluate(()=>document.fonts.ready)
  }
  try{
    await page.goto(process.env.URL||'http://127.0.0.1:4180/')
    await ready()
    assert.match(await on('#start').textContent(),/Placér helt/)
    await click('#hero');await click('[data-person="1"]')
    assert.match(await on('.skill-preview').textContent(),/Lysspektrum/)
    await see('Helte')
    await click('[data-pick="1"]')
    assert.equal(await on('.eligible').count(),9)
    await see('Placering')
    await pad(8);await pad(8)
    assert.equal(await page.evaluate(()=>app.game.heroRadius),7.75)
    await click('#moveHero');await pad(0)
    await click('#build-toggle')
    await click('[data-id="6"]');await pad(2);await pad(2);await click('#upgrade')
    assert.match(await on('#specialize').textContent(),/Ravdrage/)
    await click('#unpick')
    await click('#hero');await click('#moveHero')
    await pad(2)
    assert.equal((await info())[1],0)
    assert.equal(await on('.eligible').count(),7)
    await click('#start')
    await page.evaluate(()=>{app.paused=true;app.fx.clear()})
    for(let wave=1;wave<=3;wave++){
      await click('#start')
      await advance(3)
      await click('#start')
      await advance(90)
      assert.equal((await info())[5],wave+1)
    }
    console.log(name,'Efter tre bølger',await info())
    assert.equal((await info())[4],20)
    await pad(2);await see('Solvognen')
    await click('#specialize');await click('#unpick')
    assert.equal((await info())[6],1)
    await click('#start');await advance(1)
    assert.equal(await on('[data-skill="2"] small').textContent(),'Klar')
    await click('[data-skill="2"]')
    await advance(1.2)
    assert.ok(await page.evaluate(()=>app.game.dragon?.left>5))
    assert.ok(await on('[data-skill="2"]').isDisabled())
    await see('Ravdrage')
    await advance(90)
    await click('#hero')
    await see('Traening')
    assert.equal(await on('#train').getAttribute('data-cost'),'165')
    await click('#train');await click('#unpick')
    const result=await info()
    console.log(name,'Trænet helt og aktivt tårn',result)
    assert.equal(result[2],7)
    await page.reload();await ready()
    assert.deepEqual(await info(),result)
    assert.equal(await on('.hero-spot').count(),1)
    await page.evaluate(()=>{app.paused=true})
    await click('#start');await advance(1)
    assert.equal(await on('#skills button:enabled').count(),2)
    assert.equal(await on('[data-skill="-1"] small').textContent(),'Klar')
    await see('Evner')
    await click('[data-skill="-1"]')
    assert.ok(await page.evaluate(()=>app.game.burstUsed&&!app.game.used))
    assert.ok(await on('[data-skill="-1"]').isDisabled())
    await advance(2)
    await click('[data-skill="2"]');await advance(.8)
    await see('Begge')
    await page.reload();await ready()
    assert.deepEqual(await info(),result)
    assert.equal(await on('#skills button').count(),0)
    assert.deepEqual(errors,[])
    console.log(name,'OK')
  }finally{await page.close()}
}
try{await run(false);await run(true)}finally{await browser.close()}
