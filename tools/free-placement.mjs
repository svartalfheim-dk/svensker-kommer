// Run against npm run dev. The stress check grants gold only after the
// normal opening, so it can exceed every map's former number of slots.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const issues=[]
async function check(touch){
  const viewport=touch?{width:390,height:844}:{width:1440,height:900}
  const page=await browser.newPage({viewport,hasTouch:touch,isMobile:touch})
  page.setDefaultTimeout(45000)
  page.on('pageerror',err=>issues.push(err.message))
  const on=s=>page.locator(s)
  const press=s=>touch?on(s).tap():on(s).click()
  const at=(x,z)=>page.evaluate(([x,z])=>app.view.project(x,0,z),[x,z])
  const place=async(x,z)=>{
    const point=await at(x,z)
    if(touch)await page.touchscreen.tap(point.x,point.y)
    else await page.mouse.click(point.x,point.y)
  }
  const who=()=>page.evaluate(()=>app.game.pads.filter(p=>p.hero||p.tower).map(p=>[p.x,p.z,p.hero?-1:p.tower.type]))
  await page.goto('http://127.0.0.1:4180/')
  await page.waitForFunction(()=>window.app)
  assert.match(await page.evaluate(()=>app.game.site(-19,0,0).reason),/land/)
  await page.evaluate(()=>app.load(3,true))
  assert.equal(await on('.pad:visible').count(),0)
  const roofs=()=>page.evaluate(()=>{
    app.view.draw()
    return app.view.k.base.scene.children.filter(c=>c.visible).length
  })
  assert.equal(await roofs(),0)
  await press('#start')
  await place(6,0)
  assert.match(await on('#message').textContent(),/vejen/)
  assert.deepEqual(await who(),[])
  assert.match(await page.evaluate(()=>app.game.site(-5,-6,0).reason),/flad/)
  assert.equal(await on('.pad.eligible:visible').count(),2)
  if(touch){
    const cdp=await page.context().newCDPSession(page)
    const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
    await send('touchStart',[await at(6,0)])
    await send('touchMove',[await at(9,4)])
    assert.ok(await on('#ghost:not(.blocked)').isVisible())
    await send('touchEnd',[])
    await cdp.detach()
  }else{
    const p=await at(9,4)
    await page.mouse.move(p.x,p.y)
    assert.ok(await on('#range.hero-range').isVisible())
    assert.ok(await on('#ghost:not(.blocked)').isVisible())
    await place(9,4)
  }
  assert.deepEqual(await who(),[[9,4,-1]])
  assert.ok(await on('#tools').isHidden())
  assert.ok(await on('#field').isHidden())
  await press('#build-toggle');await press('[data-id="0"]')
  await place(9,4)
  assert.match(await on('#message').textContent(),/helten/)
  assert.equal(await on('#balance').textContent(),'350')
  await place(-6,6)
  assert.deepEqual(await who(),[[9,4,-1],[-6,6,0]])
  await press('#hero');await press('#moveHero')
  await place(-17,5)
  assert.deepEqual(await who(),[[-6,6,0],[-17,5,-1]])
  await place(2,7)
  assert.ok(await on('#deck').isVisible())
  await press('[data-id="1"]')
  assert.equal(await on('#balance').textContent(),'150')
  if(!touch){
    await page.keyboard.press('1')
    await page.mouse.move(640,470);await page.mouse.down({button:'right'})
    await page.mouse.move(710,462,{steps:2});await page.mouse.up({button:'right'})
    await press('#plus')
    await place(9,4)
    assert.deepEqual((await who()).at(-1),[9,4,0])
    await press('#center')
    // Stress dynamic button creation and save compaction with 12 defences.
    const count=await page.evaluate(()=>{
      const {game:g,view:v,hud:h}=app
      g.coins=2000
      for(let z=0;z<=13;z+=.5)for(let x=-19;x<=18;x+=.5){
        if(g.pads.filter(p=>p.tower).length>=12)break
        const site=g.site(x,z,0),point=v.project(x,0,z)
        if(!site.ok||!h.field.visible(x,z)||!document.elementFromPoint(point.x,point.y)?.closest('#view'))continue
        g.build(g.locate(site,0),0)
      }
      h.refresh();v.draw()
      return g.pads.filter(p=>p.tower).length
    })
    assert.equal(count,12)
    assert.equal(await on('.pad.built:visible').count(),count)
  }
  assert.equal(await roofs(),0)
  if(touch){
    await press('#build-toggle');await press('[data-id="0"]')
    await press('.eligible[data-p="7"]')
    assert.equal(await roofs(),1)
    await press('.built[data-p="7"]');await press('#sell')
    assert.equal(await roofs(),0)
  }
  const setup=await who()
  await page.reload()
  await page.waitForFunction(()=>window.app)
  assert.deepEqual(await who(),setup)
  console.log(touch?'Touch':'Mus','· Aarhus, vej, vand, bygning, afstand, helteflytning og gemning OK')
  await page.close()
}
try{
  await check(false)
  await check(true)
  assert.deepEqual(issues,[])
}finally{await browser.close()}
