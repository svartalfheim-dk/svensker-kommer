// Kør med npm run dev. Brug WEBKIT=1 for WebKit og SHOTS for billeder.
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {missions} from '../src/missioner.js'

const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT_BIN}):await chromium.launch({args:['--enable-unsafe-swiftshader']})
const issues=[]
try{
  const page=await browser.newPage({viewport:{width:1366,height:812},hasTouch:true,isMobile:true})
  const on=q=>page.locator(q),tap=q=>on(q).tap(),run=fn=>page.evaluate(fn)
  const shot=async label=>{
    if(!process.env.SHOTS)return
    await mkdir(process.env.SHOTS,{recursive:true})
    await page.screenshot({path:process.env.SHOTS+'/'+label+'.png'})
  }
  page.on('pageerror',e=>{issues.push(e.message);console.error(e.message)})
  page.setDefaultTimeout(45000)
  await page.goto('http://127.0.0.1:4180/')
  await page.waitForFunction(()=>window.app)
  await page.evaluate(()=>document.fonts.ready)
  const fit=async selector=>{
    const over=await page.locator(selector).evaluateAll(nodes=>nodes.filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1).map(n=>[n.className||n.tagName,n.scrollWidth,n.clientWidth,n.innerText.slice(0,40)]))
    assert.deepEqual(over,[])
  }
  assert.equal(await on('#pause span').textContent(),'Menu')
  await tap('#pause')
  await tap('[data-page=lexicon]')
  assert.equal(await on('#lexicon [data-entry]').count(),11)
  assert.equal(await run(()=>app.met.size),0)
  const models=await run(()=>{
    const dialog=document.querySelector('#lexicon'),seen=[]
    for(const button of dialog.querySelectorAll('[data-entry]')){
      button.click()
      const canvas=dialog.querySelector('canvas'),pixels=canvas.getContext('2d').getImageData(0,0,288,288).data
      const opaque=pixels.filter((v,i)=>i%4===3&&v>200).length
      seen.push([opaque,dialog.querySelector('.lex-stats').innerText])
    }
    return seen
  })
  for(const [count,label] of models){
    assert.ok(count>3000&&count<80000,count+' pixels')
    assert.doesNotMatch(label,/debut|undefined|NaN/)
  }
  await tap('#lexicon [data-entry="h"]')
  const before=await on('#lexicon canvas').evaluate(c=>c.toDataURL())
  await tap('#lexicon [data-turn="1"]')
  await page.waitForFunction(first=>document.querySelector('#lexicon canvas').toDataURL()!==first,before)
  await shot('dalahest')
  await tap('[data-dismiss]')
  assert.equal(await run(()=>app.hud.page),'pause')
  await tap('.menurow[data-page=close]')
  await run(()=>{
    app.load(0,true,'hard')
    app.game.wave=4
    app.hud.refresh()
  })
  await tap('#waves')
  await tap('[data-wave="5"]')
  await tap('[data-lex-foe="k"]')
  assert.match(await on('#lexicon article').innerText(),/Bølge 5/)
  assert.equal(await run(()=>app.met.size),0)
  await tap('[data-ref="towers:3"]')
  await tap('[data-back]')
  assert.match(await on('#lexicon article h3').innerText(),/Knækbrødsvagt/)
  await tap('[data-back]')
  assert.equal(await on('[data-wave="5"]').getAttribute('aria-pressed'),'true')
  await tap('.menurow[data-page=close]')
  await run(()=>{
    app.load(0,true,'quick')
    const g=app.game
    if(!g.placeHero(2)||!g.build(1,11))throw Error('Kunne ikke placere bageren')
    g.start()
    app.hud.select(1)
  })
  const setup=()=>run(()=>[app.hud.spot,app.game.spent,app.view.zoom,app.view.angle,app.view.panX,app.view.panY])
  const position=await setup()
  await tap('[data-lex-tower]')
  assert.match(await on('#lexicon article').innerText(),/180 livspoint/)
  await tap('[data-ref="towers:10"]')
  assert.match(await on('#lexicon article').innerText(),/ristede løg/)
  await tap('[data-back]')
  await tap('[data-back]')
  assert.deepEqual(await setup(),position)
  assert.equal(await run(()=>app.hud.inspecting),true)
  await tap('#unpick')
  await tap('#pause')
  await tap('[data-page=lexicon]')
  assert.equal(await on('.lex-mark').count(),1)
  assert.deepEqual(await run(()=>[...app.met]),['s'])
  await on('#lexicon input').fill('løber')
  assert.equal(await on('.lex-grid button').count(),2)
  await page.setViewportSize({width:360,height:740})
  const prev='[data-flip="-1"]',next='[data-flip="1"]'
  await on('.lex-grid button').first().tap()
  assert.ok(await on(prev).isDisabled())
  await tap(next)
  assert.ok(await on(next).isDisabled())
  assert.equal(await on('.lex-count').innerText(),'2 af 2')
  await page.keyboard.press('ArrowLeft')
  assert.equal(await on('.lex-count').innerText(),'1 af 2')
  await tap('[data-index]')
  assert.equal(await on('#lexicon input').inputValue(),'løber')
  assert.ok(await on('.lex-grid').isVisible())
  await tap('[data-tab=heroes]')
  await tap('[data-entry="6"]')
  const heading=()=>on('#lexicon h3').innerText()
  assert.equal(await heading(),'Arne Jacobsen')
  await tap(next)
  assert.equal(await heading(),'Dronning Dagmar')
  await tap(prev)
  assert.equal(await heading(),'Arne Jacobsen')
  await on('#lexicon article').evaluate(el=>el.scrollTop=el.scrollHeight)
  const savedTop=await on('#lexicon article').evaluate(el=>el.scrollTop)
  assert.ok(savedTop>0)
  await tap('[data-ref="rules:5"]')
  assert.equal(await heading(),'Helteevner')
  await page.keyboard.press('Escape')
  assert.equal(await heading(),'Arne Jacobsen')
  assert.equal(await on('#lexicon article').evaluate(el=>el.scrollTop),savedTop)
  await tap('[data-back]')
  assert.ok(await on('.lex-grid').isVisible())
  assert.equal(await run(()=>document.activeElement.dataset.entry),'6')
  await tap('[data-back]')
  assert.equal(await on('#lexicon input').inputValue(),'løber')
  console.log('Menu, filtreret bladring, kapiteloversigt, fokus og retur fra krydshenvisning OK')
  await on('#lexicon input').fill('')
  await on('#lexicon input').blur()
  for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[768,1024],[1366,768]]){
    await page.setViewportSize({width,height})
    await page.waitForFunction(w=>app.view.w===w,width)
    const result=await run(()=>{
      const modal=document.getElementById('lexicon'),problems=[]
      for(const tab of ['towers','heroes','sites','trips','rules','foes']){
        modal.querySelector('[data-tab='+tab+']').click()
        const entries=modal.querySelectorAll('[data-entry]')
        for(const row of entries){
          row.click()
          for(const node of modal.querySelectorAll('article,.lex-pages,.lex-shell,.lex-head,.lex-grid,.lex-top,.lex-reader,.lex-turn,nav')){
            if(node.clientWidth&&node.scrollWidth>node.clientWidth+1)problems.push([tab,row.dataset.entry,node.className||node.tagName,node.clientWidth,node.scrollWidth])
          }
          if(/undefined|NaN|\+debut|\$\{/.test(modal.querySelector('article').textContent))problems.push([tab,row.dataset.entry,'tekst'])
          if(tab==='foes'&&window.innerWidth<740)break
        }
      }
      return problems
    })
    await shot('bog-'+width)
    assert.deepEqual(result,[],width+'px '+JSON.stringify(result.slice(0,4)))
    await tap('[data-tab=foes]')
    await fit('#lexicon, .lex-grid')
    await shot('oversigt-'+width)
  }
  console.log('Alle figurer, drejning, søgning, Mødt, opslag fra næste bølge og samme tårn efter retur OK')
  await tap('[data-dismiss]')
  await tap('[data-page=missions]')
  await shot('missioner')
  for(const id of Object.keys(missions)){
    await tap('[data-mission='+id+']')
    assert.match(await on('#modal').innerText(),new RegExp(missions[id].name))
    await fit('#modal,.dialog-body')
    await tap('[data-page=missions]')
  }
  await tap('[data-mission=bager]')
  await tap('#embark')
  assert.equal(await run(()=>app.game.pads.find(p=>p.tower).tower.type),11)
  await tap('#pause');await tap('[data-page=missions]');await tap('[data-mission=jylland]');await tap('#embark')
  await run(()=>{
    const g=app.game
    g.wave=10;g.start()
    for(let i=0;i<6000&&g.state==='running';i++){
      for(const e of g.enemies)e.hp=0
      g.tick(1/60)
    }
  })
  await tap('[data-page=detail]')
  assert.match(await on('#modal.book').innerText(),/En by med et pejlemærke/)
  await tap('#modal .exit')
  await tap('[data-page=travel]')
  await run(()=>{
    const g=app.game
    g.wave=10;g.start()
    for(let i=0;i<6000&&g.state==='running';i++){
      for(const e of g.enemies)e.hp=0
      g.tick(1/60)
    }
  })
  await page.reload()
  await page.waitForFunction(()=>window.app)
  await on('#modal.swap').waitFor()
  await shot('bytte')
  await on('#outgoing').selectOption('0')
  await on('#incoming').selectOption('11')
  await tap('#swap-team')
  assert.deepEqual(await run(()=>app.game.trip.types),[11,1,2,6])
  await tap('#pause');await tap('[data-page=missions]');await tap('[data-mission=bager]');await tap('#resume-trip')
  assert.equal(await run(()=>app.game.trip.id),'bager')
  assert.equal(await run(()=>app.journeys.jylland.trip.stage),2)
  await tap('#pause');await tap('[data-page=home]')
  assert.equal(await run(()=>app.game.pads[1].tower.type),11)
  assert.deepEqual(issues,[])
  console.log('Seks missioner, skift, nærbillede, bytte ved Aarhus efter genåbning og gemt kamp OK')
}finally{await browser.close()}
