import test from 'node:test'
import assert from 'node:assert/strict'
import {AudioFX} from '../src/audio.js'
import {towers,powers,isAttack,heroSkills,towerSkills} from '../src/game.js'

// Registrér nodevalg og rytme uden et lydkort eller browserafhængigheder i testmiljøet.
function record(){
  const audio=new AudioFX(id=>id),notes=[]
  audio.ctx={currentTime:0,state:'running',async suspend(){this.state='suspended'},async resume(){this.state='running'}}
  audio.play=(...args)=>notes.push(args)
  return {audio,notes}
}

test('Hvert angreb og hver helteevne har sin egen klang eller rytme',()=>{
  const {audio,notes}=record()
  function signature(type,data){
    audio.ctx.currentTime+=2
    audio.emit(type,data)
    assert.ok(notes.length)
    // Se bort fra de små tilfældige variationer i tonehøjden.
    return JSON.stringify(notes.splice(0).map(([kind,,length,,delay])=>[kind,length,delay]))
  }
  const attacks=towers.map((_,type)=>type).filter(isAttack)
  assert.equal(new Set(attacks.map(type=>signature('shot',{p:{tower:{type}}}))).size,attacks.length)
  assert.equal(new Set(powers.map((_,hero)=>signature('buff',{hero}))).size,powers.length)
})

test('Samtidige træffere og mønter efterlader plads til helten',()=>{
  const {audio,notes}=record()
  for(let i=0;i<1000;i++){
    audio.emit('shot',{p:{tower:{type:[0,1,2,3,6,7,8][i%7]}}})
    audio.emit('coin',{type:'s'})
  }
  assert.ok(notes.length>0&&notes.length<=10)
  notes.length=0
  audio.emit('buff',{hero:2})
  assert.equal(notes.length,3)
  audio.ctx.currentTime+=.25
  audio.emit('shot',{p:{tower:{type:0}}})
  assert.ok(notes.length>3)
})

test('Alle pulser, områdeevner og aktive tårne har egne lydsignaler',()=>{
  const {audio,notes}=record()
  function signal(event,hero,type,extra={}){
    audio.ctx.currentTime+=2
    audio.emit(event,{p:{x:-7},hero,type,...extra})
    assert.ok(notes.length)
    for(const [,hz,duration,level] of notes){
      assert.ok(hz>0&&Number.isFinite(hz)&&duration>0&&level>0)
    }
    return notes.splice(0)
  }
  const unique=sequences=>new Set(sequences.map(n=>JSON.stringify(n))).size
  const pulses=heroSkills.map((_,i)=>signal('pulse',i,null))
  const bursts=heroSkills.map((_,i)=>signal('burst',i,null))
  const casts=towerSkills.map((_,i)=>signal('cast',0,i))
  assert.equal(unique([...pulses,...bursts,...casts]),heroSkills.length*2+towerSkills.length)
  assert.ok(pulses.every(notes=>notes.length<=2&&notes.every(n=>n[3]<.04)))
  const echo=signal('burst',9,null,{repeat:true})
  assert.ok(echo.length<bursts[9].length)
  assert.equal(signal('dragon',0,6).length,2)
})

test('Placering og begge træningstrin har hver sit signal, og tætte pulser dæmpes',()=>{
  const {audio,notes}=record()
  const data={hero:12,p:{x:4}}
  audio.emit('placeHero',{...data,rank:1})
  const start=notes.splice(0).length
  audio.emit('trainHero',{...data,rank:2})
  const second=notes.splice(0).length
  audio.ctx.currentTime=2
  audio.emit('trainHero',{...data,rank:3})
  assert.ok(start>0&&second>start&&notes.length>second)
  notes.length=0
  for(let i=0;i<100;i++)audio.emit('pulse',data)
  assert.equal(notes.length,2)
  audio.ctx.currentTime+=.55
  audio.emit('pulse',data)
  assert.equal(notes.length,4)
})

test('Fire landsdele har egne melodier, roligere mellemspil og to lette overgangstakter',()=>{
  const {audio,notes}=record()
  const melodies=new Set()
  for(let i=0;i<4;i++){
    audio.scene(i,'ready',true)
    const verse=running=>{
      for(let tick=0;tick<48;tick++)audio.beat(tick,.23,tick*.23,running)
      return notes.splice(0)
    }
    const calm=verse(false),active=verse(true)
    assert.ok(calm.length>0&&calm.length<active.length)
    assert.ok(active.every(([,hz])=>Number.isFinite(hz)&&hz>0))
    melodies.add(JSON.stringify(active.map(([kind,hz])=>[kind,hz])))
    for(let tick=48;tick<60;tick++)audio.beat(tick,.23,0,true)
    assert.ok(notes.length>0&&notes.length<active.length/8)
  }
  assert.equal(melodies.size,4)
})

