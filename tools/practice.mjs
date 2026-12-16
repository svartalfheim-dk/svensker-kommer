// Kør med udviklingsserveren på port 4180. Brug spillets egne knapper og terræn.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fieldFor} from './field-helper.mjs'
const shots=process.env.SHOTS
if(shots)await mkdir(shots,{recursive:true})
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
async function run(width,height,touch){
  const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
  page.setDefaultTimeout(18000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const on=s=>page.locator(s)
  const click=s=>touch?on(s).tap():on(s).click()
  const field=fieldFor(page,touch)
  const capture=async name=>{
    if(!shots)return
    await page.waitForTimeout(215)
    await page.screenshot({path:`${shots}/${width}-${name}.png`})
  }
  const task=name=>page.waitForFunction(t=>app.game.task===t,name)
  const follow=async(sel,name)=>{
    await on('.teach').first().waitFor({state:'visible'})
    const active=await on('.teach').evaluate(el=>el.id||el.dataset.p||el.dataset.id||el.dataset.skill)
    assert.equal(active,sel,name)
    if(sel==='0'&&name==='Magi')assert.match(await on('.teach small').textContent(),/Klar/)
    const issue=await on('.teach').evaluate(el=>{
      const r=el.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
      if(!el.contains(at))return el.id+' dækkes af '+(at?.id||at?.className)
      const coach=document.querySelector('#coach').getBoundingClientRect()
      for(const s of ['#deck','#tools','.teach']){
        const other=document.querySelector(s)
        if(!other?.offsetWidth)continue
        const rect=other.getBoundingClientRect()
        if(coach.left<rect.right&&coach.right>rect.left&&coach.top<rect.bottom&&coach.bottom>rect.top)return 'Hjælp overlapper '+s
      }
      return ''
    })
    assert.equal(issue,'',name+' '+issue)
    console.log(width,name,active)
    await capture(name)
    await click('.teach')
  }
  const save=()=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k!=='sk-oevebane')))
  const frozen=async()=>{
    const now=await page.evaluate(()=>app.game.time)
    await page.waitForTimeout(260)
    assert.equal(await page.evaluate(()=>app.game.time),now)
  }
  try{
    await page.goto(process.env.URL||'http://127.0.0.1:4180/',{timeout:50000})
    await on('#practice').waitFor({state:'visible',timeout:45000})
    await page.evaluate(()=>document.fonts.ready)
    await capture('Velkommen')
    await click('#level');await capture('Kort')
    if(!touch)await click('.maps .practice-entry')
    else{await click('.exit');await click('#practice')}
    await task('hero')
    const before=await save()
    assert.equal(await on('#waves em').innerText(),'/3')
    await click('#speed');await click('#speed')
    await follow('start','Holger')
    await follow('2','Placering')
    await follow('build-toggle','Byg')
    await follow('0','Livgarden')
    await follow('8','Tag')
    await follow('start','Klar')
    await task('push');await frozen()
    await follow('start','Kaempeskridt')
    await task('start2')
    await follow('start','Anden')
    await task('ice')
    await follow('build-toggle','Loeb')
    await frozen()
    await follow('2','Frost')
    await follow('0','Bro')
    await task('upgrade')
    await follow('0','Opgrader')
    await follow('upgrade','Niveau2')
    await follow('specialize','Vintertid')
    await follow('unpick','Luk')
    await follow('hero','Portraet')
    await follow('train','Traening')
    await follow('unpick','LukHelt')
    await follow('start','Tredje')
    await task('freeze');await frozen()
    await follow('0','Magi')
    await on('#modal.result').waitFor()
    await capture('Sejr')
    assert.match(await on('#modal').innerText(),/klar til vagt/)
    assert.equal(await page.evaluate(()=>app.game.lives),20)
    const {'sk-bog-1':journal,...unchanged}=await save()
    assert.deepEqual(JSON.parse(journal),{met:['s','r','h'],completed:[],quizEnabled:false})
    assert.deepEqual(unchanged,before)
    await click('[data-page="handbook"]')
    await click('#hb-tab-2')
    assert.match(await on('#hb-page-2').innerText(),/Vintertid/)
    await capture('Opslag')
    await click('.exit')
    await click('[data-page="leave"]')
    assert.equal(await page.evaluate(()=>app.speed),1)
    assert.equal(await on('#waves em').innerText(),'/10')
    await field.empty()
    // En kamp, der stadig kører, skal kunne genoptages præcis hvor øvelsen begyndte.
    await click('#start');await field.place(1,-1);await click('#speed');await click('#start')
    await page.waitForFunction(()=>app.game.time>.1)
    await click('#pause')
    const live=await page.evaluate(()=>[app.game.time,app.game.spent,app.game.enemies[0].d,app.speed])
    const stored=await save()
    await click('[data-page="practice"]');await task('hero')
    await click('#quit-practice')
    await on('#modal.pause').waitFor()
    assert.deepEqual(await page.evaluate(()=>[app.game.time,app.game.spent,app.game.enemies[0].d,app.speed]),live)
    assert.deepEqual(await save(),stored)
    await click('.menurow[data-page="close"]')
    await page.waitForFunction(t=>app.game.time>t,live[0])
    assert.deepEqual(errors,[])
    console.log(width,'OK · tre øvebølger, opslagsbog, genoptagelse og gemt kamp')
  }catch(e){
    await capture('Fejl')
    console.error(await page.evaluate(()=>[window.app?.game?.task,document.querySelector('#coach')?.innerText]))
    throw e
  }finally{await page.close()}
}
try{
  if(process.env.SIZE){
    const [w,h]=process.env.SIZE.split('x').map(Number)
    await run(w,h,true)
  }else{
    await run(1366,768,false)
    await run(390,844,true)
  }
}finally{await browser.close()}
