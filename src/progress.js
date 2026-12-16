import {Game,powers,towers,maps,troops} from './game.js'
import {crowding,footprint,freePad,inBounds} from './placement.js'
import {longModes,modes} from './felttog.js'

import {missions,missionFor,setupMission,missionBuildBlock} from './missioner.js'
import {quizGold} from './quiz.js'

export const roundKey=(id,mode='quick')=>'sk-'+(mode==='quick'?'kampagne':mode)+'-1-'+id
export const starsKey=(mode='quick')=>mode==='quick'?'kbh-defense-stars':'sk-stjerner-'+mode
export const recordKey=mode=>'sk-rekord-'+mode
export const modeKey='sk-svaerhed'
export function currentMode(){
  try{
    const mode=localStorage.getItem(modeKey)
    if(longModes.includes(mode))return mode
  }catch{}
  return 'quick'
}
function results(key){
  try{
    const list=JSON.parse(localStorage.getItem(key))
    if(Array.isArray(list))return maps.map((_,i)=>Number.isSafeInteger(list[i])?list[i]:0)
  }catch{}
  return []
}
export function readProfiles(){
  return Object.fromEntries(Object.keys(modes).map(mode=>[mode,{
    sessions:[],progress:readProgress(mode),best:results(starsKey(mode)),records:results(recordKey(mode))
  }]))
}
const failed=new Set(),corrupt=new Set()
export function storageWarning(){
  if(failed.size)return 'Spillet kunne ikke gemme lokalt. Gem en kopi, før du lukker.'
  if(corrupt.size)return 'En lokal runde kunne ikke læses. Kopien indeholder kun de runder, der kan åbnes.'
  return ''
}
const valid=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
const coordinate=n=>Number.isFinite(n)&&Number.isInteger(n*2)
const only=(o,fields)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>fields.includes(k))
function validTower(t){
  return t===null||only(t,['type','rank','path','invested','aim','cd','angle'])&&valid(t.type,0,towers.length-1)&&valid(t.rank,1,3)
    &&(t.path===undefined||valid(t.path,0,t.rank===3?1:0))
    &&valid(t.aim,0,2)&&valid(t.invested,0,5000)
    &&(t.cd===undefined||Number.isFinite(t.cd))
    &&(t.angle===undefined||Number.isFinite(t.angle))
}

function validQuiz(list,wave,long){
  return list===undefined||Array.isArray(list)&&list.length<=(long?3:1)
    &&list.every((q,i)=>only(q,['card','wave','correct'])&&valid(q.card,0,2)&&valid(q.wave,1,wave)
      &&typeof q.correct==='boolean'&&(!i||q.wave>list[i-1].wave))
    &&new Set(list.map(q=>q.card)).size===list.length
}

export function validRound(map,data,nested=false){
  if(!only(data,['name','wave','coins','lives','kills','hero','heroPad','heroXP','pads','sites','before','mode','endless','won','quiz']))return false
  const long=longModes.includes(data.mode)
  if(data.mode!==undefined&&!long)return false
  const rules=modes[data.mode??'quick']
  if(data.endless!==undefined&&(!long||data.endless!==true||data.wave<=rules.waves))return false
  if(data.won!==undefined&&(!long||nested||data.won!==true||data.wave!==rules.waves||data.before))return false
  if(!validQuiz(data.quiz,data.wave,long))return false
  if(data.before!==undefined&&(nested||!data.before||data.before.wave!==data.wave||data.before.mode!==data.mode
    ||data.before.endless!==data.endless||!validRound(map,data.before,true)||JSON.stringify(data.quiz)!==JSON.stringify(data.before.quiz)))return false
  const max=Number.MAX_SAFE_INTEGER
  if(data.name!==map.name||!valid(data.wave,1,data.endless?max:rules.waves)||!valid(data.hero,0,powers.length-1)
    ||!valid(data.lives,1,rules.lives)||!valid(data.coins,0,long?max:100000)||!valid(data.kills,0,long?max:1000)
    ||data.heroXP!==undefined&&!valid(data.heroXP,0,long?max:17))return false
  const {pads,heroPad=-1,sites=[]}=data,base=map.pads.length
  if(!Array.isArray(pads)||!Array.isArray(sites)||pads.length!==base+sites.length
    ||!valid(heroPad,-1,pads.length-1)||pads[heroPad]||!pads.every(validTower))return false
  if(long&&pads.filter(t=>t?.type===5).length>1)return false
  if(!sites.length)return true
  const occupied=map.pads.map(([x,z],i)=>({x,z,hero:heroPad===i,tower:pads[i]}))
  for(const [j,point] of sites.entries()){
    if(!Array.isArray(point)||point.length!==2||!point.every(coordinate))return false
    const [x,z]=point,i=base+j,hero=heroPad===i,tower=pads[i]
    if(!hero&&!tower)return false
    const type=hero?-1:tower.type
    if(!inBounds(x,z,footprint(type))||crowding(occupied,x,z,type))return false
    occupied.push({x,z,hero,tower})
  }
  return true
}

