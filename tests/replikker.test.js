import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,maps,troops,total} from '../src/game.js'
import {Banter,lines,exchanges,local,reactions} from '../src/replikker.js'
import {AudioFX} from '../src/audio.js'

test('Alle steder og tropper har korte svenske replikker uden dubletter',()=>{
  assert.deepEqual(Object.keys(local).sort(),maps.map(m=>m.name).sort())
  assert.deepEqual(Object.keys(lines).sort(),Object.keys(troops).sort())
  assert.ok(exchanges.every(pair=>pair.length===2))
  const texts=[lines,local,exchanges,reactions].flatMap(b=>Object.values(b).flat())
  assert.ok(texts.length>=120)
  assert.equal(new Set(texts).size,texts.length)
  for(const text of texts)assert.ok(text.length>0&&text.length<=30,text)
})

test('Personlige replikker og samtaler trækkes uden gentagelser',()=>{
  const banter=new Banter()
  for(const pool of [exchanges,...Object.values(lines),...Object.values(reactions)]){
    let last
    for(let i=0;i<4;i++){
      const cycle=pool.map(()=>banter.pick(pool))
      assert.notEqual(cycle[0],last)
      assert.deepEqual(new Set(cycle),new Set(pool))
      last=cycle.at(-1)
    }
  }
})

function simulate(g,banter,speed=1,seconds=16){
  const events=[]
  g.start()
  for(let i=0;i<seconds*60&&g.state==='running';i++){
    for(let step=0;step<speed;step++)g.tick(1/60)
    const line=banter.next(g,1/60)
    if(!line)continue
    assert.ok(g.enemies.includes(line.actor))
    assert.ok(line.text)
    if(events.length)assert.ok(i/60>=events.at(-1).time+events.at(-1).life)
    events.push({...line,time:i/60})
  }
  return events
}

test('Første svar kommer fra en anden svensker og når frem ved alle tre hastigheder',()=>{
  for(const speed of [1,2,3]){
    const g=new Game(),talk=new Banter()
    g.placeHero(1);g.build(0,0);g.build(2,1);g.build(3,2)
    const [opening,reply]=simulate(g,talk,speed)
    assert.equal(reply.reply,true)
    assert.notEqual(reply.actor,opening.actor)
    assert.ok(exchanges.some(([a,b])=>a===opening.text&&b===reply.text))
    assert.equal(g.wave,2)
    assert.equal(g.lives,20)
    assert.equal(talk.next(g,15),undefined)
  }
})

test('På alle 170 bølger er der plads til højst tre bobler, og kongen taler selv',()=>{
  const talk=new Banter()
  for(const [index,map] of maps.entries()){
    for(let wave=1;wave<=total;wave++){
      const g=new Game(index)
      g.wave=wave
      const events=simulate(g,talk)
      assert.ok(events.length>=1&&events.length<=3)
      if(wave===2)assert.equal(events[0].text,local[map.name])
      if([5,9,10].includes(wave))assert.ok(events.some(e=>e.actor.type==='b'&&lines.b.includes(e.text)))
      for(const event of events){
        if(exchanges.some(([a,b])=>a===event.text||b===event.text))continue
        assert.ok(event.text===local[map.name]||lines[event.actor.type].includes(event.text))
      }
    }
  }
})

test('Reaktioner på ællinger, vind, frost og Ravdragen følger situationen på banen',()=>{
  for(const signal of Object.keys(reactions)){
    const g=new Game(),talk=new Banter()
    g.wave=3;g.start()
    const first=talk.next(g,.25)
    const e=g.enemies[2]
    if(signal==='dragon')g.dragon={left:5}
    else e[{wind:'gust',frost:'slow',duck:'duck'}[signal]]=1
    assert.equal(talk.next(g,first.life/2),undefined)
    const response=talk.next(g,4)
    if(signal!=='dragon')assert.equal(response.actor,e)
    assert.ok(reactions[signal].includes(response.text))
    const third=talk.next(g,4)
    assert.ok(!third||!reactions[signal].includes(third.text))
  }
})

test('En replik kan vente på sit svar under baneskift',()=>{
  const a=new Game(),b=new Game(4),talk=new Banter()
  a.start();b.start()
  const x=talk.next(a,.25),y=talk.next(b,.25)
  const reply=(g,line)=>assert.equal(talk.next(g,4).text,exchanges.find(([q])=>q===line.text)[1])
  reply(b,y);reply(a,x)
})

test('Svar har en anden tonegang og følger den talendes side af banen',()=>{
  const audio=new AudioFX(),notes=[]
  audio.ctx={currentTime:0}
  audio.play=(...args)=>notes.push(args)
  const actor={x:-10,type:'s'}
  audio.emit('quip',{actor,reply:false})
  audio.ctx.currentTime+=2;actor.x=10
  audio.emit('quip',{actor,reply:true})
  assert.equal(notes.length,4)
  assert.ok(notes[0][1]<notes[1][1]&&notes[2][1]>notes[3][1])
  assert.ok(notes[0][6]<0&&notes[2][6]>0)
})
