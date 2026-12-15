// WebKit med Playwrights touchprofiler. Drejning simuleres ved at skifte visningsstørrelse.
// Kør node tools/apple.mjs med devserveren åben. På Linux tester vi med WebKit WPE.
import {towers} from '../src/game.js'
import {devices,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fieldFor} from './field-helper.mjs'

const url=process.env.URL||'http://127.0.0.1:4180/'
const shots=process.env.SHOTS
if(shots)await mkdir(shots,{recursive:true})
const browser=await webkit.launch()

async function check(name){
  const portrait=devices[name],landscape=devices[name+' landscape']
  const page=await browser.newPage(portrait)
  page.setDefaultTimeout(45000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const field=fieldFor(page,true)
  const tap=selector=>page.locator(selector).tap()
  const capture=async step=>{
    if(shots)await page.screenshot({path:`${shots}/${name}-${step}.png`,scale:'css'})
  }
  const ready=async()=>{
    await page.waitForFunction(()=>window.app&&document.getElementById('loading').hidden)
    await page.evaluate(()=>document.fonts.ready)
    assert.ok(await page.evaluate(()=>{
      const gl=app.view.renderer.getContext()
      return gl instanceof WebGL2RenderingContext&&!gl.isContextLost()
    }))
  }
  const fit=async profile=>{
    await page.waitForFunction(({width,height})=>app.view.w===width&&app.view.h===height,profile.viewport)
    const clipped=await page.evaluate(()=>{
      const controls=document.querySelectorAll('#pause,#hero,#start,#build-toggle,.card,#resume-wave')
      return [...controls].filter(el=>{
        const r=el.getBoundingClientRect()
        return r.width&&(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight||
          !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
      }).map(el=>el.id||el.dataset.id)
    })
    assert.deepEqual(clipped,[],name+' · knapper uden for visningen eller dækket af andet indhold')
  }
  const status=()=>page.evaluate(()=>{
    const g=app.game
    return [g.index,g.state,g.wave,g.coins,g.lives,g.hero,g.heroXP]
  })
  const battle=()=>page.evaluate(()=>{
    const g=app.game
    return {time:g.time,spent:g.spent,wave:g.wave,enemies:g.enemies.map(e=>[e.id,e.d])}
  })
  try{
    await page.goto(url)
    await ready()
    await fit(portrait)
    await field.empty()
    await capture('start')
    // Undersøg selve berøringen, da WebKit kan rapportere nul touchpunkter.
    await page.evaluate(()=>addEventListener('pointerdown',e=>{window.firstInput=e.pointerType},{once:true}))
    await tap('#start')
    assert.equal(await page.evaluate(()=>window.firstInput),'touch')
    const hero=await field.place(1,-1)
    await page.setViewportSize(landscape.viewport)
    await fit(landscape)
    await field.occupied(hero)
    await tap('#build-toggle')
    await page.locator('#deck').waitFor()
    await page.waitForFunction(()=>getComputedStyle(document.getElementById('deck')).opacity==='1')
    assert.equal(await page.locator('#deck .card:visible').count(),towers.length)
    await fit(landscape)
    await capture('byg')
    await tap('[data-id="0"]')
    const guard=await field.place(2,0)
    const saved=await status()
    assert.deepEqual(saved,[0,'ready',1,275,20,0,0])
    await tap('#start')
    await page.waitForFunction(()=>app.game.spent>.3)
    await capture('kamp')
    await tap('#pause')
    await page.locator('#modal.pause').waitFor()
    const paused=await battle()
    assert.ok(paused.enemies.length)
    await page.setViewportSize(portrait.viewport)
    await page.waitForFunction(({width,height})=>app.view.w===width&&app.view.h===height,portrait.viewport)
    await page.waitForTimeout(250)
    assert.deepEqual(await battle(),paused)
    await capture('pause')
    await tap('.menurow[data-page="close"]')
    await page.waitForFunction(t=>app.game.time>t+.2,paused.time)
    assert.equal((await battle()).wave,paused.wave)
    await fit(portrait)
    // Genindlæsning under kamp genskaber købene fra bølgens start.
    await page.reload()
    await ready()
    assert.deepEqual(await status(),saved)
    await field.occupied(hero)
    await field.occupied(guard)
    await capture('gemt')
    assert.deepEqual(errors,[])
    console.log(name,'· WebKit',browser.version(),'· WebGL 2, touch, stående og liggende visning, pause, fortsæt og gemt bølge OK')
  }catch(error){
    console.error(name,errors)
    await capture('fejl').catch(()=>{})
    throw error
  }finally{await page.close()}
}
try{
  await check('iPhone 14')
  await check('iPad Pro 11')
}finally{await browser.close()}
