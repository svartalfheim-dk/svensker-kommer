import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,maps} from '../src/game.js'
import {checkpoint,readProgress,roundKey,storageWarning,loadRound,journeyKey,readJourney,writeJourney,journeyState,validJourney} from '../src/progress.js'
import {gameData,encodeSave,decodeSave,restoreSave} from '../src/saves.js'

function install(t){
  const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const data=new Map([['udenfor-spillet','privat']])
  const value={data,getItem:key=>data.get(key)??null,setItem:(key,v)=>data.set(key,String(v)),removeItem:key=>data.delete(key)}
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value})
  t.after(()=>{if(before)Object.defineProperty(globalThis,'localStorage',before);else delete globalThis.localStorage})
  return value
}
function fixture(){
  const game=new Game(4)
  assert.ok(game.chooseHero(11)&&game.placeHero(8))
  const i=game.locate(game.site(1.5,15,0),0)
  assert.ok(game.build(i,0)&&game.upgrade(i)&&game.upgrade(i,1))
  const progress=maps.map(()=>null)
  progress[4]=checkpoint(game)
  const other=new Game(1)
  other.wave=7;other.heroXP=6
  progress[1]=checkpoint(other)
  game.start()
  game.tick(1/60)
  game.coins=0
  game.lives=6
  return {seenPractice:true,app:{
    speed:3,best:[1,,3],seals:new Set(['0-0','1-2','16-1']),buns:new Set([2]),
    audio:{muted:true,music:true,levels:{effects:0,music:86}},
    progress,game,extra:'skal ikke eksporteres'
  }}
}
test('Koden flytter alle baner og husker frit forsvar, lyd og tempo ved bølgens start',t=>{
  const storage=install(t),hud=fixture()
  const data=gameData(hud)
  const code=encodeSave(data)
  assert.ok(code.startsWith('SK1.'))
  assert.deepEqual(decodeSave('  '+code.slice(0,84)+'\r\n'+code.slice(84)+' '),data)
  assert.ok(!JSON.stringify(data).includes('skal ikke eksporteres'))
  storage.data.clear()
  storage.setItem('tredjepart','andet')
  storage.setItem(roundKey(9),'skal fjernes')
  restoreSave(decodeSave(code))
  assert.equal(storage.getItem('tredjepart'),'andet')
  assert.equal(storage.getItem(roundKey(9)),null)
  assert.deepEqual(readProgress(),data.rounds)
  assert.equal(data.rounds[1].wave,7)
  const restored=loadRound(4,readProgress()[4])
  assert.equal(restored.map.name,'Ribe Domkirke')
  assert.equal(restored.lives,20)
  assert.equal(restored.coins,50)
  assert.equal(restored.hero,11)
  assert.equal(restored.pads.at(-1).x,1.5)
  assert.equal(restored.pads.at(-1).tower.path,1)
  assert.deepEqual(JSON.parse(storage.getItem('kbh-defense-stars')),data.stars)
  assert.deepEqual(JSON.parse(storage.getItem('kbh-stempler')),['0-0','1-2','16-1'])
  assert.deepEqual(JSON.parse(storage.getItem('sk-kanel')),[2])
  for(const [key,value] of Object.entries({
    'sk-senest':'4','sk-oevebane':'1','kbh-sound':'0','kbh-music':'1',
    'sk-volume-effects':'0','sk-volume-music':'86','sk-tempo':'3'
  }))assert.equal(storage.getItem(key),value)
})

