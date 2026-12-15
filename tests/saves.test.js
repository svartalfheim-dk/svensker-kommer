import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,maps} from '../src/game.js'
import {longModes} from '../src/felttog.js'
import {checkpoint,readProgress,roundKey,storageWarning,loadRound,journeyKey,readJourney,writeJourney,journeyState,validJourney,
  readProfiles,currentMode,starsKey,recordKey,modeKey,roundState} from '../src/progress.js'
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
function campaigns(){
  const hud=fixture(),{app}=hud
  app.profiles=readProfiles()
  app.profiles.quick.best=app.best
  app.mode='hard'
  app.audio.levels.speech=0
  for(const [n,mode] of longModes.entries()){
    const g=new Game(4,undefined,mode),p=app.profiles[mode]
    assert.ok(g.chooseHero(n)&&g.placeHero(8)&&g.build(2,n+9))
    g.wave=g.waveCount
    g.heroXP=g.wave-1
    g.kills=1200
    if(mode==='easy')g.state='won'
    if(mode==='hard'){
      g.state='won'
      assert.ok(g.continueEndless())
      g.before=roundState(g)
      assert.ok(g.sell(2)&&g.build(2,5))
      app.game=g
    }
    p.progress[4]=checkpoint(g)
    p.best[4]=n+1
    p.records[4]=g.wave-(g.state==='won'?0:1)
  }
  app.progress=app.profiles.hard.progress
  app.best=app.profiles.hard.best
  return hud
}
test('De fire spil på samme bane har egne runder, stjerner og rekorder. Stemmer kan være slået helt fra',t=>{
  const storage=install(t),hud=campaigns()
  const data=decodeSave(encodeSave(gameData(hud)))
  assert.equal(data.speechVolume,0)
  assert.equal(data.rounds[4].hero,11)
  assert.deepEqual(data.stars.slice(0,3),[1,0,3])
  storage.data.clear()
  storage.setItem('sk-volume-speech','80')
  storage.setItem(roundKey(11,'easy'),'fjernes')
  restoreSave(data)
  const profiles=readProfiles()
  assert.equal(currentMode(),'hard')
  assert.equal(storage.getItem('sk-volume-speech'),'0')
  assert.equal(storage.getItem(roundKey(11,'easy')),null)
  assert.deepEqual(profiles.quick.progress,data.rounds)
  assert.deepEqual(profiles.quick.best,data.stars)
  for(const [n,mode] of longModes.entries()){
    assert.deepEqual(profiles[mode].progress,hud.app.profiles[mode].progress)
    assert.equal(profiles[mode].best[4],n+1)
    assert.equal(profiles[mode].records[4],hud.app.profiles[mode].records[4])
  }
  const easy=loadRound(4,profiles.easy.progress[4])
  assert.equal(easy.state,'won')
  assert.ok(easy.continueEndless())
  assert.equal(easy.wave,41)
  const hard=loadRound(4,profiles.hard.progress[4])
  assert.equal(hard.mode,'hard')
  assert.ok(hard.endless)
  assert.equal(hard.wave,81)
  assert.equal(hard.pads[2].tower.stats.income,5)
  assert.equal(hard.before.pads[2].type,11)
  hud.app.audio.levels.speech=100
  restoreSave(decodeSave(encodeSave(gameData(hud))))
  assert.equal(storage.getItem('sk-volume-speech'),'100')
})
test('Ældre SK1-koder genåbner Hurtig og erstatter alle spil. Lokal stemmestyrke bevares',t=>{
  const storage=install(t),old=decodeSave(encodeSave(gameData(fixture())))
  restoreSave(gameData(campaigns()))
  assert.equal(currentMode(),'hard')
  assert.ok(storage.getItem(roundKey(4,'easy')))
  restoreSave(old)
  assert.equal(currentMode(),'quick')
  assert.equal(storage.getItem('sk-volume-speech'),'0')
  assert.deepEqual(readProgress(),old.rounds)
  for(const mode of longModes){
    for(const key of [roundKey(4,mode),starsKey(mode),recordKey(mode)])assert.equal(storage.getItem(key),null)
  }
})
test('Afviser forbyttede sværhedsgrader, ukendte profiler og ugyldige lydstyrker eller rekorder',t=>{
  const storage=install(t),original=gameData(campaigns()),before=new Map(storage.data)
  const quick=original.rounds[4],first=roundState(new Game(4,undefined,'easy'))
  for(const change of [
    d=>d.campaigns=null,d=>d.campaigns.mode='constructor',d=>d.campaigns.quick=d.campaigns.easy,
    d=>delete d.campaigns.normal,d=>d.campaigns.normal.extra=true,d=>d.campaigns.hard.rounds.pop(),
    d=>d.campaigns.easy.rounds[4]=quick,d=>d.rounds[4]=first,d=>d.campaigns.normal.rounds[4]=first,
    d=>d.campaigns.hard.rounds[4].before.mode='easy',d=>d.campaigns.hard.rounds[4].endless=false,
    d=>d.campaigns.hard.stars[2]=4,d=>d.campaigns.easy.records.pop(),d=>d.campaigns.easy.records[3]=-1,
    d=>d.campaigns.easy.records[3]=Number.MAX_SAFE_INTEGER+1,d=>d.campaigns.easy.records[3]=3.5,
    d=>d.speechVolume=-1,d=>d.speechVolume=101,d=>d.speechVolume=1.5,d=>d.speechVolume='0'
  ]){
    const data=structuredClone(original)
    change(data)
    assert.throws(()=>encodeSave(data),/ugyldige/)
    assert.throws(()=>restoreSave(data),/ugyldige/)
    assert.deepEqual(storage.data,before)
  }
})
test('Mislykket gendannelse ruller også nye profiler, rekord og stemmestyrke tilbage',t=>{
  const storage=install(t),data=gameData(campaigns()),{removeItem}=storage
  storage.data.clear()
  storage.setItem(modeKey,'easy')
  storage.setItem('sk-volume-speech','80')
  storage.setItem(roundKey(6,'normal'),'gammel runde')
  const before=new Map(storage.data)
  storage.removeItem=key=>{
    if(key===roundKey(6,'normal'))throw Error('Fyldt')
    removeItem(key)
  }
  assert.throws(()=>restoreSave(data),/uændrede/)
  assert.deepEqual(storage.data,before)
})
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
