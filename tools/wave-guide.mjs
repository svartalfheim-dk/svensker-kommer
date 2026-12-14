import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto('http://127.0.0.1:4180/')
  await page.waitForFunction(()=>window.app)
  await page.evaluate(()=>document.fonts.ready)
  const guide=page.locator('#wave-guide')
  for(const [width,height] of [[390,844],[844,390],[768,1024],[1366,768]]){
    await page.setViewportSize({width,height})
    await page.waitForFunction(w=>app.view.w===w,width)
    await page.evaluate(()=>app.load(3,true))
    await page.screenshot({path:'/tmp/guide-'+width+'.png'})
    assert.match(await guide.innerText(),/Placér helt/)
    await page.locator('#start').tap()
    assert.ok(await guide.isHidden())
    const {x,y}=await page.evaluate(()=>app.view.project(9,0,4))
    await page.mouse.move(x,y)
    assert.ok(await page.locator('#coverage').isVisible())
    await page.screenshot({path:'/tmp/preview-'+width+'.png'})
    await page.touchscreen.tap(x,y)
    assert.match(await guide.innerText(),/Klar til bølge 1/)
    await page.locator('#start').tap()
    assert.ok(await guide.isHidden())
    await page.evaluate(()=>{app.load(3,true);app.game.wave=5;app.hud.refresh()})
    assert.match(await guide.innerText(),/Kong Kanel/)
    await page.locator('#waves').tap()
    assert.match(await page.locator('.enemy:has(.a7)').innerText(),/Kong Kanel.*\s+Koster 8 liv ved passage/)
    await page.screenshot({path:'/tmp/army-'+width+'.png'})
    await page.evaluate(()=>app.hud.close())
    console.log(width,height,'OK')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
