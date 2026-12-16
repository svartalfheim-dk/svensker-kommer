import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors=[]
  let page
  const run=fn=>page.evaluate(fn)
  const tap=selector=>page.locator(selector).tap({timeout:20000})
  const menu=id=>tap('[data-page="'+id+'"]')
  async function reopen(){
    if(page)await page.close()
    page=await context.newPage()
    page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
    await page.goto('http://127.0.0.1:4180/')
    await page.waitForFunction(()=>window.app)
  }
  await reopen()
  await run(()=>{app.load(0,true);app.game.placeHero(2);app.game.build(1,0);app.hud.refresh()})
  await tap('#pause');await menu('missions');await tap('[data-mission=kbh]')
  await page.selectOption('#captain','2')
  await tap('#embark')
  await run(()=>{
    const g=app.game
    g.placeHero(3);g.build(2,1);g.start()
    while(g.state==='running')g.tick(1/60)
    if(g.wave!==2||!g.trainHero()||!g.build(4,0))throw Error('Indkøb mislykkedes')
    g.start()
    g.rally()
    g.tick(.1)
  })
  const saved=await run(()=>app.journey)
  await reopen()
  const restored=await run(()=>app.journey)
  assert.deepEqual(restored,saved)
  assert.deepEqual(await run(()=>[app.game.wave,app.game.hero,app.game.heroPad,app.game.heroXP,app.game.pads[4].tower.type,app.game.used,app.game.state]),[2,2,3,3,0,false,'ready'])
  console.log('Genåbnet i bølge 2 med opstilling og træning')
  await tap('#pause');await menu('home')
  await reopen()
  assert.deepEqual(await run(()=>[app.game.coins,app.game.heroPad,!!app.game.trip]),[275,2,false])
  await tap('#pause');await menu('missions');await tap('[data-mission=kbh]')
  assert.ok(await page.locator('#modal').getByText('Christiansborg',{exact:true}).filter({visible:true}).count()>0)
  await page.screenshot({path:'/tmp/sk-fortsaet.png'})
  await tap('#resume-trip')
  assert.deepEqual(await run(()=>app.journey),saved)
  await run(()=>{
    const g=app.game
    g.start()
    g.lives=0
    g.tick(1/60)
  })
  await reopen()
  assert.deepEqual(await run(()=>[app.game.wave,app.game.coins,app.game.heroXP,app.game.pads[4].tower]),[2,saved.round.before.coins,1,null])
  console.log('Kampagnen er bevaret. Nederlag giver et nyt forsøg før indkøb')
  for(let stage=0;stage<3;stage++){
    assert.deepEqual(await run(()=>[app.game.trip.stage,app.game.hero]),[stage,2])
    await run(()=>{
      const g=app.game
      g.wave=10;g.start()
      for(let i=0;i<2000&&g.state==='running';i++){
        for(const e of g.enemies)e.hp=0
        g.tick(1/60)
      }
      if(g.state!=='won')throw Error('Banen blev ikke afsluttet')
    })
    if(stage===0||stage===2)await reopen()
    else await menu('travel')
  }
  assert.deepEqual(await run(()=>[app.game.coins,app.game.heroPad,app.journey]),[275,2,null])
  assert.deepEqual(errors,[])
  console.log('Næste stop gemmes før tryk. Kastellet afslutter rejsen')
}finally{await browser.close()}
