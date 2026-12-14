// En rigtig åbning med 350 guld. Kun tiden styres under bølgerne.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fieldFor} from './field-helper.mjs'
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
  const field=fieldFor(page,mobile)
  const see=async tag=>{
    await page.evaluate(()=>{app.hud.clearToast();app.view.draw(app.game.time);app.fx.render(.08)})
    if(shots)await page.screenshot({path:`${shots}/${tag}-${name}.png`})
    assert.deepEqual(errors,[])
  }
  const info=()=>page.evaluate(()=>{
    const g=app.game
    const hero=g.pads[g.heroPad],sun=g.pads.find(p=>p.tower?.type===6)
    return [g.hero,[hero.x,hero.z],g.heroXP,g.coins,g.lives,g.wave,sun.tower.path,[sun.x,sun.z]]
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
    await field.placing()
    assert.equal(await on('[data-p]:visible').count(),2)
    await see('Placering')
    const roof=await field.place(8,-1)
    await field.select(roof)
    assert.equal(await page.evaluate(()=>app.game.heroRadius),7.75)
    await click('#moveHero')
    const hero=await field.place(0,-1)
    await click('#build-toggle')
    await click('[data-id="6"]')
    const sun=await field.place(2,6)
    await field.select(sun);await click('#upgrade')
    assert.match(await on('#specialize').textContent(),/Ravdrage/)
    await click('#unpick')
    await click('#hero');await click('#moveHero')
    // Under flytning går et tryk gennem tårnknappen til jorden under tårnet.
    const target=await page.evaluate(({x,z})=>app.view.project(x,0,z),sun)
    if(mobile)await page.touchscreen.tap(target.x,target.y)
    else await page.mouse.click(target.x,target.y)
    assert.match(await on('#message').textContent(),/tæt på et andet forsvar/)
    assert.deepEqual((await info())[1],[hero.x,hero.z])
    await field.placing()
    assert.equal(await on('[data-p]:visible').count(),4)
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
    await field.select(sun);await see('Solvognen')
    await click('#specialize');await click('#unpick')
    assert.equal((await info())[6],1)
    await click('#start');await advance(1)
    const dragon=`[data-skill="${sun.id}"]`
    assert.equal(await on(dragon+' small').textContent(),'Klar')
    await click(dragon)
    await advance(1.2)
    assert.ok(await page.evaluate(()=>app.game.dragon?.left>5))
    assert.ok(await on(dragon).isDisabled())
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
    const restored=await field.occupied(sun)
    await field.occupied(hero)
    await page.evaluate(()=>{app.paused=true})
    await click('#start');await advance(1)
    assert.equal(await on('#skills button:enabled').count(),2)
    assert.match(await on('[data-skill="-1"] small').textContent(),/^Klar · [1-9][0-9]* mål$/)
    await see('Evner')
    await click('[data-skill="-1"]')
    assert.ok(await page.evaluate(()=>app.game.burstUsed&&!app.game.used))
    assert.ok(await on('[data-skill="-1"]').isDisabled())
    await advance(2)
    await click(`[data-skill="${restored.id}"]`);await advance(.8)
    await see('Begge')
    await page.reload();await ready()
    assert.deepEqual(await info(),result)
    assert.equal(await on('#skills button').count(),0)
    assert.deepEqual(errors,[])
    console.log(name,'OK')
  }finally{await page.close()}
}
try{await run(false);await run(true)}finally{await browser.close()}
