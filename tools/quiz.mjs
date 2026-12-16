import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'

// Kør mod npm run dev. WEBKIT=1 vælger WebKit.
const wk=process.env.WEBKIT
const browser=wk?await webkit.launch({executablePath:wk==='1'?undefined:wk}):await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e);console.error(e)})
  page.setDefaultTimeout(45000)
  await page.goto('http://127.0.0.1:4180')
  await page.waitForFunction(()=>window.app)
  const tap=selector=>page.locator(selector).tap()
  const quiz=page.locator('#battle-quiz')
  const toggle=page.locator('#modal [data-toggle-quiz]')
  const status=()=>page.evaluate(()=>({
    time:app.game.spent,coins:app.game.coins,lives:app.game.lives,
    stopped:app.stopped,quiet:app.audio.paused,street:!!app.street.looking,
    speed:app.speed,angle:app.street.looking?app.street.cam.rotation.toArray():null
  }))
  const fits=async()=>assert.ok(await quiz.evaluate(d=>d.scrollWidth<=d.clientWidth&&d.scrollHeight<=d.clientHeight))
  const start=async(street=false)=>{
    const balance=await page.evaluate(street=>{
      app.load(0,true)
      const g=app.game
      g.placeHero(2)
      g.build(0,0)
      g.start()
      if(street){
        app.speed=2
        app.street.pick()
        const {x,y}=app.view.project(-12,0,7)
        app.street.drop(x,y)
      }
      // Vælg første spørgsmål efter to sekunder i første bølge.
      const random=Math.random
      try{Math.random=()=>0;app.tryQuiz()}
      finally{Math.random=random}
      return g.coins
    },street)
    await quiz.waitFor()
    await fits()
    const s=await status()
    assert.ok(s.stopped&&s.quiet&&s.time>=2)
    assert.equal(s.street,street)
    await page.waitForTimeout(250)
    assert.deepEqual(await status(),s)
    assert.match(await quiz.innerText(),/Hvor mange kroner/)
    return {balance,s}
  }
  await tap('#pause')
  assert.equal(await toggle.getAttribute('aria-checked'),'false')
  await toggle.tap()
  assert.equal(await toggle.getAttribute('aria-checked'),'true')
  await tap('#modal .exit')
  const {balance,s}=await start()
  // Et tryk fra kampen må ikke blive til et svar.
  await page.locator('[data-quiz-answer="0"]').dispatchEvent('click',{detail:1})
  assert.equal(await quiz.locator('[data-quiz-answer]').count(),3)
  await tap('[data-quiz-answer="1"]')
  await fits()
  assert.deepEqual(await status(),{...s,coins:s.coins+20})
  assert.equal(await page.locator('#balance').textContent(),String(s.coins+20))
  assert.match(await quiz.innerText(),/Rigtigt!/)
  assert.match(await quiz.innerText(),/Der manglede to kroner/)
  assert.match(await quiz.locator('a').getAttribute('href'),/ft\.dk/)
  assert.equal(await quiz.locator('[data-quiz-answer]').count(),0)
  // Svaret er gemt allerede før "Fortsæt kampen".
  await page.reload()
  await page.waitForFunction(()=>window.app)
  assert.deepEqual(await page.evaluate(()=>[app.quizEnabled,app.game.coins,app.game.quiz]),[true,balance+20,[{wave:1,card:0,correct:true}]])

  await page.setViewportSize({width:844,height:390})
  const {s:street}=await start(true)
  await tap('[data-quiz-answer="2"]')
  await fits()
  assert.match(await quiz.innerText(),/Ikke helt!/)
  assert.deepEqual(await status(),street)
  await tap('[data-quiz-continue]')
  await page.waitForFunction(t=>app.game.spent>t,street.time)
  assert.ok(await page.evaluate(()=>app.street.looking&&!app.stopped&&!app.audio.paused))
  assert.deepEqual((await status()).angle,street.angle)
  assert.equal((await status()).speed,2)
  await tap('#return-map')

  await page.evaluate(()=>{app.speed=3})
  const {s:skip}=await start()
  assert.equal(skip.speed,3)
  await page.keyboard.press('Escape')
  await quiz.locator('[data-quiz-continue]').waitFor()
  assert.deepEqual(await status(),skip)
  assert.match(await quiz.innerText(),/Sprunget over/)
  await page.keyboard.press('Escape')
  await quiz.waitFor({state:'detached'})
  await page.waitForFunction(t=>app.game.spent>t,skip.time)
  // Et oversprunget spørgsmål er brugt, også efter et nederlag.
  await page.evaluate(()=>{app.game.lives=0;app.game.tick(1/60)})
  await tap('[data-page=waveRetry]')
  assert.deepEqual(await page.evaluate(()=>app.game.quiz),[{wave:1,card:0,correct:false}])
  await page.reload()
  await page.waitForFunction(()=>window.app)
  assert.deepEqual(await page.evaluate(()=>app.game.quiz),[{wave:1,card:0,correct:false}])
  assert.deepEqual(errors,[])
  console.log('Bygningsquiz OK · pause, genåbning, gadeblik og spring over')
}finally{await browser.close()}
