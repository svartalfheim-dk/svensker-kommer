import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const on=s=>page.locator(s)
  const tap=s=>on(s).tap({timeout:15000})
  const menu=id=>tap('[data-page="'+id+'"]')
  const run=fn=>page.evaluate(fn)
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await page.goto('http://127.0.0.1:4180/')
  await page.waitForFunction(()=>window.app)
  await run(()=>{app.load(0,true);app.game.placeHero(2);app.game.build(1,0);app.hud.refresh()})
  await tap('#pause')
  await menu('missions');await tap('[data-mission=kbh]')
  await on('#captain').selectOption('2')
  await tap('#crew input[value="1"]')
  assert.ok(await on('#embark').isDisabled())
  await tap('#crew input[value="1"]')
  await page.screenshot({path:'/tmp/sk-team.png'})
  await tap('#embark')
  await tap('#build-toggle')
  assert.equal(await on('.card:visible').count(),4)
  assert.ok(await run(()=>!app.game.chooseHero(0)&&!app.game.build(3,3)))
  await tap('#build-toggle')
  for(let stage=0;stage<3;stage++){
    assert.deepEqual(await run(()=>[app.game.index,app.game.hero]),[stage,2])
    await run(()=>{
      const g=app.game
      g.wave=10;g.start()
      for(let i=0;i<2000&&g.state==='running';i++){
        for(const e of g.enemies)e.hp=0
        g.tick(1/60)
      }
    })
    await menu(stage===2?'home':'travel')
  }
  assert.deepEqual(await run(()=>[app.game.index,app.game.coins,app.game.heroPad]),[0,275,2])
  console.log('Rejse og uændret kampagne OK')
  await tap('#pause')
  await menu('veteran')
  await run(()=>{
    const g=app.game
    g.wave=7;g.start()
    while(!g.breakLeft)g.tick(1/60)
    app.hud.stats()
  })
  await tap('#march button')
  assert.ok(await run(()=>app.game.breakLeft===0&&app.game.coins>275))
  await run(()=>{
    app.load(0,true)
    const g=app.game
    g.placeHero(2);g.trainHero();g.build(0,5);g.start()
    for(let i=0;i<10000&&!g.done;i++){
      if(g.state==='ready'){g.build(2+g.wave,0);g.start()}
      g.tick(1/60)
    }
  })
  const before=await run(()=>app.game.before)
  await page.screenshot({path:'/tmp/sk-lost.png'})
  await menu('waveRetry')
  assert.deepEqual(await run(()=>[app.game.coins,app.game.lives,app.game.wave,app.game.heroXP,app.game.casts.size,app.game.pads[2+app.game.wave].tower]),[before.coins,before.lives,before.wave,before.heroXP,0,null])
  console.log('Veteran og nyt forsøg OK')
  await run(()=>{
    app.load(0,true)
    const g=app.game
    g.chooseHero(2);g.wave=10;g.placeHero(2);g.start()
    for(let j=0;j<390;j++)g.tick(1/60)
    g.rally()
    g.boss.hp=g.boss.max/2
    g.tick(1/60)
    app.hud.stats()
    app.view.draw()
    app.paused=true
  })
  assert.match(await on('#royal').innerText(),/Fika/)
  for(const [width,height] of [[390,844],[844,390],[768,1024],[1366,768]]){
    await page.setViewportSize({width,height})
    await page.waitForFunction(w=>app.view.w===w,width)
    await run(()=>{app.hud.stats();app.view.draw()})
    await page.screenshot({path:'/tmp/sk-fika-'+width+'.png'})
    assert.ok(await on('#crest').isVisible())
  }
  assert.deepEqual(errors,[])
  console.log('Fika og krone med ællinger OK')
}finally{await browser.close()}
