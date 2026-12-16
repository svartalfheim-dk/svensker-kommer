// Start npm run dev. Spil gennem de tre bølger på den tegnede bane.
// Placering og kamp bruger motorens almindelige regler, inklusive terrænet.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {steder} from '../src/steder.js'
import {mkdir} from 'node:fs/promises'

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors=[]
  page.setDefaultTimeout(45000)
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
  await page.goto('http://127.0.0.1:4180/')
  await page.waitForFunction(()=>window.app)
  const tap=q=>page.locator(q).tap()
  const shot=async label=>{
    if(!process.env.SHOTS)return
    await mkdir(process.env.SHOTS,{recursive:true})
    await page.screenshot({path:process.env.SHOTS+'/'+label+'.png'})
  }
  await tap('#level');await tap('[data-page=missions]')
  for(const [width,height] of [[320,568],[568,320],[390,844]]){
    await page.setViewportSize({width,height})
    await page.waitForFunction(w=>app.view.w===w,width)
    await shot('menu-'+width)
    for(const id of ['bager','ski','ur','kbh','eventyr','jylland']){
      await page.locator('[data-mission='+id+']').evaluate(b=>b.click())
      const issues=await page.evaluate(()=>[...document.querySelectorAll('#modal,.trip-route,.trip-route b,.crew-list,#crew,#captain,.dialog-body,.captain')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className||el.id))
      assert.deepEqual(issues,[],width+'px '+id+' '+JSON.stringify(issues))
      if(id==='bager')await shot('bager-'+width)
      await page.locator('[data-page=missions]').evaluate(b=>b.click())
    }
  }
  await tap('[data-mission=bager]')
  await tap('#embark')
  await tap('#hero')
  assert.equal(await page.evaluate(()=>app.hud.placing),true)
  await tap('#start')
  for(let wave=1;wave<=3;wave++){
    const result=await page.evaluate(wave=>{
      const g=app.game
      if(g.wave!==wave||g.state!=='ready'||app.quizEnabled)throw Error('Uventet bølge')
      const at=(x,z,type)=>g.locate(g.site(x,z,type),type)
      if(wave===1){
        if(!g.placeHero(at(7,6,-1))||!g.build(at(-10,2.5,2),2))throw Error('Kunne ikke placere helt eller Snedronningen')
      }
      const baker=g.pads.find(p=>p.tower?.type===11)
      let cart=g.pads.find(p=>p.tower?.type===10)
      if(!cart&&g.coins>=g.price(10)){
        if(!g.build(at(9.5,6,10),10))throw Error('Kunne ikke placere pølsevogn')
        cart=g.pads.find(p=>p.tower?.type===10)
      }
      if(cart){
        if(baker.tower.rank===1)g.upgrade(baker.i)
        if(baker.tower.rank===2&&cart.tower.rank===1)g.upgrade(cart.i)
      }
      app.hud.action()
      while(g.state==='running'&&g.spent<120){
        if(!g.used&&g.enemies.some(e=>wave===3?e.fragment:e.d>g.route.length*.48))g.rally()
        g.tick(1/60)
      }
      return [g.state,g.lives,g.coins]
    },wave)
    console.log(wave,...result)
    assert.equal(result[0],wave===3?'won':'ready')
  }
  await shot('afslutning')
  assert.ok(await page.evaluate(()=>app.completed.has('bager')&&!app.journeys.bager))
  await tap('[data-page=detail]')
  assert.match(await page.locator('#modal').innerText(),/Det gule hjørnehus/)
  await tap('#modal .exit')
  await tap('[data-page=home]')
  await page.reload()
  await page.waitForFunction(()=>window.app)
  await tap('#pause');await tap('[data-page=missions]')
  assert.match(await page.locator('[data-mission=bager]').innerText(),/Klaret/)
  assert.ok(await page.evaluate(()=>app.met.has('f')))
  // Et korrekt svar på en mission må ikke flytte guld til kampagnen.
  await tap('[data-mission=bager]')
  await tap('[data-plan="1"]')
  await tap('[data-toggle-quiz]')
  await tap('#embark')
  const coins=await page.evaluate(()=>{
    const g=app.game
    g.placeHero(g.locate(g.site(7,6,-1),-1))
    g.start()
    const random=Math.random
    try{Math.random=()=>0;app.tryQuiz()}finally{Math.random=random}
    return g.coins
  })
  await page.locator('#battle-quiz').waitFor()
  await tap('[data-quiz-answer="'+steder[10].kort[0].rigtigt+'"]')
  await page.reload()
  await page.waitForFunction(()=>window.app)
  assert.deepEqual(await page.evaluate(()=>[app.game.trip.id,app.game.coins,app.game.quiz[0].correct,app.game.pads.filter(p=>p.tower).length]),['bager',coins+20,true,1])
  await tap('#pause');await tap('[data-page=home]')
  assert.equal(await page.evaluate(()=>app.game.coins),350)
  assert.deepEqual(errors,[])
  console.log('Bageren vandt uden quizguld. Sted, afslutning og mærker efter genåbning OK')
}finally{await browser.close()}
