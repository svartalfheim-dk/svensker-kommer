import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,troops} from '../src/game.js'
import {debut,canHit} from '../src/felttog.js'
import {visitors,profiles,quickDebut,waveFacts} from '../src/svenskere.js'
import {missions,setupMission} from '../src/missioner.js'
import {steder} from '../src/steder.js'
import {quizAnswer,quizDue,quizGold} from '../src/quiz.js'
import {loadRound,roundState,journeyState,validJourney,validRound,validJournal,quizCheckpoint,readJournal,readJourney,checkpoint} from '../src/progress.js'
import {gameData,encodeSave,decodeSave,restoreSave} from '../src/saves.js'

function storage(t){
  const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const data=new Map()
  const value={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)}
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value})
  t.after(()=>{if(before)Object.defineProperty(globalThis,'localStorage',before);else delete globalThis.localStorage})
}

function start(id,stage=0){
  const m=missions[id],g=new Game(m.route[stage])
  g.trip={id,stage,hero:m.hero??0,types:m.types??[0,1,2,6],origin:2}
  setupMission(g)
  g.before=roundState(g)
  return g
}

test('Alle svenske opslag har sande modtræk, første bølge og samme livspoint som i kampen',()=>{
  assert.deepEqual(new Set(visitors),new Set(Object.keys(troops)))
  for(const id of visitors){
    const {look,find:tip,counters,joke}=profiles[id]
    assert.ok(look&&tip&&joke&&counters.length>=2)
    for(const tower of counters)assert.ok(canHit(tower,{type:id}))
    for(const mode of ['quick','hard']){
      const g=new Game(0,undefined,mode)
      const wave=Array.from({length:g.waveCount},(_,i)=>i+1).find(n=>g.planFor(n).queue.includes(id))
      assert.equal(wave,mode==='quick'?quickDebut[id]:debut[id])
      if(!wave)continue
      g.wave=wave
      const seen=[]
      g.onVisitor=type=>seen.push(type)
      const preview=waveFacts(g,id,wave)
      assert.equal(seen.length,0)
      g.start()
      while(g.queue.length)g.spawn()
      const group=g.enemies.filter(e=>e.type===id)
      assert.equal(seen.filter(type=>type===id).length,group.length)
      assert.equal(preview.count,group.length)
      assert.ok(group.every(e=>preview.hp.includes(e.max)))
      assert.equal(waveFacts(g,id,wave).alive,group.length)
    }
  }
})

test('Rigtigt, forkert og spring over følger med ved genåbning og nyt forsøg uden dobbelt guld',t=>{
  storage(t)
  for(const answer of [0,1,null]){
    const g=loadRound(0,null),expected=answer===steder[0].kort[0].rigtigt?quizGold:0
    const before=g.before.coins
    assert.ok(g.placeHero(2)&&g.build(1,0))
    g.start()
    const saved=checkpoint(g)
    g.coins+=120
    quizAnswer(g,0,answer)
    const snapshot=quizCheckpoint(g,saved)
    assert.equal(snapshot.coins,saved.coins+expected)
    assert.equal(snapshot.before.coins,before+expected)
    assert.deepEqual(quizCheckpoint(g,snapshot),snapshot)
    assert.equal(g.before.coins,before+expected)
    assert.ok(validRound(g.map,snapshot))
    g.state='lost'
    assert.deepEqual(checkpoint(g),g.before)
    for(const state of [snapshot,g.before]){
      const retry=loadRound(0,state)
      retry.start()
      retry.spent=6
      assert.equal(quizDue(retry,()=>0),null)
      assert.equal(quizAnswer(retry,0,1),null)
      assert.equal(retry.coins,state.coins)
    }
  }
})

test('En kopi flytter alle seks missioner, valget før Aarhus, quizsvar og mødte svenskere',t=>{
  storage(t)
  const journeys={}
  for(const id of Object.keys(missions)){
    const g=start(id,id==='jylland'?1:0)
    if(id==='jylland')g.state='won'
    const d=journeys[id]=journeyState(g)
    d.active=id==='jylland'
    if(id==='bager'){
      g.start()
      quizAnswer(g,2,steder[g.index].kort[2].rigtigt)
      d.round=quizCheckpoint(g,d.round)
    }
    assert.ok(validJourney(d))
  }
  assert.equal(journeys.jylland.trip.swap,true)
  const app={journeys,game:start('jylland'),met:new Set(['s','f']),completed:new Set(['ski']),quizEnabled:true,
    progress:[],best:[],seals:new Set(),buns:new Set(),audio:{levels:{effects:75,music:65},music:true,muted:false},speed:3}
  const data=decodeSave(encodeSave(gameData({app})))
  restoreSave(data)
  assert.deepEqual(readJournal(),{met:app.met,completed:app.completed,quizEnabled:true})
  for(const id of Object.keys(missions))assert.deepEqual(readJourney(id),journeys[id])
  assert.equal(readJourney('bager').round.coins,missions.bager.gold+quizGold)
  delete data.missions
  delete data.journal
  delete data.journey.trip.id
  restoreSave(decodeSave(encodeSave(data)))
  assert.deepEqual(readJourney(),data.journey)
  assert.equal(readJourney('bager'),null)
  assert.equal(readJournal().met.size,0)
  assert.equal(readJournal().quizEnabled,false)
})

test('Ugyldige mærker, ekstra gæt, uautoriseret bytte og forbudte missionstøtter afvises',()=>{
  const j={met:['s'],completed:['ski'],quizEnabled:true}
  assert.ok(validJournal(j))
  for(const patch of [{met:['s','s']},{met:['x']},{completed:['constructor']},{quizEnabled:1}])assert.ok(!validJournal({...j,...patch}))
  for(const id of ['ur','ski']){
    const g=start(id)
    assert.ok(g.build(0,id==='ur'?0:8))
    const save=journeyState(g)
    const {pads}=save.round
    if(id==='ur')for(let i=1;i<4;i++)pads[i]=pads[0]
    else pads[1]={...pads[0],type:10}
    assert.ok(!validJourney(save))
  }
  const g=start('eventyr'),data=journeyState(g)
  data.trip.swap=true
  assert.ok(!validJourney(data))
  const fake={card:1,wave:1,correct:true}
  assert.ok(!validRound(g.map,{...data.round,quiz:[fake,fake]}))
})
