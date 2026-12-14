import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
for(const mobile of [false,true]){
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1200,height:720},hasTouch:mobile,isMobile:mobile})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e);console.error(e)})
 await page.goto('http://127.0.0.1:4180')
 await page.waitForFunction(()=>window.app)
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const shot=name=>page.screenshot({path:'/tmp/'+name+Number(mobile)+'.png'})
 const guard=page.locator('#guard')
 await shot('board')
 await page.evaluate(()=>{app.game.placeHero(2);app.game.build(0,0);app.game.start()})
 const pos=await page.evaluate(()=>app.view.project(-12,0,7))
 const box=await guard.boundingBox()
 const mouse=page.mouse
 if(mobile){
   await guard.tap()
   await page.touchscreen.tap(pos.x,pos.y)
 }else{
   await mouse.move(box.x+box.width/2,box.y+box.height/2)
   await mouse.down()
   await mouse.move(pos.x,pos.y,{steps:4})
   await mouse.up()
 }
 console.log(mobile,pos,await page.evaluate(()=>[app.street.active,app.street.looking,app.street.cam.position.toArray()]))
 assert.ok(await page.evaluate(()=>app.street.looking&&!app.stopped))
 const time=await page.evaluate(()=>app.game.spent)
 await page.waitForFunction(t=>app.game.spent>t&&app.game.enemies.length,time)
 await page.waitForFunction(()=>Number.isFinite(app.street.effects.points.geometry.drawRange.count))
 await shot('street')
 assert.ok(await page.evaluate(()=>app.game.spent)>time)
 const yaw=()=>page.evaluate(()=>app.street.cam.rotation.y)
 const initial=await yaw()
 await mouse.move(200,350);await mouse.down();await mouse.move(320,400);await mouse.up()
 assert.notEqual(await yaw(),initial)
 await page.locator('#relocate').click()
 assert.ok(await page.evaluate(()=>!app.street.looking&&!app.stopped))
 await mouse.click(190,300)
 assert.ok(await page.evaluate(()=>app.street.looking))
 if(mobile){
   await page.setViewportSize({width:844,height:390})
   await page.waitForFunction(()=>app.street.cam.aspect>1)
 }
 await page.locator('#return-map').click()
 assert.ok(await page.evaluate(()=>!app.street.active&&!app.stopped))
 await guard.click()
 await page.keyboard.press('Escape')
 assert.ok(await page.evaluate(()=>!app.street.active&&!app.stopped))
 if(mobile){
   const b=await guard.boundingBox()
   const client=await page.context().newCDPSession(page)
   const touch=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
   await touch('touchStart',b.x+10,b.y+12)
   await touch('touchMove',360,195)
   await touch('touchEnd')
   assert.ok(await page.evaluate(()=>app.street.looking))
   await page.locator('#return-map').tap()
 }
 await page.evaluate(()=>{
   app.street.pick()
   app.street.drop(200,240)
   for(let i=0;i<6000&&app.game.state==='running';i++)app.game.tick(1/60)
 })
 assert.ok(await page.evaluate(()=>app.game.state==='ready'&&!app.street.active&&app.game.kills>0))
 assert.deepEqual(errors,[])
 await page.close()
}
}finally{await browser.close()}