export function readProgress(mode='quick'){
  return maps.map((m,i)=>{
    let raw
    const key=roundKey(i,mode)
    try{raw=localStorage.getItem(key)}catch{failed.add(key);return null}
    corrupt.delete(key)
    if(raw===null)return null
    try{
      const data=JSON.parse(raw)
      if(validRound(m,data)&&(data.mode??'quick')===mode)return data
    }catch{}
    corrupt.add(key)
    return null
  })
}
// A reload during a wave returns the player to the exact purchase state before it started.
function snapshot(game){
  const data=roundState(game)
  if(game.before?.wave===game.wave&&JSON.stringify(data)!==JSON.stringify(game.before))data.before=game.before
  return data
}
export function checkpoint(game){
  // Efter en lang kamp kan man stadig vælge frit spil eller prøve en tabt bølge igen.
  let data=null
  if(!game.done)data=snapshot(game)
  else if(game.long&&game.state==='won')data={...roundState(game),won:true}
  else if(game.state==='lost'&&(game.long||game.quiz?.length))data=game.before??null
  return writeCheckpoint(game,data)
}
export function writeCheckpoint(game,data){
  const key=roundKey(game.index,game.mode)
  try{
    if(!data)localStorage.removeItem(key)
    else localStorage.setItem(key,JSON.stringify(data))
    failed.delete(key);corrupt.delete(key)
  }catch{failed.add(key)}
  return data
}
// Kun quizbonussen skal følge med tilbage til bølgestart. Bevar saldoen før
// indkøb separat fra opstillingen ved start, også ved et gentaget gemmekald.
export function quizCheckpoint(game,saved){
  const answers=game.quiz||[]
  function add(data){
    if(!data||data.wave!==game.wave)return data
    const bonus=answers.filter(q=>q.correct&&!data.quiz?.some(old=>old.card===q.card)).length*quizGold
    const next={...data,coins:data.coins+bonus,quiz:answers}
    if(data.before)next.before=add(data.before)
    return next
  }
  game.before=add(game.before)
  return add(saved)
}

export function roundState(game){
  const {wave,coins,lives,kills,hero,heroXP}=game
  // De gamle indeks bevares. Gem kun ekstra koordinater for besatte felter,
  // og giv helten det tilsvarende indeks i den kompakte liste.
  const pads=[],sites=[]
  let heroPad=-1
  for(const p of game.pads){
    const t=p.tower?.copy?null:p.tower
    if(p.free){
      if(!t&&!p.hero)continue
      sites.push([p.x,p.z])
    }
    if(p.hero)heroPad=pads.length
    pads.push(t?{type:t.type,rank:t.rank,path:t.path??0,invested:t.invested,aim:t.aim,cd:t.cd,angle:t.angle}:null)
  }
  const data={name:game.map.name,wave,coins,lives,kills,hero,heroPad,heroXP,pads}
  if(game.quiz?.length)data.quiz=game.quiz
  if(game.long)data.mode=game.mode
  if(game.endless)data.endless=true
  if(sites.length)data.sites=sites
  return data
}
export function loadRound(id,saved,event,mode=longModes.includes(saved?.mode)?saved.mode:'quick'){
  const game=new Game(id,event,mode)
  const validSave=validRound(game.map,saved)&&(saved.mode??'quick')===mode
  if(validSave){
    // Old saves had a global hero and earned one rank at waves 4 and 8.
    const {wave,coins,lives,kills,hero,pads,heroPad=-1,heroXP=wave-1,sites=[]}=saved
    Object.assign(game,{wave,coins,lives,kills,hero,heroPad,heroXP})
    if(saved.quiz)game.quiz=saved.quiz
    game.endless=!!saved.endless
    if(saved.won)game.state='won'
    for(const [x,z] of sites)game.pads.push(freePad(game.pads.length,x,z))
    if(heroPad!==-1)game.pads[heroPad].hero=true
    for(const [i,t] of pads.entries())if(t){
      const p=game.pads[i]
      p.tower={type:t.type,rank:t.rank,path:t.path??0,invested:t.invested,aim:t.aim,
        cd:t.cd??0,angle:t.angle??0,focus:null,heat:0,copy:false,deposit:0,chime:0,
        stats:game.specs(t.type,t.rank,p.y>0,t.path)}
    }
    game.syncSupport()
  }
  game.before=validSave&&saved.before?saved.before:roundState(game)
  return game
}

