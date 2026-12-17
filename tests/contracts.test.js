import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,trainingCost} from '../src/game.js'
import {canHit} from '../src/felttog.js'
import {quizAnswer} from '../src/quiz.js'
import {steder} from '../src/steder.js'
import {profiles} from '../src/svenskere.js'
import {buildAdvice} from '../src/opslag.js'
import {journeyState,validJourney,loadRound,roundState} from '../src/progress.js'

// Svarene er eksempler fra kontrakterne. Beregn dem aldrig med koden under prøve.
const longGame=()=>new Game(0,undefined,'easy')
test('action.place',()=>{
  const g=longGame(),before=roundState(g)
  const site=g.site(.17,18.3,-1)
  assert.deepEqual([site.x,site.z],[0,18.5])
  assert.ok(site.ok&&site.i===-1)
  const i=g.locate(site,-1)
  assert.deepEqual(roundState(g),before)
  assert.ok(g.placeHero(i))
  const placed=roundState(g)
  assert.equal(g.site(1,18,0).ok,false)
  const j=g.locate(g.site(5,18,0),0)
  assert.ok(j>=0)
  g.terrain=()=> 'Bygningen spærrer.'
  assert.equal(g.build(j,0),false)
  assert.equal(g.pads.length,i+1)
  assert.deepEqual(roundState(g),placed)
})

test('action.buy',()=>{
  const g=longGame()
  g.coins=1000
  g.discount=15
  const i=g.locate(g.site(0,18,8),8)
  assert.ok(g.build(i,8))
  assert.equal(g.coins,890)
  assert.ok(g.build(0,5))
  const before=roundState(g)
  assert.match(buildAdvice(g,5).reason,/mønt/i)
  assert.equal(g.locate(g.site(6,18,5),5),-1)
  assert.equal(g.build(1,5),false)
  assert.deepEqual(roundState(g),before)
  assert.ok(g.sell(0))
  assert.equal(buildAdvice(g,5).reason,'')
  assert.ok(g.build(1,5))
})

test('action.quote',()=>{
  const g=longGame()
  g.coins=75
  g.discount=15
  assert.deepEqual(buildAdvice(g,8),{price:110,reason:'',missing:35})
  g.coins=600
  assert.ok(g.build(0,5))
  assert.match(buildAdvice(g,5).reason,/mønt/i)
})

test('action.level',()=>{
  assert.deepEqual([0,1,2,3,4,5,6,7,10].map(trainingCost),[120,80,40,220,165,110,55,0,0])
})

test('action.train',()=>{
  const g=longGame()
  assert.ok(g.placeHero(0))
  g.heroXP=1
  g.coins=79
  assert.equal(g.trainHero(),false)
  assert.deepEqual([g.heroXP,g.coins],[1,79])
  for(const [cost,xp,rank,left] of [[80,3,2,0],[220,7,3,140]]){
    g.coins=cost+left
    assert.equal(g.trainCost,cost)
    assert.ok(g.trainHero())
    assert.deepEqual([g.heroXP,g.heroRank,g.coins],[xp,rank,left])
  }
  assert.equal(g.trainHero(),false)
  assert.deepEqual([g.heroXP,g.coins],[7,140])
  g.heroXP=1
  g.start()
  assert.equal(g.trainHero(),false)
  assert.deepEqual([g.heroXP,g.coins],[1,140])
})

test('action.guests',()=>{
  const blocked={s:[],r:[],v:[],h:[],k:[0],i:[2],b:[10],c:[1],m:[3],l:[6,9],f:[]}
  for(const [type,immune] of Object.entries(blocked)){
    for(let i=0;i<12;i++)
      assert.equal(canHit(i,{type}),![4,5,...immune].includes(i),type+' / '+i)
    const {counters}=profiles[type]
    assert.ok(new Set(counters).size>=2&&counters.every(i=>canHit(i,{type})))
  }
  assert.equal(profiles.i.rule,'Frost virker ikke.')
})

function upgraded(g,i,type){
  g.coins=5000
  assert.ok(g.build(i,type)&&g.upgrade(i)&&g.upgrade(i,1))
}

test('action.target',()=>{
  for(const [tower,type] of [[2,'i'],[8,'b']]){
    const g=longGame()
    upgraded(g,0,tower)
    g.start()
    const {x,z}=g.pads[0],e=g.enemies[0]
    g.enemies=[e]
    Object.assign(e,{x,z,type,d:9,hp:5000,max:5000})
    g.strike(g.pads[0])
    assert.equal(e.hp<5000,type==='b')
    assert.equal(g.castTower(0),type==='b')
    assert.deepEqual([e.slow,e.stop,e.push],[0,0,0])
  }
})

test('action.cast',()=>{
  const g=longGame()
  upgraded(g,0,0)
  upgraded(g,1,0)
  g.start()
  const e=g.enemies[0]
  g.enemies=[]
  assert.equal(g.castTower(0),false)
  assert.equal(g.casts.size,0)
  g.enemies=[e]
  for(const [i,p] of g.pads.slice(0,2).entries()){
    Object.assign(e,{x:p.x,z:p.z,hp:500})
    assert.equal(g.castTower(i),i===0)
  }
  assert.equal(e.hp,500)
})

test('action.wave',()=>{
  for(const [mode,goal] of Object.entries({quick:10,easy:40,normal:60,hard:80})){
    const g=new Game(0,undefined,mode)
    assert.equal(g.waveCount,goal)
    if(mode==='quick')continue
    for(let w=1;w<=goal+10;w++){
      g.endless=w>goal
      assert.equal(g.planFor(w).royal,w%10===0)
    }
  }
})

test('action.restore',()=>{
  const g=new Game()
  g.hero=1
  g.wave=6
  assert.ok(g.placeHero(g.locate(g.site(0,18,-1),-1)))
  assert.ok(g.trainHero())
  assert.ok(g.placeHero(g.locate(g.site(-3,18,-1),-1)))
  assert.ok(g.build(g.locate(g.site(6,18,0),0),0))
  const saved=roundState(g)
  assert.deepEqual(roundState(loadRound(0,saved)),saved)
  assert.deepEqual(roundState(loadRound(0,saved,undefined,'hard')),roundState(new Game(0,undefined,'hard')))
})

test('action.journey',()=>{
  const g=new Game()
  const types=[0,1,2,6]
  g.trip={id:'kbh',stage:0,types,hero:1,origin:0}
  g.hero=1
  g.state='won'
  for(const stage of [1,2]){
    const saved=JSON.parse(JSON.stringify(journeyState(g)))
    assert.ok(validJourney(saved))
    assert.deepEqual(saved.trip,{id:'kbh',stage,types,hero:1,origin:0})
    g.trip=saved.trip
  }
  assert.equal(journeyState(g),null)
})

test('action.quiz',()=>{
  for(const [index,{kort}] of steder.entries()){
    assert.equal(kort.length,3)
    const right=kort[0].rigtigt
    for(const answer of [right,null,(right+1)%3]){
      const g=new Game(index,undefined,'easy')
      const {lives,coins}=g
      g.start()
      const correct=answer===right
      assert.equal(quizAnswer(g,0,answer).correct,correct)
      assert.equal(quizAnswer(g,0,right),null)
      assert.equal(quizAnswer(g,1,0),null)
      assert.deepEqual([g.lives,g.coins],[lives,coins+(correct?20:0)])
    }
  }
})