test('Øvebanen bevarer kampagnens seneste bane og hastighed. Et fravalgt øveflag slettes',t=>{
  const storage=install(t),hud=fixture()
  storage.setItem('sk-oevebane','1')
  hud.seenPractice=false
  hud.app.returnTo={index:10,speed:2}
  const data=gameData(hud)
  restoreSave(data)
  assert.equal(storage.getItem('sk-oevebane'),null)
  assert.equal(storage.getItem('sk-senest'),'10')
  assert.equal(storage.getItem('sk-tempo'),'2')
})
test('Afviser ødelagte koder, ukendte felter og fremmede nøgler uden at ændre noget',t=>{
  const storage=install(t),original=gameData(fixture()),code=encodeSave(original)
  const before=new Map(storage.data)
  for(const bad of [null,'','SK2.'+code.slice(4),code.slice(0,-1),code+'x',code+'.',code.slice(0,24)+'x'+code.slice(25),'<script>','z'.repeat(4*1024*1024+1)]){
    assert.throws(()=>decodeSave(bad))
  }
  for(const change of [
    d=>d.rounds.pop(),d=>d.stars.push(2),d=>{d.stars[1]=-1},d=>{d.stars[1]=4},d=>{d.stars[1]='2'},
    d=>d.buns.push(2),d=>d.buns.push(99),d=>d.seals.push('0-3'),d=>d.seals.push('1-2'),
    d=>{d.effectsVolume=-1},d=>{d.musicVolume=101},d=>{d.sound='0'},d=>{d.last=17},
    d=>{d.speed=1.5},d=>{d.practice=1},d=>{d.extra='script'},d=>{d.rounds[0]=d.rounds[1]},
    d=>{d.rounds[4].sites[0]=[0,99]},d=>{d.rounds[4].pads.at(-1).extra={}},
    d=>{d.rounds[4].heroPad=d.rounds[4].pads.length-1},d=>{d.rounds[4].name='<img>'},
    d=>{d.rounds[1].__extra=true},d=>{d.rounds[4].pads.at(-1).path=3}
  ]){
    const data=structuredClone(original)
    change(data)
    assert.throws(()=>encodeSave(data))
    assert.throws(()=>restoreSave(data))
    assert.deepEqual(storage.data,before)
  }
})
test('Ved enhver mislykket skrivning rulles tidligere ændringer tilbage',t=>{
  const s=install(t),data=gameData(fixture())
  s.data.clear()
  s.setItem('sk-tempo','1')
  s.setItem(roundKey(3),'et gammelt spil')
  s.setItem('andre-data','behold mig')
  const before=new Map(s.data)
  const {setItem,removeItem}=s
  for(let failedAt=1;failedAt<=13;failedAt++){
    let writes=0
    const wrap=fn=>(...args)=>{
      if(++writes===failedAt)throw Error('Fyldt')
      fn(...args)
    }
    s.setItem=wrap(setItem)
    s.removeItem=wrap(removeItem)
    assert.throws(()=>restoreSave(data),/uændrede/)
    assert.deepEqual(s.data,before)
  }
})
test('En blokeret lagerplads giver besked og lader spilleren beholde en eksportérbar kopi',t=>{
  const s=install(t),hud=fixture()
  const {setItem}=s
  s.setItem=()=>{throw Error('Fyldt')}
  const other=new Game(3)
  hud.app.progress[3]=checkpoint(other)
  assert.match(storageWarning(),/kunne ikke gemme/)
  assert.equal(decodeSave(encodeSave(gameData(hud))).rounds[3].lives,20)
  s.setItem=setItem
  checkpoint(other)
  assert.equal(storageWarning(),'')
  s.setItem(roundKey(3),'broken')
  assert.equal(readProgress()[3],null)
  assert.match(storageWarning(),/kunne ikke læses/)
  checkpoint(other)
  assert.equal(storageWarning(),'')
})

test('Selv med en ny kontrolsum kan en fil ikke tilføje en fremmed nøgle eller ændre et banekort',t=>{
  install(t)
  const data=gameData(fixture())
  function code(d){
    const payload=Buffer.from(JSON.stringify(d),'utf8').toString('base64')
    let sum=2166136261
    for(const c of payload)sum=Math.imul(sum^c.charCodeAt(0),16777619)
    return 'SK1.'+(sum>>>0).toString(16).padStart(8,'0')+'.'+payload
  }
  assert.deepEqual(decodeSave(code(data)),data)
  assert.throws(()=>decodeSave(code({...data,'sk-fremmed':'overskriv'})),/ugyldige/)
  data.rounds[4].pads.at(-1).type=99
  assert.throws(()=>decodeSave(code(data)),/ugyldige/)
})

test('Københavnerrejsen har eget kontrolpunkt, som også følger med en spilkopi',t=>{
  const storage=install(t),hud=fixture()
  const original=storage.getItem(roundKey(1))
  const g=loadRound(1,null)
  g.trip={stage:1,hero:0,types:[0,1,2,6],origin:4}
  g.veteran=true
  assert.ok(g.placeHero(2)&&g.build(3,1))
  const journey=journeyState(g)
  writeJourney(journey)
  assert.deepEqual(readJourney(),journey)
  assert.equal(storage.getItem(roundKey(1)),original)
  hud.app.journey=journey
  hud.app.game=g
  const data=decodeSave(encodeSave(gameData(hud)))
  assert.equal(data.last,4)
  writeJourney(null)
  restoreSave(data,storage)
  assert.deepEqual(readJourney(),journey)
  assert.equal(storage.getItem(roundKey(1)),original)
  delete data.journey
  restoreSave(data,storage)
  assert.equal(readJourney(),null)
})

test('Ugyldige rejser afvises uden at påvirke kampagnen',t=>{
  const storage=install(t)
  const g=loadRound(0,null)
  g.trip={stage:0,hero:0,types:[0,1,2,6],origin:0}
  g.placeHero(2)
  g.build(3,1)
  for(const change of [
    d=>d.trip.stage=1,d=>d.trip.origin=99,d=>d.trip.types=[0,0,1,2],
    d=>d.trip.types=[0,2,3,6],d=>d.round.before.hero=1,d=>d.active='ja',
    d=>d.round.wave=11,d=>d.trip.hero=3,d=>d.round.pads[3].type=7
  ]){
    const data=journeyState(g)
    const invalid=structuredClone(data)
    change(invalid)
    assert.ok(!validJourney(invalid))
    storage.setItem(journeyKey,JSON.stringify(invalid))
    assert.equal(readJourney(),null)
    assert.match(storageWarning(),/kunne ikke læses/)
  }
  writeJourney(null)
  assert.equal(storageWarning(),'')
})
