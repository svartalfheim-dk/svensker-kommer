import {chromium} from 'playwright'
import assert from 'node:assert/strict'
// Skift kun tegneafstand i testbrowseren. Samme simulation og kamera i begge billeder.
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage()
  const url='http://127.0.0.1:4180/'
  await page.route(url,async route=>{
    const response=await route.fetch()
    const html=await response.text()
    const body=html.replace('0.46 : -0.46','window.widthTest : -window.widthTest')
    assert.notEqual(body,html)
    await route.fulfill({response,body})
  })
  await page.addInitScript(()=>window.widthTest=.46)
  await page.goto(url)
  await page.waitForFunction(()=>window.app)
  await page.evaluate(()=>{
    app.paused=true
    const g=app.game
    g.wave=10
    g.placeHero(2)
    g.build(0,6)
    g.start()
    for(let i=0;i<355;i++)g.tick(1/60)
    app.fx.clear()
    app.hud.refresh()
  })
  for(const [width,height] of [[390,844],[844,390],[768,1024]]){
    await page.setViewportSize({width,height})
    await page.waitForFunction(w=>app.view.w===w,width)
    let baseline
    for(const side of [.19,.46]){
      const state=await page.evaluate(side=>{
        window.widthTest=side
        app.hud.stats()
        app.view.draw()
        const g=app.game
        return g.enemies.map(e=>[e.id,e.hp,e.x,e.z])
      },side)
      baseline??=state
      assert.deepEqual(state,baseline)
      await page.screenshot({path:'/tmp/rows-'+width+'-'+side+'.png'})
    }
    console.log(width,height,'Samme kampdata',baseline.length)
  }
}finally{await browser.close()}
