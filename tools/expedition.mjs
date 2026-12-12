import {chromium} from 'playwright'
import assert from 'node:assert/strict'

// Exercise chapter navigation, real control events and a checkpoint in the middle of a wave.
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1366,height:840}})
page.setDefaultTimeout(90000)
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
const click=s=>page.locator(s).click()
const pick=async id=>{
  if(await page.locator('#deck').isHidden())await click('#build-toggle')
  await click(`[data-id="${id}"]`)
}
const ready=()=>page.waitForFunction(()=>window.app)
try{
  await page.goto('http://127.0.0.1:4180/')
  await ready()
  await click('#level')
  await click('.country [data-area="1"]')
  await click('[data-map="7"]')
  assert.equal(await page.locator('#level strong').textContent(),'Rubjerg Knude Fyr')
  await click('#pause')
  await click('#music')
  assert.equal(await page.locator('#music').getAttribute('aria-pressed'),'false')
  await click('#master')
  assert.equal(await page.locator('#master').getAttribute('aria-pressed'),'false')
  await click('#master')
  await click('.exit')
  await click('#bun')
  assert.match(await page.locator('.quest p').first().textContent(),/Dybbøl Mølle/)
  await click('.exit')
  await pick(1)
  await click('[data-p="2"]')
  await click('[data-p="2"]')
  await click('#upgrade')
  await click('#unpick')
  await pick(0)
  await click('[data-p="5"]')
  await click('[data-p="5"]')
  await click('#aim')
  await click('#unpick')
  await click('#start')
  await click('[data-p="7"]')
  await click('#start')
  await page.waitForFunction(()=>app.game.spent>1)
  await page.reload()
  await ready()
  assert.deepEqual(await page.evaluate(()=>[app.game.index,app.game.state,app.game.wave,app.game.coins,app.game.pads[2].tower.rank,app.game.pads[5].tower.aim,app.audio.muted,app.audio.music]),[7,'ready',1,0,2,1,false,false])
  await click('#pause')
  await click('#music')
  await click('.exit')
  await click('[data-p="5"]')
  await click('#aim');await click('#aim');await click('#unpick')
  const outcome=await page.evaluate(()=>{
    const {game:g,hud:h}=app
    const plan=[[2,1],[5,0],[1,6],[6,8],[3,1],[4,0],[0,2],[8,3],[7,1]]
    let turns=0,spells=new Set(),heard=new Set()
    const emit=app.audio.emit.bind(app.audio)
    app.audio.emit=(event,data)=>{
      if(event==='shot')heard.add(data.p.tower.type)
      emit(event,data)
    }
    while(!g.done&&turns++<10){
      for(const [p,t] of plan){
        if(!g.pads[p].tower)g.build(p,t)
        while(g.pads[p].tower?.rank<3&&g.upgrade(p)){}
      }
      h.refresh();h.action()
      let timeout=0
      while(g.state==='running'&&timeout++<9000){
        if(!g.used&&g.spent>=8)h.action()
        g.tick(1/60)
        if(timeout%45===0){
          app.fx.items.forEach(q=>{if(q.name==='shot')spells.add(q.type)})
          app.fx.render(.2);app.fx.clear()
        }
      }
    }
    return [g.state,g.wave,app.buns.has(7),heard.has(6)&&heard.has(8),spells.has(6)&&spells.has(8)]
  })
  console.log('Rubjerg',outcome)
  assert.deepEqual(outcome,['won',10,true,true,true])
  await page.locator('.prize').waitFor()
  await click('[data-page="next"]')
  await page.reload()
  await ready()
  assert.equal(await page.evaluate(()=>app.buns.has(7)&&app.best[7]>0&&app.audio.music),true)
  await click('#book')
  await click('[data-page="atlas"]')
  await page.locator('.places details').nth(16).locator('summary').click()
  await click('[data-visit="16"]')
  assert.equal(await page.locator('.page-head h2').textContent(),'Hammershus')
  await click('.exit')
  await click('#hero')
  await click('[data-person="5"]')
  await click('[data-pick="5"]');await click('[data-p="3"]')
  await pick(7);await click('[data-p="1"]');await click('#start');await click('#start')
  assert.ok(await page.evaluate(()=>app.game.pads.some(p=>p.tower?.copy)))
  await page.waitForTimeout(600)
  await page.reload()
  await ready()
  assert.deepEqual(await page.evaluate(()=>[app.game.hero,app.game.pads.some(p=>p.tower?.copy),app.game.pads[1].tower.type]),[5,false,7])
  assert.deepEqual(errors,[])
  console.log('Kanelbolle, lyd, genoptagelse, rejse og bronzekopi er afprøvet')
}finally{await browser.close()}
