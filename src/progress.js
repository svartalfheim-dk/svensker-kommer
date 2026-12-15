import {Game,powers,towers,maps} from './game.js'
import {crowding,footprint,freePad,inBounds} from './placement.js'
import {longModes,modes} from './felttog.js'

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

export function validRound(map,data,nested=false){
  if(!only(data,['name','wave','coins','lives','kills','hero','heroPad','heroXP','pads','sites','before','mode','endless','won']))return false
  const long=longModes.includes(data.mode)
  if(data.mode!==undefined&&!long)return false
  const rules=modes[data.mode??'quick']
  if(data.endless!==undefined&&(!long||data.endless!==true||data.wave<=rules.waves))return false
  if(data.won!==undefined&&(!long||nested||data.won!==true||data.wave!==rules.waves||data.before))return false
  if(data.before!==undefined&&(nested||!data.before||data.before.wave!==data.wave||data.before.mode!==data.mode
    ||data.before.endless!==data.endless||!validRound(map,data.before,true)))return false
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
  const key=roundKey(game.index,game.mode)
  // Efter en lang kamp kan man stadig vælge frit spil eller prøve en tabt bølge igen.
  let data=null
  if(!game.done)data=snapshot(game)
  else if(game.long)data=game.state==='won'?{...roundState(game),won:true}:game.before??null
  try{
    if(!data)localStorage.removeItem(key)
    else localStorage.setItem(key,JSON.stringify(data))
    failed.delete(key);corrupt.delete(key)
  }catch{failed.add(key)}
  return data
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
export const itinerary=[0,1,2]
export const journeyKey='sk-rejse-1'

export function journeyState(game){
  const trip={...game.trip}
  let round
  if(game.state==='won'){
    if(++trip.stage===itinerary.length)return null
    const next=new Game(itinerary[trip.stage])
    next.hero=trip.hero
    round=roundState(next)
  }else round=game.state==='lost'?game.before:snapshot(game)
  return {trip,round,active:true,veteran:!!game.veteran}
}

export function validJourney(data){
  if(!only(data,['trip','round','active','veteran'])||typeof data.active!=='boolean'||typeof data.veteran!=='boolean')return false
  const {trip,round}=data
  if(!only(trip,['stage','origin','types','hero'])||!valid(trip.stage,0,itinerary.length-1)
    ||!valid(trip.origin,0,maps.length-1)||!valid(trip.hero,0,powers.length-1)
    ||!Array.isArray(trip.types)||trip.types.length!==4||new Set(trip.types).size!==4
    ||!trip.types.every(i=>valid(i,0,towers.length-1))||round?.mode!==undefined||!validRound(maps[itinerary[trip.stage]],round))return false
  const matches=r=>r.hero===trip.hero&&r.pads.every(t=>!t||trip.types.includes(t.type))
  return matches(round)&&(!round.before||matches(round.before))
}

export function readJourney(){
  let raw
  try{raw=localStorage.getItem(journeyKey)}catch{failed.add(journeyKey);return null}
  corrupt.delete(journeyKey)
  if(raw===null)return null
  try{
    const data=JSON.parse(raw)
    if(validJourney(data))return data
  }catch{}
  corrupt.add(journeyKey)
  return null
}

export function writeJourney(data){
  try{
    if(data)localStorage.setItem(journeyKey,JSON.stringify(data))
    else localStorage.removeItem(journeyKey)
    failed.delete(journeyKey)
    corrupt.delete(journeyKey)
  }catch{failed.add(journeyKey)}
}