test('Musik og master gemmes hver for sig, og skjulte faner er lydløse',t=>{
  const memory=new Map()
  const page=new EventTarget()
  for(const [key,value] of Object.entries({
    document:page,localStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}
  })){
    const old=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{value,configurable:true})
    t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key])
  }
  const locked=new AudioFX()
  locked.scene(0,'ready')
  locked.emit('start')
  assert.ok(!locked.ctx&&!locked.timer)

  const {audio,notes}=record()
  t.after(()=>audio.stopMusic())
  audio.scene(0,'running')
  const timer=audio.timer
  assert.ok(timer)
  audio.unlock()
  assert.equal(audio.timer,timer)
  audio.toggleMusic()
  assert.ok(!audio.timer&&!new AudioFX().music)
  audio.emit('coin',{type:'s'})
  assert.equal(notes.length,1)
  audio.toggle()
  audio.toggleMusic()
  const next=new AudioFX()
  assert.ok(next.music&&next.muted&&!audio.timer)
  audio.toggle()
  assert.ok(audio.timer&&!new AudioFX().muted)

  page.hidden=true
  page.dispatchEvent(new Event('visibilitychange'))
  assert.ok(!audio.timer&&!audio.audible)
  assert.equal(audio.ctx.state,'suspended')
  page.hidden=false
  page.dispatchEvent(new Event('visibilitychange'))
  assert.ok(audio.timer&&audio.audible)
  audio.scene(0,'running',true)
  assert.ok(!audio.timer)
  audio.scene(0,'won')
  assert.ok(!audio.timer)
})

test('Skyderne huskes hver for sig og afviser ugyldige værdier',t=>{
  const data=new Map([['sk-volume-effects','750'],['sk-volume-music','0']])
  const prior=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const value={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value})
  t.after(()=>{if(prior)Object.defineProperty(globalThis,'localStorage',prior);else delete globalThis.localStorage})
  const audio=new AudioFX()
  assert.deepEqual(audio.levels,{music:0,effects:75,speech:80})
  audio.setVolume('music',32)
  audio.setVolume('music',NaN)
  audio.setVolume('effects',105)
  audio.setVolume('other',50)
  audio.setVolume('speech',26)
  assert.deepEqual(new AudioFX().levels,{music:32,effects:100,speech:26})
  assert.equal(data.size,3)
  audio.setVolume('effects',-2)
  assert.equal(new AudioFX().levels.effects,0)
})

test('En prøve i pausen og den normale musik bruger kun én timer',t=>{
  const {audio}=record()
  t.after(()=>audio.stopMusic())
  audio.scene(0,'running',true,10)
  assert.equal(audio.wave,10)
  assert.ok(!audio.timer)
  audio.startMusic(true)
  const first=audio.timer
  assert.ok(first&&audio.previewing)
  audio.startMusic(true)
  assert.equal(audio.timer,first)
  audio.scene(0,'running',false,10)
  assert.ok(!audio.previewing&&audio.timer&&audio.timer!==first)
  audio.scene(1,'ready')
  assert.equal(audio.song.name,'Lyng over heden')
  audio.toggleMusic()
  audio.startMusic(true)
  assert.ok(!audio.previewing&&!audio.timer)
})

test('Alle 23 orkesteroptagelser indgår i gyldige musikstemmer',()=>{
  const {audio}=record(),used=new Set()
  audio.sample=(name,volume,delay,pan,speed,score,length)=>{
    assert.ok(volume>0&&volume<1&&delay>=0&&Math.abs(pan)<=1)
    assert.ok(speed>.45&&speed<2&&score&&length>0)
    used.add(name)
    return true
  }
  for(let i=0;i<4;i++)for(const live of [false,true])for(const wave of [1,10]){
    audio.scene(i,live?'running':'ready',true,wave)
    audio.variation=0
    const step=20/(audio.song.pace*(live?1:.74))
    for(let n=0;n<120;n++)audio.beat(n,step,n*step,live)
  }
  assert.equal(used.size,23)
})
