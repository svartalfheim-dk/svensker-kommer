import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,maps,troops} from '../src/game.js'
import {longModes,modes,debut,canHit,visitorStats} from '../src/felttog.js'
import {loadRound,validRound,roundState,checkpoint} from '../src/progress.js'

test('Alle 3.060 lange bølger viser korrekte hold og medregner kongens reserve',()=>{
  let count=0
  for(const mode of longModes)for(const id of maps.keys()){
    const g=new Game(id,undefined,mode)
    const {gold,lives,waves}=modes[mode]
    assert.deepEqual([g.coins,g.lives,g.waveCount],[gold,lives,waves])
    for(let w=1;w<=waves;w++){
      g.wave=w
      const {queue,royal,delay}=g.plan
      assert.equal(royal,w%10===0)
      assert.equal(queue.split('b').length-1,Number(royal))
      if(royal)assert.ok(queue.endsWith('rrrr'))
      assert.ok(queue.length<=48&&delay>=.31)
      for(const type of queue)assert.ok(troops[type]&&debut[type]<=w)
      g.state='ready'
      g.enemies=[]
      g.start()
      assert.equal(g.remaining,queue.length)
      assert.equal(g.reserve,royal?4:0)
      assert.equal(g.enemies.map(e=>e.type).join('')+g.queue.join('')+'r'.repeat(g.reserve),queue)
      count++
    }
  }
  assert.equal(count,3060)
})

test('Immunitet gælder også klyngetræf, lynhop, magnet og frost',()=>{
  for(const [type,immune] of [[0,'k'],[1,'c'],[2,'i'],[3,'m'],[6,'l'],[9,'l'],[10,'b']]){
    const g=new Game(0,undefined,'easy')
    assert.ok(g.build(0,type))
    const pad=g.pads[0]
    g.start()
    const [a,b]=g.enemies
    g.enemies=[a,b]
    Object.assign(a,{x:pad.x+1,z:pad.z,type:immune,magnet:1})
    Object.assign(b,{x:pad.x+2,z:pad.z,magnet:1})
    assert.equal(canHit(type,a),false)
    g.strike(pad)
    assert.equal(a.hp,a.max)
    assert.equal(a.slow,0)
    assert.equal(a.stop,0)
    assert.ok(b.hp<b.max)
  }
})

test('Fladpakken åbner to løbere uden ekstra dusør',()=>{
  const g=new Game(0,undefined,'normal')
  g.wave=22
  g.start()
  const box=g.enemies.find(e=>e.type==='f')
  const n=g.remaining,coins=g.coins
  box.hp=0
  g.tick(1/60)
  assert.equal(g.remaining,n+1)
  assert.equal(g.coins,coins+box.stats.bounty)
  for(const e of g.enemies.slice(-2)){
    assert.equal(e.type,'r')
    assert.equal(e.stats.bounty,0)
  }
})

test('Den sidste konge afgør de lange kampe, selv med et skjold',()=>{
  for(const mode of longModes){
    const g=new Game(0,undefined,mode)
    g.wave=g.waveCount
    g.start()
    g.shield=10
    g.boss.d=g.route.length
    g.tick(1/60)
    assert.equal(g.state,'lost')
    assert.equal(g.lives,0)
  }
})

test('Én mønt i lange spil, inklusive ved genåbning, med uændret rækkevidde for vagten',()=>{
  const quick=new Game()
  assert.equal(quick.specs(5,3).income,95)
  for(const mode of longModes){
    const g=new Game(0,undefined,mode)
    assert.equal(g.specs(0,2,true).range,quick.specs(0,2,true).range)
    assert.deepEqual([1,2,3].map(rank=>g.specs(5,rank).income),[5,10,15])
    assert.equal(g.specs(5,3,false,1).income,10)
    assert.ok(g.build(0,5))
    assert.ok(!g.build(1,5))
    const data=roundState(g)
    assert.equal(loadRound(0,data).pads[0].tower.stats.income,5)
    data.pads[1]=data.pads[0]
    assert.ok(!validRound(g.map,data))
  }
})

test('Sen spurt og forstærket fortrop har hver sit tidspunkt',()=>{
  const g=new Game(0,undefined,'hard')
  assert.ok(!g.planFor(39).sprint&&!g.planFor(59).shell)
  g.wave=69
  g.start()
  assert.ok(g.march.shell&&g.march.sprint)
  const [runner]=g.enemies
  g.sent=6
  const base=visitorStats(g,runner.type,troops[runner.type])
  assert.ok(Math.abs(runner.max-base.hp*1.6)<2)
  const d=runner.d=g.route.length*.7
  g.tick(1/60)
  assert.ok(Math.abs(runner.d-d-1.45*runner.stats.speed/60)<1e-8)
})

test('Sejr, frit spil og nyt forsøg kan gemmes for hver sværhedsgrad',t=>{
  const original=globalThis.localStorage
  globalThis.localStorage={setItem(){}}
  t.after(()=>{if(original)globalThis.localStorage=original;else delete globalThis.localStorage})
  for(const mode of longModes){
    const g=new Game(0,undefined,mode)
    assert.ok(!g.continueEndless())
    g.wave=g.waveCount
    g.heroXP=g.wave-1
    g.placeHero(0)
    g.build(1,11)
    g.state='won'
    const victory=checkpoint(g)
    const next=loadRound(0,victory)
    assert.equal(next.state,'won')
    assert.ok(next.continueEndless())
    assert.equal(next.wave,g.wave+1)
    assert.equal(next.waveCount,Infinity)
    const save=next.before=roundState(next)
    next.sell(1)
    next.state='lost'
    const recovered=loadRound(0,checkpoint(next))
    assert.deepEqual(roundState(recovered),save)
    assert.ok(recovered.endless)
    assert.ok(recovered.planFor(10000).queue.length<=48)
    assert.ok(!validRound(g.map,{...save,endless:false}))
    assert.ok(!validRound(g.map,{...save,wave:g.wave}))
    assert.ok(!validRound(g.map,{...save,mode:'ukendt'}))
    assert.ok(!validRound(g.map,{before:null}))
  }
})
