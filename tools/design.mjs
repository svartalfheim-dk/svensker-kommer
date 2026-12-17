// Afprøv den aktuelle kode uden en ekstern server eller en eksisterende gemt kamp.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium,webkit} from 'playwright'
import {make} from './build.mjs'
import {helte} from '../src/helte.js'
import {towers,towerSkills,powers,heroSkills} from '../src/game.js'

const shots=process.env.SHOTS
if(shots)await mkdir(shots,{recursive:true})
const html=await make(true)
const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT_BIN}):
  await chromium.launch({args:['--enable-unsafe-swiftshader']})
const issues=[]
try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
  const run=(fn,arg)=>page.evaluate(fn,arg)
  page.setDefaultTimeout(45000)
  page.on('pageerror',err=>issues.push(err.message))
  await page.route('http://127.0.0.1/**',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}))
  await page.goto('http://127.0.0.1/')
  await page.waitForFunction(()=>window.app)
  await run(()=>document.fonts.ready)
  const shot=async label=>{
    if(shots)await page.screenshot({path:`${shots}/${label}.png`})
  }

  // locator.tap() må selv rulle. Tjek den synlige flade først, og tryk med rå koordinater.
  function visible(selector){
    const el=document.querySelector(selector)
    if(!el)return 'mangler '+selector
    const {left,right,top,bottom,width,height}=el.getBoundingClientRect()
    if(!width||!height||left<-.5||top<-.5||right>innerWidth+.5||bottom>innerHeight+.5)return 'uden for vinduet '+selector
    for(let parent=el.parentElement;parent;parent=parent.parentElement){
      const style=getComputedStyle(parent)
      const r=parent.getBoundingClientRect()
      if(style.overflowY!=='visible'&&(top<r.top-1||bottom>r.bottom+1))return 'skåret af lodret '+selector
      if(style.overflowX!=='visible'&&(left<r.left-1||right>r.right+1))return 'skåret af vandret '+selector
    }
    const x=left+width/2,y=top+height/2
    for(const dy of [top+3,y,bottom-3]){
      const hit=document.elementFromPoint(x,dy)
      if(!el.contains(hit))return `${selector} dækkes af ${hit?.id||hit?.className||hit?.tagName}`
    }
    return {x,y}
  }
  const tap=async selector=>{
    const point=await run(visible,selector)
    assert.equal(typeof point,'object',String(point))
    await page.touchscreen.tap(point.x,point.y)
  }
  const size=async(width,height)=>{
    await page.setViewportSize({width,height})
    await page.waitForFunction(w=>app.view.w===w,width)
    await run(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  }

  const original=await run(()=>app.game.hero)
  await tap('#hero')
  await tap('[data-person="1"]')
  await tap('[data-detail="1"]')
  await tap('[data-person="2"]')
  assert.equal(await page.locator('[data-detail="1"]').getAttribute('aria-pressed'),'true')
  await tap('[data-person="1"]')
  await tap('[data-detail="0"]')
  assert.equal(await run(()=>app.game.hero),original)
  const pick=await run(visible,'[data-pick="1"]')
  assert.equal(typeof pick,'object','PDD:hidden-pick '+JSON.stringify(pick))
  await shot('bohr-uden-rul')
  await size(390,844)
  await tap('[data-pick="1"]')
  assert.deepEqual(await run(()=>[app.game.hero,app.hud.placing,app.game.coins]),[1,true,350])
  await tap('#start')
  await tap('#pause')
  await tap('[data-page=lexicon]')
  const words=[
    ...towers.flatMap((t,i)=>[t.name,towerSkills[i].master,towerSkills[i].active].map(name=>['towers',i,name])),
    ...helte.flatMap((h,i)=>[h.navn,powers[i].name,heroSkills[i].passive,heroSkills[i].burst].map(name=>['heroes',i,name]))
  ]
  const missing=await run(words=>{
    const book=document.querySelector('#lexicon'),input=book.querySelector('input'),missing=[]
    for(const [section,id,name] of words){
      input.value=name
      input.dispatchEvent(new Event('input'))
      const hit=book.querySelector('.lex-grid button')
      if(hit?.dataset.kind!==section||hit?.dataset.entry!==String(id)||!hit.textContent.includes(name))missing.push(name)
    }
    return missing
  },words)
  assert.deepEqual(missing,[])
  console.log(`Søgning fra Svenskere · ${words.length} navne og korrekte ejere`)
  await page.locator('#lexicon input').fill('Lysspektrum')
  await tap('.lex-grid button')
  assert.match(await page.locator('.lex-highlight').innerText(),/520.*260[\s\S]*7 erfaring[\s\S]*120 \+ 220/)
  await tap('[data-back]')
  await page.locator('#lexicon input').fill('Ravdrage')
  await tap('.lex-grid button')
  assert.match(await page.locator('.lex-highlight').innerText(),/48 skade[\s\S]*150.*180.*270/)
  await shot('ravdrage-opslag')
  await tap('[data-dismiss]')
  await tap('[data-page=missions]')
  await tap('[data-mission=kbh]')
  await tap('#crew label:has(input[value="6"])')
  assert.ok(await page.locator('#embark').isDisabled())
  await tap('.trip-back')
  await tap('[data-mission=kbh]')
  assert.ok(await page.locator('#embark').isDisabled())
  await tap('#crew label:has(input[value="11"])')
  await tap('.trip-back')
  await tap('[data-mission=kbh]')
  assert.deepEqual(await run(()=>[...document.querySelectorAll('#crew :checked')].map(e=>Number(e.value))),[0,1,2,11])
  await tap('[data-captain]')
  await tap('[data-back]')
  assert.equal(await page.locator('#captain').inputValue(),'1')
  await tap('#embark')
  assert.deepEqual(await run(()=>[app.game.trip.id,app.game.hero]),['kbh',1])
  await tap('#pause')
  await tap('[data-page=missions]')
  await tap('[data-mission=kbh]')
  await tap('#resume-trip')
  assert.equal(await run(()=>app.game.hero),1)
  console.log('Valg, drejning, placeringstilstand, to opslag og rejse med Bohr OK')

  const sizes=process.argv.includes('--one-size')?[[844,390]]:[[844,390],[390,844],[320,568],[568,320],[568,250],[860,387],[1024,768],[1280,720]]
  for(const [width,height] of sizes){
    const label=width+'×'+height
    await size(width,height)
    const start=issues.length
    const failed=new Set()
    const check=async(...selectors)=>{
      for(const selector of selectors){
        const result=await run(visible,selector)
        if(typeof result==='string'&&!failed.has(result)){issues.push(label+' '+result);failed.add(result)}
      }
    }
    // Opstil hver situation uafhængigt. Klik med DOM her er kun til at skifte tilstand.
    await run(()=>{app.load(0,true);app.hud.open('heroes')})
    for(let i=0;i<helte.length;i++){
      await run(i=>{
        const el=document.querySelector(`[data-person="${i}"]`)
        if(el.hidden)document.querySelector('.team .next').click()
        el.click()
      },i)
      await check(`[data-person="${i}"][aria-pressed=true] b`,`[data-pick="${i}"]`,'.skill-preview section:first-child p')
    }
    await run(()=>{
      const first=document.querySelector('[data-person="0"]')
      if(first.hidden)document.querySelector('.team .next').click()
      document.querySelector('[data-person="1"]').click()
      document.querySelector('[data-detail="1"]').click()
    })
    await check('.skill-preview section:nth-child(2) p','[data-pick="1"]')
    await run(()=>document.querySelector('[data-detail="2"]').click())
    await check('.skill-preview section:nth-child(3) p','[data-pick="1"]')
    await run(()=>{
      app.hud.close()
      const g=app.game
      g.chooseHero(1)
      g.placeHero(2)
      g.coins=1200
      g.build(1,6)
      app.hud.select(2)
    })
    await check('#train','#tools .gain')
    await run(()=>app.hud.select(1))
    await check('#upgrade')
    await run(()=>document.querySelector('#upgrade').click())
    await check('#upgrade','#specialize')
    await run(()=>{
      app.hud.cancel()
      app.load(0,true,'hard')
      app.game.wave=6
      app.game.coins=75
      app.hud.refresh()
    })
    await check('#wave-guide button')
    assert.match(await page.locator('#wave-guide button').textContent(),/Frost virker ikke\./)
    await run(()=>document.querySelector('#wave-guide button').click())
    await check('.lex-rule','[data-ref="towers:8"]','[data-ref="towers:10"]','[data-back]')
    assert.equal(await page.locator('.lex-rule').textContent(),'Frost virker ikke.','PDD:false-tip')
    assert.equal(await page.locator('.lex-head h3').textContent(),'Vasaløber')
    assert.match(await page.locator('.lex-wave').innerText(),/Bølge 7/)
    assert.match(await page.locator('.lex-counters').innerText(),/125 guld · Mangler 50[\s\S]*75 guld · Du har råd/)
    if(width===844)await shot('vasaloeber-uden-rul')
    await run(()=>document.querySelector('[data-dismiss]').click())
    assert.deepEqual(await run(()=>[app.game.wave,app.game.coins,app.met.size]),[6,75,0])
    await run(()=>{app.hud.missionId='jylland';app.hud.open('expedition')})
    await check('#captain','#embark','.trip-team #crew label:last-child','[data-plan="1"]','.trip-sheet p')
    if(width===390)await shot('rejse-uden-rul')
    await run(()=>app.hud.close())
    console.log(label,issues.length===start?'OK':issues.slice(start))
  }
  // Et eftersyn giver tænketid. Et besøg på vejen gør ikke.
  await size(844,390)
  const paused=await run(async()=>{
    app.hud.close()
    app.load(0,true)
    const g=app.game
    g.placeHero(2)
    g.start()
    document.querySelector('#build-toggle').click()
    const before=g.spent
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
    const menu=app.stopped&&app.hud.deckOpen&&g.spent===before
    app.hud.cancel()
    app.hud.select(2)
    const inspect=app.stopped&&app.hud.inspecting
    app.hud.cancel()
    app.street.pick()
    const p=app.view.project(-12,0,7)
    app.street.drop(p.x,p.y)
    return {menu,inspect,looking:app.street.looking,stopped:app.stopped,time:g.spent}
  })
  assert.ok(paused.menu&&paused.inspect&&paused.looking,JSON.stringify(paused))
  assert.equal(paused.stopped,false,'PDD:freeze-street')
  await page.waitForFunction(t=>app.game.spent>t&&app.game.enemies.length,paused.time)
  await run(()=>app.street.exit())
  console.log('Byggeri og eftersyn på pause, kamp i Gadeblik OK')

  assert.deepEqual(issues,[])
}finally{
  await browser.close()
}
