// Devserver på 4180. Kontrollér både Web Audio-afkodning og det synlige stemmevalg.
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {helte} from '../src/helte.js'
import {lines,exchanges,local,reactions} from '../src/replikker.js'

const apple=process.env.WEBKIT
const b=apple?await webkit.launch({executablePath:apple==='1'?undefined:apple}):await chromium.launch({args:['--enable-unsafe-swiftshader']})
const page=await b.newPage({viewport:{width:390,height:844},hasTouch:true})
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.setDefaultTimeout(45000)
const tap=q=>page.locator(q).tap()
const audible=id=>page.waitForFunction(async key=>{
  const s=app.audio.speech
  return s.cache.has(key)&&(await s.cache.get(key))===s.current?.buffer
},id)
try{
  await page.goto('http://127.0.0.1:4180/')
  await page.waitForFunction(()=>window.app)
  await tap('#hero')
  await tap('[data-person="1"]')
  await tap('[data-voice]')
  await audible('hero1-1')
  await tap('[data-voice]')
  await audible('hero1-2')
  await tap('[data-voice]')
  await audible('hero1-3')
  await tap('[data-voice]')
  await audible('hero1-0')
  assert.match(await page.locator('[data-voice]').innerText(),/4\/4/)
  await tap('.exit')
  await tap('#pause')
  await tap('[data-page=lexicon]')
  await tap('[data-tab=heroes]')
  await tap('[data-entry="6"]')
  for(const n of [1,2,3,0,1]){
    await tap('[data-speech=hero]')
    await audible('hero6-'+n)
  }
  await tap('[data-flip="-1"]')
  assert.ok(await page.evaluate(()=>!app.audio.speech.current))
  await tap('[data-speech=hero]')
  await audible('hero5-1')
  await tap('[data-dismiss]')
  await tap('.menurow[data-page=close]')
  await tap('#waves')
  const quote=await page.locator('[data-quote]').first().getAttribute('data-quote')
  await page.locator('[data-quote]').first().tap()
  await audible(quote)
  await tap('.exit')
  assert.ok(await page.evaluate(()=>!app.audio.speech.current))
  const ids=[...helte.flatMap((_,i)=>[0,1,2,3].map(j=>'hero'+i+'-'+j)),...[lines,local,exchanges,reactions].flatMap(b=>Object.values(b).flat())]
  const result=await page.evaluate(async ids=>{
    const s=app.audio.speech
    let seconds=0,peak=0
    const invalid=[]
    for(const id of ids){
      const clip=await s.clip(id)
      const pcm=clip.getChannelData(0)
      let max=0
      for(const value of pcm)max=Math.max(max,Math.abs(value))
      if(max<.05||!Number.isFinite(max)||Math.abs(clip.duration-s.duration(id))>.1)invalid.push(id)
      peak=Math.max(peak,max)
      seconds+=clip.duration
    }
    app.audio.setVolume('speech',0)
    await s.say(ids[0],true)
    return {invalid,peak,seconds,cache:s.cache.size,count:Object.keys(s.index).length,muted:s.current===null}
  },ids)
  assert.deepEqual(result.invalid,[])
  assert.equal(result.count,ids.length)
  assert.equal(result.cache,12)
  assert.ok(result.muted)
  assert.deepEqual(errors,[])
  console.log(apple?'WebKit':'Chromium',result)
}finally{await b.close()}
