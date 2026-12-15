// Kør med npm run dev. Spil 80 bølger i den rigtige app, med korte tidssteg
// mellem billedskift. Ingen ændringer i startguld, liv, terræn eller fjender.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {decks} from './felttog.mjs'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const page=await b.newPage({viewport:{width:1366,height:768},hasTouch:true})
const problems=[]
page.on('pageerror',err=>problems.push(err.message))
page.setDefaultTimeout(45000)
const tap=q=>page.locator(q).tap()
const open=async()=>{
  await page.goto('http://127.0.0.1:4180/')
  await page.waitForFunction(()=>window.app)
}
const shot=async label=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+label+'.png'})}
try{
  await open()
  for(const [width,height] of [[320,568],[390,844],[844,390],[1366,768]]){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(220)
    const a=await page.locator('#invitation').boundingBox(),d=await page.locator('#difficulty').boundingBox()
    assert.ok(a.x+a.width<d.x)
    await shot('valg-'+width)
    await tap('#difficulty')
    const hard=page.locator('[data-mode=hard]')
    assert.match(await hard.textContent(),/80 bølger/)
    await shot('grader-'+width)
    assert.ok(await page.locator('#modal').evaluate(m=>m.scrollWidth<=m.clientWidth))
    await tap('.exit')
  }
  await tap('#difficulty')
  await tap('[data-mode=hard]')
  assert.deepEqual(await page.evaluate(()=>[app.game.coins,app.game.lives,app.game.waveCount]),[300,8,80])
  const coords=await page.evaluate(()=>{
    const {game:g,view:v}=app
    const points=[]
    for(let d=0;d<g.route.length;d+=.5)points.push(g.route.at(d))
    const visible=g.terrain.sight(v.angle,v.pitch),fields=[]
    for(let x=-25;x<=25;x+=.5)for(let z=-20;z<=20;z+=.5){
      if(!g.site(x,z,8).ok||!visible(x,z))continue
      const {x:u,y:w}=v.project(x,0,z)
      if(u<60||w<110||u>1280||w>670)continue
      const score=points.filter(p=>Math.hypot(x-p.x,z-p.z)<6).length
      if(score>=10)fields.push({x,z,score})
    }
    return fields.sort((a,b)=>b.score-a.score)
  })
  const at=async point=>{
    const {x,y}=await page.evaluate(p=>app.view.project(p.x,0,p.z),point)
    await page.touchscreen.tap(x,y)
  }
  await tap('#start')
  await at(coords[0])
  await page.waitForFunction(()=>app.game.heroPad>=0&&app.audio.speech.current?.buffer.duration>0)
  await tap('#build-toggle')
  await tap('[data-id="0"]')
  const spot=await page.evaluate(fields=>fields.find(p=>app.game.site(p.x,p.z,0).ok),coords)
  await at(spot)
  await page.waitForFunction(()=>app.game.coins===225)
  await page.evaluate(()=>{
    const s=app.audio.speech,say=s.say.bind(s)
    window.voiceEvents=[]
    s.say=async(id,...args)=>{
      await say(id,...args)
      if(s.cache.has(id)&&s.current?.buffer===await s.cache.get(id))voiceEvents.push(id)
    }
  })
  await page.waitForTimeout(1900)
  await tap('#start')
  await page.waitForFunction(()=>voiceEvents.some(id=>app.fx.items.some(e=>e.name==='quip'&&e.text===id)))
  await shot('svensk')
  await tap('#start')
  await page.waitForFunction(()=>voiceEvents.includes('hero0-1'))
  await tap('#pause')
  await tap('[data-page=difficulty]')
  await tap('[data-mode=easy]')
  assert.deepEqual(await page.evaluate(()=>[app.game.coins,app.game.heroPad,app.hud.web.canRestart]),[400,-1,false])
  await open()
  assert.equal(await page.evaluate(()=>app.mode),'easy')
  await tap('#difficulty')
  await tap('[data-mode=hard]')
  assert.deepEqual(await page.evaluate(()=>[app.mode,app.game.coins,app.game.state]),['hard',225,'ready'])
  // Spil samme opstilling som i balancetesten. Genåbning efterlader én købt garder.
  await page.evaluate(({coords,order})=>{
    if(!app.audio.muted)app.audio.toggle()
    window.playUntil=end=>{
      const g=app.game,h=app.hud,v=app.view
      while(g.wave<=end&&!g.done){
        const built=g.pads.filter(p=>p.tower)
        for(let i=0;i<coords.length;i++){
          const type=order[i%order.length]
          let p=built[i]
          if(!p){
            if(g.coins<g.price(type))break
            const spot=coords.find(q=>g.site(q.x,q.z,type).ok)
            if(!spot)break
            const id=g.locate(g.site(spot.x,spot.z,type),type)
            if(!g.build(id,type))throw Error('Køb afvist')
            p=g.pads[id]
          }
          while(g.upgrade(p.i)){}
          if(p.tower.rank<3)break
        }
        h.refresh()
        h.action()
        let n=0
        while(g.state==='running'&&n++<10000){
          if(!g.used&&g.enemies.some(e=>e.d>g.route.length*.48))g.rally()
          if(!g.burstUsed&&g.heroRank===3&&g.spent>8)g.burst()
          g.tick(1/60)
          if(n===260&&[5,12,15,18,22,70,80].includes(g.wave)){v.draw(g.time);app.fx.render(.1)}
          if(n%60===0)app.fx.clear()
        }
        if(n>=10000)throw Error('Bølge '+g.wave+' hænger')
      }
      return [g.state,g.wave,g.lives,g.kills]
    }
  },{coords,order:decks.aktiv})
  await page.evaluate(()=>playUntil(3))
  assert.match(await page.locator('#wave-guide').textContent(),/Knækbrødsvagt/)
  await tap('#waves')
  await tap('[data-wave="5"]')
  assert.match(await page.locator('[data-foe="k"]').textContent(),/Livgarden rammer ikke/)
  await shot('modspil')
  await tap('.exit')
  for(const w of [10,20,30,40,50,60,70,80]){
    const [state,wave,lives,kills]=await page.evaluate(n=>playUntil(n),w)
    console.log(w,state,wave,lives,kills)
    assert.equal(state,w===80?'won':'ready')
  }
  await shot('sejr')
  await open()
  assert.equal(await page.evaluate(()=>app.game.state),'won')
  await tap('[data-page=endless]')
  assert.match(await page.locator('#waves').textContent(),/81\/∞/)
  await open()
  assert.deepEqual(await page.evaluate(()=>[app.mode,app.game.wave,app.game.endless,app.profile.records[0],app.best[0]]),['hard',81,true,80,3])
  await page.evaluate(()=>{
    const g=app.game
    for(const p of g.pads)if(p.tower)g.sell(p.i)
    g.start()
    while(g.state==='running')g.tick(1/60)
  })
  await tap('[data-page=waveRetry]')
  assert.ok(await page.evaluate(()=>app.game.endless&&app.game.wave===81&&app.game.pads.some(p=>p.tower)))
  assert.deepEqual(problems,[])
  console.log('Svær · sejr, frit spil, genåbning og nyt forsøg med køb tilbage OK')
}finally{await b.close()}
