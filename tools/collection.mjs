import {chromium} from 'playwright'
import {steder} from '../src/steder.js'
import {helte} from '../src/helte.js'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1140,height:760}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.setDefaultTimeout(90000)
const click=selector=>page.locator(selector).click()
const ready=()=>page.waitForFunction(()=>window.app)
try{
  await page.goto('http://127.0.0.1:4180/')
  await ready()
  for(let i=0;i<helte.length;i++){
    await click('#hero')
    await click(`[data-person="${i}"]`)
    await click(`[data-pick="${i}"]`)
    assert.equal(await page.evaluate(()=>app.game.hero),i)
  }
  for(const [id,s] of steder.entries()){
    if(id)await page.evaluate(i=>app.load(i),id)
    const result=await page.evaluate(()=>{
      app.zoom(1.2)
      const g=app.game,v=app.view
      app.hud.cancel();g.placeHero(2);g.build(0,4);g.build(1,5);g.build(3,0)
      app.hud.refresh()
      app.hud.action()
      app.hud.open('book')
      return [v.zoom,g.coins,g.spent,app.hud.collection.camera.panX]
    })
    for(const [j,card] of s.kort.entries()){
      await click(`[data-entry="${j}"]`)
      assert.equal(await page.locator('.chapter h3').textContent(),card.titel)
      const visible=await page.evaluate(()=>{
        const v=app.view,f=v.focus,p=v.project(f.x,f.y,f.z)
        return Math.abs(f.left-p.x)<.001&&Math.abs(f.top-p.y)<.001&&!v.k.base.scene.visible&&p.x<document.querySelector('#modal').getBoundingClientRect().left
      })
      assert.ok(visible)
      await click('[data-quiz]')
      assert.ok(!await page.locator('.chapter').getByText(card.titel).count())
      await click(`[data-answer="${card.rigtigt}"]`)
      await page.locator('.seal').waitFor()
    }
    await click('[data-page="atlas"]')
    assert.equal(await page.locator('.places details').count(),steder.length)
    await click('[data-page="book"]')
    const after=await page.evaluate(()=>{
      const g=app.game,v=app.view
      app.hud.close()
      return [v.zoom,g.coins,g.spent,v.panX,v.k.base.scene.visible,app.seals.size,g.state]
    })
    assert.deepEqual(after,[...result,true,3*(id+1),'running'])
    console.log(id,after)
  }
  await page.reload();await ready()
  assert.equal(await page.evaluate(()=>app.seals.size),steder.length*3)
  assert.deepEqual(errors,[])
  console.log('Alle stempler bevaret ved genindlæsning')
}finally{
  await browser.close()
}
