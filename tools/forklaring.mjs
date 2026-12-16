// Kør med udviklingsserveren på port 4180.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {fieldFor} from './field-helper.mjs'
import {towers} from '../src/game.js'

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
async function run(touch){
  const viewport=touch?{width:390,height:844}:{width:1366,height:768}
  const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  const on=s=>page.locator(s),click=s=>touch?on(s).tap():on(s).click()
  const field=fieldFor(page,touch)
  const card=i=>'[data-id="'+i+'"]'
  try{
    await page.goto(process.env.URL||'http://127.0.0.1:4180/')
    await page.waitForFunction(()=>window.app)
    await page.evaluate(()=>document.fonts.ready)
    const point=await field.ground(0,11)
    const gold=await on('#balance').innerText()
    if(touch)await click('#read-cards')
    for(const [i,t] of towers.entries()){
      if(touch)await click(card(i))
      else await on(card(i)).hover()
      assert.equal(await on('#tip strong').innerText(),t.name)
      assert.equal(await on('#balance').innerText(),gold)
      assert.equal(await on('.pad.built').count(),0)
    }
    assert.match(await on('#tip').innerText(),/45 livspoint/)
    if(touch){
      for(const [width,height] of [[568,250],[320,480],[390,844]]){
        await page.setViewportSize({width,height})
        await page.waitForFunction(w=>app.view.w===w,width)
        const r=await on('#tip').boundingBox()
        assert.ok(r.y>=0&&r.x>=0&&r.x+r.width<=width&&r.y+r.height<=height,'Teksten skal være synlig')
      }
      await click('#read-cards')
    }
    await click(card(11))
    await field.select(point)
    assert.match(await on('#tools').innerText(),/2 af 4 klar/)
    await click('#upgrade')
    const text=await on('#tools').innerText()
    assert.match(text,/84 livspoint/)
    assert.match(text,/138 i grundskade/)
    assert.ok(await on('[data-lex-tower="11"]').isVisible())
    await click('#unpick')
    await click('#build-toggle')
    assert.equal(await on('#read-cards').getAttribute('aria-pressed'),'false')
    await click(card(10))
    await field.placing()
    assert.deepEqual(errors,[])
    console.log(touch?'Touch':'Mus','· tolv opslag før køb, bevaret placering, bakke og opgraderinger OK')
  }finally{await page.close()}
}
try{await run(true);await run(false)}finally{await browser.close()}