// Rejsen har sit eget kontrolpunkt, også når kampagnen er på samme bane.
export const itinerary=missions.kbh.route
export const journeyKey='sk-rejse-1'

export const tripKey=id=>id==='kbh'?journeyKey:'sk-mission-'+id
export const journalKey='sk-bog-1'
export function validJournal(d){
  const ids=(list,source)=>Array.isArray(list)&&list.length<=Object.keys(source).length&&new Set(list).size===list.length
    &&list.every(key=>typeof key==='string'&&Object.hasOwn(source,key))
  return only(d,['met','completed','quizEnabled'])&&ids(d.met,troops)&&ids(d.completed,missions)
    &&typeof d.quizEnabled==='boolean'
}
export function journal(app){
  return {met:[...app.met],completed:[...app.completed],quizEnabled:app.quizEnabled}
}
export function readJournal(){
  const data=readData(journalKey,validJournal)
  return {met:new Set(data?.met),completed:new Set(data?.completed),quizEnabled:!!data?.quizEnabled}
}
export function writeJournal(app){writeData(journalKey,journal(app))}

export function journeyState(game){
  const trip={...game.trip}
  let round
  if(game.state==='won'){
    const {route}=missionFor(trip)
    if(++trip.stage===route.length)return null
    if(trip.id==='jylland'&&trip.stage===2)trip.swap=true
    const next=new Game(route[trip.stage])
    next.trip=trip
    next.hero=trip.hero
    setupMission(next)
    round=roundState(next)
  }else round=game.state==='lost'?game.before:snapshot(game)
  return {trip,round,active:true,veteran:!!game.veteran}
}

export function validJourney(data){
  if(!only(data,['trip','round','active','veteran'])||typeof data.active!=='boolean'||typeof data.veteran!=='boolean')return false
  const {trip,round}=data
  if(!only(trip,['id','stage','origin','types','hero','swap'])||
    trip.id!==undefined&&(typeof trip.id!=='string'||!Object.hasOwn(missions,trip.id)))return false
  const m=missionFor(trip)
  if(!valid(trip.stage,0,m.route.length-1)
    ||!valid(trip.origin,0,maps.length-1)||!valid(trip.hero,0,powers.length-1)
    ||!Array.isArray(trip.types)||trip.types.length!==4||new Set(trip.types).size!==4
    ||!trip.types.every(i=>valid(i,0,towers.length-1))||round?.mode!==undefined||!validRound(maps[m.route[trip.stage]],round)||round.wave>m.waves)return false
  if(trip.swap!==undefined&&(trip.swap!==true||trip.id!=='jylland'||trip.stage!==2||round.wave!==1||
    round.pads.some(Boolean)||round.heroPad!==-1||round.before))return false
  if(m.hero!=null&&trip.hero!==m.hero||m.types&&!m.types.every(i=>trip.types.includes(i)))return false
  const matches=r=>{
    const game={trip,pads:[]}
    for(const tower of r.pads)if(tower){
      if(!trip.types.includes(tower.type)||missionBuildBlock(game,tower.type))return false
      game.pads.push({tower})
    }
    return r.hero===trip.hero&&r.lives<=m.lives
  }
  return matches(round)&&(!round.before||matches(round.before))
}

function readData(key,accept){
  let raw
  try{raw=localStorage.getItem(key)}catch{failed.add(key);return null}
  corrupt.delete(key)
  if(raw===null)return null
  try{
    const data=JSON.parse(raw)
    if(accept(data))return data
  }catch{}
  corrupt.add(key)
  return null
}

function writeData(key,data){
  try{
    if(data)localStorage.setItem(key,JSON.stringify(data))
    else localStorage.removeItem(key)
    failed.delete(key)
    corrupt.delete(key)
  }catch{failed.add(key)}
}
export function readJourney(id='kbh'){
  return readData(tripKey(id),d=>validJourney(d)&&(d.trip.id??'kbh')===id)
}
export function writeJourney(data,id=data?.trip.id??'kbh'){
  writeData(tripKey(id),data)
}
