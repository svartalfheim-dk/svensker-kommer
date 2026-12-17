import {training} from './training.js'
import {windMoves} from './modtraek.js'
export {trainingCost} from './training.js'
import {modes,visitors,canHit,debut,longPlan,visitorStats,longBonus} from './felttog.js'
import {newTowers,newHits,onNewHit,tickBaker,resetBaker} from './nye-forsvar.js'
import {parade,prepareMarch,marchTick,summon} from './procession.js'
import {missionFor,missionBuildBlock,missionPlan,failedObjective} from './missioner.js'
export {heroSkills,towerSkills} from './evner.js'
import {pressBurst,pressTower,startSkills,endSkills,tickSkills,defeatBonus} from './evner.js'
import {groundSite,locateGround,claimPad,copyPad} from './placement.js'
import {vestData} from "./vest-data.js"
import {oestData} from "./oest-data.js"
export const towers = [
  {name:'Livgarden',cost:75,range:5.7,hit:12,delay:.54,color:'#f44840',
    role:'Hurtige skud',origin:'Garderen fra Amalienborg skyder i marchtakt.',
    desc:'Rammer ét mål ad gangen næsten to gange i sekundet.',max:'Der går 33 % kortere tid mellem skuddene.'},
  {name:'Tivolikanonen',cost:125,range:6.5,hit:43,delay:1.69,color:'#ff9934',
    role:'Rammer grupper',origin:'Tivolis fyrværkeri sender konfetti over hele flokken.',
    desc:'Alle tæt på nedslaget mister 43 livspoint hver.',max:'Eksplosionens radius vokser fra 1,7 til 2,45.'},
  {name:'Snedronningen',cost:100,range:5.2,hit:5,delay:1.23,color:'#61deff',
    role:'Frost · −40 %',origin:'H.C. Andersens snedronning fryser selv fikaløbernes tæer.',
    desc:'Hver frostbølge rammer alle i området og sænker deres fart med 40 %.',max:'Kulden sænker farten med 60 %.'},
  {name:'Ørsteds lyn',cost:175,range:6.0,hit:34,delay:1.02,color:'#c184ff',
    role:'Lyn til 3 mål',origin:'H.C. Ørsteds strøm tager en smutvej gennem flokken.',
    desc:'Lynet rammer op til tre mål tæt på hinanden. Det mister 16 % styrke for hvert spring.',max:'Lynet når op til fem mål.'},
  {name:'Rådhusklokken',cost:125,range:8,hit:0,color:'#4ed098',
    role:'+25 % tempo',origin:'Når klokken på Københavns Rådhus slår, går det stærkt.',
    desc:'Tårne i området angriber 25 % hurtigere. Kun den stærkeste klokke tæller.',max:'Tårne i området angriber 60 % hurtigere.'},
  {name:'Den Kgl. Mønt',cost:150,range:0,hit:0,color:'#ffca32',
    role:'+25 guld/bølge',origin:'Den Kongelige Mønt slår guld, hver gang du holder stand.',
    desc:'Tjen 25 guld pr. hel bølge. Angriber ikke. Du får 30 % af prisen ved salg.',max:'Giver 95 guld pr. hel bølge.'},
  {name:'Solvognen',cost:150,range:6.7,hit:12,delay:.47,color:'#ffdb57',
    role:'Op til 2× skade',origin:'Bronzealderens sol lyser stærkere for hvert træf.',
    desc:'Skaden stiger fra 12 til 24 i trin på 3, så længe strålen rammer samme mål.',max:'Strålen kan nå tredobbelt styrke.'},
  {name:'Jellingstenen',cost:100,range:6.3,hit:14,delay:1.04,color:'#ff72b5',
    role:'Rune +35 % skade',origin:'Runerne fra Jelling får skjoldene til at slå revner.',
    desc:'En rune mærker ét mål i 3 sekunder. Dine tårne gør 35 % mere skade på det.',max:'Runen øger skaden fra tårne med 65 %.'},
  {name:'Dybbøl Mølle',cost:125,range:5.8,hit:26,delay:2.08,color:'#6ce8cd',
    role:'Skubber 3 mål',origin:'Vingerne på Dybbøl Banke blæser svenskerne baglæns.',
    desc:'Vinden rammer de tre forreste i området og skubber dem tilbage. Kong Kanel står fast.',max:'Vinden når op til fem mål og skubber længere.'},
  ...newTowers
]
export const towerKeys=[...'123456789ijl']
const longMint={...towers[5],role:'+5 guld/bølge',desc:'Én mønt pr. bane. Tjen 5 guld pr. hel bølge. Salg giver 30 % tilbage.',max:'Giver 15 guld pr. hel bølge.'}
export const towerFor=(g,type)=>type===5&&g.long?longMint:towers[type]
export const isAttack=type=>Number.isInteger(type)&&!!towers[type]?.hit
export const canAim=type=>[0,1,3,6,7,9,11].includes(type)
export const targets=['Forrest','Stærkest','Hurtigst']
// Keep this order in sync with helte.js. Each power is available once per wave.
export const powers=[
  {name:'Kæmpeskridt',color:'#f06834',role:'Pres fronten tilbage',describe:i=>`Skubber de ${[5,7,9][i]} forreste svenskere ${[6,8,10][i]} skridt tilbage. De står stille i ${i+2} sekunder.`},
  {name:'Kvantespring',color:'#56d7ff',role:'Ram en lang kolonne',describe:i=>`Et lysglimt springer mellem op til ${[6,9,12][i]} svenskere. Hver mister ${[50,105,185][i]} livspoint.`},
  {name:'Ællingeflokken',color:'#ffdf4f',role:'Sink hele flokken',describe:i=>`Alle svenskere på banen bliver til ællinger i ${[5,7,9][i]} sekunder. De går 65 % langsommere og tager 35 % mere skade.`},
  {name:'Stjernekort',color:'#d2a7ff',role:'Nå de fjerne sving',describe:i=>`Alle angribende forsvar får 50 % længere rækkevidde og 35 % højere tempo i ${[6,8,10][i]} sekunder.`},
  {name:'Plovfuren',color:'#f8a542',role:'Forsink forfølgerne',describe:i=>`Sænk farten 75 % i ${6+i*2} sekunder for de ${4+i*2} bageste. Ledige furer fanger nyankomne. Kong Kanel går fri.`},
  {name:'Bronzekopi',color:'#f5ad7f',role:'Få et ekstra forsvar',describe:i=>`Kopiér dit dyreste angribende forsvar på en ledig plads nær fronten. Kopien er på niveau ${i+1} og forsvinder efter bølgen.`},
  {name:'Ny tegning',color:'#8bcdff',role:'Byg om uden tab',describe:i=>`Få fuld pris ved ét salg og ${15+10*i} guld i rabat på ét nybyggeri i bølgen. Begge dele gælder angribende forsvar.`},
  {name:'Nådegaven',color:'#ff91b5',role:'Skærm porten',describe:i=>`Spar op til ${2+2*i} liv på den næste svensker, der slipper igennem. Beskyttelsen gælder kun i denne bølge.`},
  {name:'Solstrejf',color:'#ffe56d',role:'Få guld i sollyset',describe:i=>`De ${5+2*i} forreste på banen bades i sol. Tjen ${2+i} ekstra guld for hver, der vender om inden ${6+i*2} sekunder.`},
  {name:'Ekko',color:'#65edc8',role:'Forstærk næste træf',describe:i=>`Sæt et ekko på alle svenskere på banen i ${6+i*2} sekunder. Næste træf på hver af dem gør ${24+26*i} ekstra skade.`},
  {name:'Tre riger',color:'#ffcc72',role:'Saml forskellige forsvar',describe:i=>`Op til tre forskellige forsvar, som kan nå samme fjende, tager ${i?i+1+' ekstra ture':'én ekstra tur'} hver. Flest mulige typer vælges.`},
  {name:'Kompasnålen',color:'#5ad6ff',role:'Saml kræfterne',describe:i=>`Markér den stærkeste svensker i ${6+2*i} sekunder. Tårne med målvalg prioriterer den og sender gnister videre til to naboer med ${25+10*i} % af skaden.`},
  {name:'Paukeslag',color:'#f098fc',role:'Angrib i takt',describe:i=>`To af dine dyreste angribende forsvar skiftes til at tage en ekstra tur hvert sekund i ${4+2*i} sekunder. Uden mål går slaget tabt.`}
]
export const troops = {
  s:{name:'Blåfrakke',hp:50,speed:2.08,bounty:4,cost:1},
  r:{name:'Fikaløber',hp:47,speed:4.15,bounty:4,cost:1},
  h:{name:'Dalahest',hp:140,speed:2.9,bounty:7,cost:2},
  v:{name:'Skjoldbærer',hp:244,speed:1.65,bounty:9,cost:2},
  b:{name:'Kong Kanel',hp:1020,speed:1.64,bounty:24,cost:8},
  ...visitors
}
const waves = [
  'ssssssssss','ssrrssrrrssrss','ssvssssvssrrrsss','rrhhhrrrssssvhhrrr',
  'vsrssvsvrssssbvsss','rrrhhrhhsrrhhvhhhrrrhrrr','svvssvhrrssvvhrrrvhhvhrr',
  'hrhhsvvvshhrssvhhhrrvvhhrr','vhhsvvrrhhhvsvvrrhhvbhhvvhrr','vvhhhrrvvvhhhrrrvvbhhhrvvvbhhhrrrr'
]
export const maps = [
  {name:'Christiansborg', subtitle:'Forsvar porten på Slotsholmen.',angle:-.27,pitch:.72,view:34.79,panY:-1.34,width:48,
    route:[[-22.28,4.7],[-11.3,4.7],[-9.8,.1],[-5,.1],[-4.3,9.3],[10.9,9.3],[13,7.2],[13,-.7],[0,-.7],[0,-4.1]],
    pads:[[-13.3,1.35],[-8,7.35],[-7.45,3.22],[-1.3,6.6],[6.8,6.4],[9.8,2.1],[16,5.1],[8.45,-3.808,5.12],[-8.45,-3.808,5.12]],
    statue:[1.03,4.05], factor:.949, terrain:'slot'},
  {name:'Amalienborg',subtitle:'Hold den kongelige plads i Frederiksstaden.',angle:-.04,pitch:.858,view:39.6,panY:-1.83,width:47,
    route:[[-22,0],[-10,0],[-7.9,6.7],[-3.4,9.4],[4.7,9.4],[9.3,5.2],[9.3,-4.1],[4.8,-8.6],[-4.3,-8.6],[-8.3,-4.8],[-4,-2.3],[3.3,-2.3],[3.3,3.2],[0,3.2],[0,.85]],
    pads:[[-13.44,-4.42,3.564],[-6,2.6],[-2,6.18],[6.35,1.7],[13.44,4.42,3.564],[3.6,-5.5],[-3.7,-5.6],[-.7,-11.55],[12.22,-7.874,4.53]],
    statue:[0,0],factor:1.255,terrain:'plads'},
  {name:'Kastellet',subtitle:'Beskyt kommandantgården bag voldene.',angle:-.13,pitch:.90,view:39.5,width:55,
    route:[[-24.5,.4],[-12.1,.4],[-8.9,8.4],[-1,11.1],[7.6,8.4],[11.4,1.5],[10.7,-6.8],[5.3,-9.6],[-5.7,-9.6],[-8.9,-5.9],[-8.9,-1.7],[0,-1.7],[0,-4.8]],
    pads:[[-13.65,4.0,1.03],[-6.65,4.56,2.443],[-3,7.42],[4.25,7.08],[12.46,8.23],[7.78,-2.68],[2.126,-5.7,3.95],[-6.2,-4.38],[-3.78,1.58,2.443],[-12.73,-5.73]],
    factor:1.20,terrain:'vold'},
  ...vestData,...oestData
]
// Nye baner ændrer rækkefølgen, men har samme samlede antal og belønning.
const mønstre=['Blandet flok','Fikaløbere forrest','Skjoldbærere forrest','Rytterne først','Hurtig afslutning']
function formationFor(bane,bølge){
  if(bane<3||bølge===1)return 0
  if(bølge===2)return bane%2?1:4
  if(bølge===3)return bane%3===0?2:1
  const foretrukket=(bane+bølge)%4+1
  if(foretrukket===2&&!waves[bølge-1].includes('v'))return 3
  if(foretrukket===3&&!waves[bølge-1].includes('h'))return 2
  return foretrukket
}
function lineUp(bane,bølge){
  const n=formationFor(bane,bølge)
  const kø=waves[bølge-1]
  if(!n)return kø
  const type=['','r','v','h','r'][n]
  // Flyt en del af gruppen frem eller tilbage. Resten holder rækkefølgen.
  const fløj=[],rest=[]
  for(const id of kø)(id===type&&fløj.length<4?fløj:rest).push(id)
  return (n===4?[...rest,...fløj]:[...fløj,...rest]).join('')
}
export const total=waves.length
export function pathFor(map){
  const pts=map.route, line=[]
  function move(a,b,r){const t=Math.min(.46,r/Math.hypot(a[0]-b[0],a[1]-b[1]));return a.map((v,i)=>v+(b[i]-v)*t)}
  line.push(pts[0])
  for(let i=1;i<pts.length-1;i++){
    const c=pts[i], a=move(c,pts[i-1],2.65),b=move(c,pts[i+1],2.65)
    for(let n=0;n<=20;n++){
      const t=n/20
      line.push(c.map((v,j)=>a[j]*(1-t)**2+v*2*t*(1-t)+b[j]*t*t))
    }
  }
  line.push(pts.at(-1))
  let length=0
  let segments=line.slice(1).map(([x,z],i)=>{
    const [sx,sz]=line[i], l=Math.hypot(x-sx,z-sz);length+=l
    return {x,z,end:length,dx:(x-sx)/l,dz:(z-sz)/l,rot:Math.atan2(x-sx,z-sz)}
  })
  function at(d){
    let lo=0,hi=segments.length-1
    while(lo<hi){const mid=(lo+hi)>>1;if(segments[mid].end<d)lo=mid+1;else hi=mid}
    const s=segments[lo],t=d-s.end
    return {x:s.x+t*s.dx,z:s.z+t*s.dz,rot:s.rot}
  }
  return {at,length,line}
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// Brug samme tempo til angreb, bagning og det valgte tårns oplysninger.
export function attackRate(g,t){
  const tempo=g.hero===3&&g.buff>0?1.35:1
  return tempo*(1+t.boost)*(t.roofTempo?1.18:1)*(t.chime>0?2:1)
}
export function specs(type,rank=1,roof=false,path=0){
  // Begge grene har samme rækkevidde og grundskade. Den aktive gren bytter
  // det sidste trin i specialet for en evne, der deles af hele tårntypen.
  const t=towers[type],last=rank===3&&path===0,tier=rank===3&&!last?2:rank
  return {...t,tier,rune:[.35,.5,.65][tier-1],aura:[.25,.4,.6][tier-1],income:[25,55,95][tier-1],range:(type===5?0:t.range+(type===4?.9:.52)*(rank-1))*(roof?1.25:1),hit:Math.round(t.hit*[1,1.86,3.06][rank-1]),
    upgrade:Math.round(t.cost*(rank===1?1.2:1.8)),delay:t.delay*(last&&type===0?.67:1),slow:last?.40:.60,
    radius:last?2.45:1.7, jumps:last?5:3}
}
function makeTower(g,p,type,rank,copy=false){
  const tower={type,rank,path:0,copy,aim:0,deposit:0,invested:0,cd:0,stats:g.specs(type,rank,p.y>0),angle:0,focus:null,heat:0,chime:0}
  if(type===11)resetBaker(tower)
  return tower
}
export function arrivalStats(g,type,fragment=false){
  const final=type==='b'&&(g.long||g.wave===10)
  let stats=troops[type]
  if(g.long)stats=visitorStats(g,type,stats,fragment)
  else if(fragment)stats={...stats,bounty:0}
  else if(final)stats={...stats,hp:stats.hp*1.35,bounty:stats.bounty*2}
  const hp=g.long?stats.hp:Math.round(stats.hp*g.map.factor*(1+.102*(g.wave-1)+.0065*(g.wave-1)**2)*(type==='b'&&g.wave===5?.55:1))
  return {stats,hp}
}

export class Game {
  constructor(index=0,onEvent=()=>{},mode='quick'){
    this.mode=mode
    this.endless=false
    this.index=index;this.map=maps[index];this.route=pathFor(this.map)
    this.event=onEvent;this.wave=1;this.coins=modes[mode].gold;this.lives=modes[mode].lives
    this.state='ready';this.time=0;this.nextId=0;this.enemies=[];this.kills=0
    this.pads=this.map.pads.map(([x,z,y=0],i)=>({x,z,y,i,tower:null,hero:false}))
    this.pendingSite=null
    this.heroPad=-1;this.heroXP=0
    this.reserve=0;this.leaks=[];this.queue=[];this.hero=0;this.used=false;this.payout=0
    this.resetPower()
    startSkills(this)
  }
  get long(){return this.mode!=='quick'}
  specs(type,rank=1,roof=false,path=0){
    const t=specs(type,rank,roof,path)
    if(this.long&&type===5)Object.assign(t,longMint,{income:5*t.tier})
    return t
  }
  get heroRank(){return training(this.heroXP).rank}
  get heroRadius(){return this.heroRangeAt(this.heroPad)}
  heroRangeAt(i){return (6.2+.5*(this.heroRank-1))*(this.pads[i]?.y>0?1.25:1)}
  get trainCost(){return training(this.heroXP).cost}
  site(x,z,type){return groundSite(this,x,z,type)}
  locate(site,type){return locateGround(this,site,type)}
  placeHero(i){
    if(this.state!=='ready')return false
    const p=claimPad(this,i,-1)
    if(!p)return false
    if(this.heroPad!==-1)this.pads[this.heroPad].hero=false
    this.heroPad=i;p.hero=true
    this.syncSupport()
    this.event('placeHero',{hero:this.hero,p,rank:this.heroRank})
    return true
  }
  trainHero(){
    const p=this.pads[this.heroPad],{cost,next}=training(this.heroXP)
    if(this.state!=='ready'||!p||!cost||this.coins<cost)return false
    this.coins-=cost
    this.heroXP=next
    this.syncSupport()
    this.event('trainHero',{hero:this.hero,p,rank:this.heroRank})
    return true
  }
  burst(){return pressBurst(this)}
  canCast(i){
    const t=this.pads[i]?.tower
    return this.state==='running'&&Number.isInteger(i)&&!!t&&!t.copy&&t.rank===3&&t.path===1&&!this.casts.has(t.type)
  }
  castTower(i){return pressTower(this,i)}
  get power(){return powers[this.hero]}
  get canChoose(){return !this.trip&&this.wave===1&&this.state==='ready'}
  chooseHero(id){
    if(!this.canChoose||!Number.isInteger(id)||!powers[id])return false
    this.hero=id;this.syncSupport();return true
  }
  cycleAim(i){
    const t=this.pads[i]?.tower
    if(this.done||!t||!canAim(t.type))return false
    t.aim=(t.aim+1)%targets.length;return true
  }
  range(t){return t.stats.range*(t.sight?1.12:1)*(this.hero===3&&this.buff>0&&isAttack(t.type)?1.5:1)}
  // Re-evaluate only on construction changes. Two bells never compound their effect.
  syncSupport(){
    const bells=this.pads.filter(p=>p.tower?.type===4)
    const leader=this.pads[this.heroPad]
    for(const p of this.pads)if(p.tower){
      p.tower.boost=0;p.tower.neighbours=0
      if(!isAttack(p.tower.type))continue
      const local=!!leader&&this.heroRank>=2&&distance(p,leader)<=this.heroRadius
      p.tower.sight=local&&this.hero===3
      p.tower.roofTempo=local&&this.hero===6&&p.y>0
      for(const b of bells)if(distance(p,b)<=b.tower.stats.range){
        p.tower.boost=Math.max(p.tower.boost,b.tower.stats.aura)
      }
    }
    for(const b of bells)b.tower.neighbours=this.pads.filter(p=>isAttack(p.tower?.type)&&distance(p,b)<=b.tower.stats.range).length
  }
  resetPower(){
    this.fullRefund=false
    this.discount=0
    this.shield=0
    this.furrows=0
    this.orchestra=null
    this.buff=0
    this.rallyBlock=''
  }
  get powerStatus(){
    if(this.furrows)return this.furrows===1?'1 fure tilbage':this.furrows+' furer tilbage'
    if(this.shield)return 'Skjold · '+this.shield+' liv'
    if(this.discount)return 'Rabat · '+this.discount+' guld'
    if(this.fullRefund)return 'Fuld salgspris'
    if(this.hero===5&&this.used&&this.state==='running')return 'Bronzekopi i spil'
    return ''
  }
  price(type){return towers[type].cost-(isAttack(type)?this.discount:0)}
  quote(type){
    if(!Number.isInteger(type)||!towers[type])return {price:0,missing:0,reason:'Ukendt forsvar.'}
    const price=this.price(type),missing=Math.max(0,price-this.coins)
    const reason=this.trip&&!this.trip.types.includes(type)?'Uden for holdet':missionBuildBlock(this,type)
    if(!reason&&this.long&&type===5&&this.pads.some(p=>p.tower?.type===5)){
      return {price,missing,built:true,reason:'Du kan kun have én mønt i et langt spil.'}
    }
    return {price,missing,reason}
  }
  get customWaves(){return !!this.trip?.id&&this.trip.id!=='kbh'}
  planFor(wave){
    if(this.customWaves)return missionPlan(this.trip,wave)
    return this.long?longPlan(this,wave):parade(this.index,wave,lineUp(this.index,wave))
  }
  get plan(){return this.planFor(this.wave)}
  get formation(){return this.plan.name??mønstre[formationFor(this.index,this.wave)]}
  get preview(){return this.plan.queue}
  get newTroop(){
    if(this.long)return Object.keys(debut).find(id=>debut[id]===this.wave)
    if(this.customWaves){
      const seen=new Set()
      for(let n=1;n<this.wave;n++)for(const type of this.planFor(n).queue)seen.add(type)
      return [...this.preview].find(id=>!seen.has(id))
    }
    return [...this.preview].find(id=>!waves.slice(0,this.wave-1).some(w=>w.includes(id)))
  }
  get waveCount(){return this.trip?missionFor(this.trip).waves:this.endless?Infinity:modes[this.mode].waves}
  continueEndless(){
    if(!this.long||this.state!=='won'||this.endless)return false
    this.endless=true
    this.state='ready'
    this.wave++
    this.coins+=longBonus(this.wave)
    this.challenge=false
    return true
  }
  get remaining(){return this.queue.length+this.enemies.length+this.reserve}
  callNext(){
    if(!this.veteran||this.state!=='running'||!(this.breakLeft>0))return false
    const bonus=Math.ceil(this.breakLeft*3)
    this.breakLeft=this.wait=0
    this.coins+=bonus
    this.event('early',bonus)
    return true
  }
  get done(){return this.state==='won'||this.state==='lost'}
  // En gave ved missionsstart har intet købsbeløb. Den må hverken give
  // salgsguld eller sende købshændelser til banen, som spilleren forlader.
  giftTower(x,z,type){
    const i=this.locate(this.site(x,z,type),type)
    const p=claimPad(this,i,type)
    if(!p)throw Error('Mangler en ledig plads til missionens forsvar.')
    p.tower=makeTower(this,p,type,1)
    this.syncSupport()
  }
  build(i,type){
    const {price:cost,reason,missing}=this.quote(type)
    this.buildBlock=reason
    if(this.done||reason||missing)return false
    const p=claimPad(this,i,type)
    if(!p)return false
    this.coins-=cost
    if(isAttack(type))this.discount=0
    p.tower=makeTower(this,p,type,1)
    p.tower.invested=cost
    this.syncSupport()
    this.event('build',p)
    return true
  }
  upgrade(i,path=0){
    const p=this.pads[i],a=p?.tower
    if(this.done||!a||a.copy||a.rank>=3||a.stats.upgrade>this.coins)return false
    if(path!==0&&!(path===1&&a.rank===2))return false
    a.invested+=a.stats.upgrade
    this.coins-=a.stats.upgrade
    a.path=path
    a.stats=this.specs(a.type,++a.rank,p.y>0,path)
    this.syncSupport()
    this.event('build',p)
    return true
  }
  refund(i){
    const t=this.pads[i]?.tower
    if(!t||t.copy)return 0
    if(this.fullRefund&&isAttack(t.type))return t.invested
    return Math.floor(t.invested*(t.type===5?.30:.75))
  }
  sell(i){
    const p=this.pads[i]
    if(this.done||!p?.tower||p.tower.copy)return false
    this.coins+=this.refund(i)
    if(isAttack(p.tower.type))this.fullRefund=false
    p.tower=null;this.syncSupport()
    this.event('sell',p)
    return true
  }
  start(){
    if(this.state!=='ready')return
    this.pendingSite=null
    startSkills(this)
    this.state='running'
    this.missionFailure=''
    prepareMarch(this)
    this.spent=0;this.buff=0;this.used=false;this.payout=0
    for(const p of this.pads)if(p.tower?.type===5)p.tower.deposit=p.tower.stats.income
    for(const p of this.pads)if(p.tower?.type===11)resetBaker(p.tower)
    this.event('start')
    for(let i=4;i>=0;i--) this.spawn(i*1.4)
    this.wait=.55
  }
  rally(){
    if(this.state!=='running'||this.used)return false
    if(this.heroPad===-1){this.rallyBlock='Placér helten mellem bølgerne.';return false}
    const front=this.enemies.filter(e=>e.hp>0).sort((a,b)=>b.d-a.d)
    const attackers=this.pads.filter(p=>isAttack(p.tower?.type)).sort((a,b)=>b.tower.invested-a.tower.invested)
    const reject=why=>{this.rallyBlock=why;return false}
    const id=this.hero,i=this.heroRank-1
    if([5,10,12].includes(id)&&!attackers.length)return reject('Byg først et angribende forsvar.')
    if(!front.length&&![3,4,6,7,12].includes(id))return reject('Vent på de næste svenskere.')
    let affected=front
    this.rallyBlock=''
    if(id===0){
      affected=front.slice(0,5+2*i)
      for(const e of affected){
        e.stop=2+i;e.push=Math.min(e.d,6+2*i)
      }
    }else if(id===1){
      affected=front.slice(0,6+3*i)
      for(const e of affected){e.hp-=[50,105,185][i];e.flash=.25}
    }else if(id===2){
      this.buff=5+2*i
      for(const e of affected)e.duck=this.buff
    }else if(id===3){
      this.buff=6+2*i
      affected=attackers
    }else if(id===4){
      // De bageste fanges først. Ubrugte furer møder de næste nyankomne.
      affected=front.filter(e=>e.type!=='b').slice(-4-2*i)
      this.furrows=Math.min(4+2*i-affected.length,this.queue.filter(type=>type!=='b').length)
      if(!affected.length&&!this.furrows)return reject('Kong Kanel springer over furerne.')
      for(const e of affected)e.furrow=6+2*i
    }else if(id===5){
      const source=attackers[0].tower
      const p=copyPad(this,front[0],source.type)
      if(!p)return reject('Bronzekopien kræver en ledig plads.')
      p.tower=makeTower(this,p,source.type,this.heroRank,true)
      p.tower.aim=source.aim
      this.syncSupport()
      affected=[p]
    }else if(id===6){
      this.fullRefund=true
      this.discount=15+10*i
      affected=attackers
    }else if(id===7){
      this.shield=2+2*i
      affected=[this.route.at(this.route.length)]
    }else if(id===8){
      this.buff=6+2*i
      affected=front.slice(0,5+2*i)
      for(const e of affected)e.sun=this.buff
    }else if(id===9){
      this.buff=6+2*i
      for(const e of affected)e.echo=this.buff
    }else if(id===10){
      // Vælg den forreste fjende med flest forskellige forsvar i nærheden.
      affected=[]
      for(const e of front){
        const group=[]
        for(const p of attackers){
          if(canHit(p.tower.type,e)&&distance(p,e)<this.range(p.tower)&&!group.some(q=>q.tower.type===p.tower.type))group.push(p)
          if(group.length===3)break
        }
        if(group.length>affected.length)affected=group
        if(affected.length===3)break
      }
      if(!affected.length)return reject('Vent til et forsvar kan nå en svensker.')
      for(let j=0;j<=i;j++)for(const p of affected)this.strike(p,true)
    }else if(id===11){
      const strongest=front.reduce((a,b)=>a.hp>=b.hp?a:b)
      this.buff=6+2*i
      strongest.magnet=this.buff
      affected=[strongest]
    }else if(id===12){
      affected=attackers.slice(0,2)
      this.buff=4+2*i
      // Gem både plads og bygning. Et nysolgt tårn må ikke spille videre.
      this.orchestra={seats:affected.map(p=>({p,tower:p.tower})),beat:0,wait:0}
    }
    this.used=true
    this.event('buff',{hero:id,affected})
    return true
  }
  finishPower(){
    this.resetPower()
    endSkills(this)
    for(const p of this.pads)if(p.tower?.copy){
      p.tower=null
      this.syncSupport()
      this.event('dissolve',p)
    }
  }
  spawn(d=0,fragment=false){
    const type=fragment?'r':this.queue.shift()
    if(!fragment)this.sent++
    const {stats,hp}=arrivalStats(this,type,fragment)
    const e={id:this.nextId++,type,stats,hp,max:hp,d,slow:0,stop:0,push:0,duck:0,flash:0,mark:0,echo:0,magnet:0,furrow:0,gust:0,sun:0,...this.route.at(d)}
    if(fragment)e.fragment=true
    if(this.furrows>0&&type!=='b'){e.furrow=4+2*this.heroRank;this.furrows--}
    if(type==='b'&&(this.long||this.wave===10))this.boss=e
    this.enemies.push(e)
    this.onVisitor?.(type)
  }
  strike(p,extra=false){
    const a=p.tower
    if(!isAttack(a?.type))return
    const t=a.stats
    const reachable=e=>e.hp>0&&canHit(a.type,e)
    const list=this.enemies.filter(e=>reachable(e)&&distance(e,p)<this.range(a))
    if(!list.length){a.focus=null;a.heat=0;return}
    const aimable=canAim(a.type)
    list.sort((l,r)=>(aimable?r.magnet-l.magnet:0)||
      (a.aim===1?r.hp-l.hp:a.aim===2?r.stats.speed-l.stats.speed:0)||r.d-l.d)
    let first=list[0]
    const hitNew=a.type>=9?newHits(this,p,list,first):null
    if(hitNew){
      if(!hitNew.length)return
      first=hitNew[0]
    }
    a.angle=Math.atan2(first.x-p.x,first.z-p.z)
    let hit=hitNew||[first]
    if(a.type===1)hit=this.enemies.filter(e=>reachable(e)&&distance(first,e)<t.radius)
    if(a.type===2)hit=list
    if(a.type===3)while(hit.length<t.jumps){
      const last=hit.at(-1)
      const next=this.enemies.filter(e=>reachable(e)&&!hit.includes(e)&&distance(e,last)<3.35)
        .sort((a,b)=>distance(a,last)-distance(b,last))[0]
      if(!next)break
      hit.push(next)
    }
    if(a.type===6){
      a.heat=first.id===a.focus?Math.min(a.heat+1,t.tier===3?8:4):0
      a.focus=first.id
    }
    if(a.type===8)hit=list.slice(0,t.tier+2)
    const energy=t.hit*(1+.25*a.heat)
    const hurt=(e,amount)=>{
      const echo=e.echo>0?24+26*(this.heroRank-1):0
      e.hp-=amount*(e.duck>0?1.35:1)*(e.mark>0?1+e.rune:1)+echo
      e.echo=0;e.flash=.095
    }
    for(const [j,e] of hit.entries()){
      hurt(e,energy*(a.type===3?Math.pow(.84,j):1))
      if(hitNew)onNewHit(this,p,e)
      if(a.type===2){e.slow=1.48;e.mult=Math.min(e.mult||1,t.slow)}
      if(a.type===7&&(!e.mark||t.rune>=e.rune)){
        e.mark=3;e.rune=t.rune
      }
      if(a.type===8&&windMoves(e)&&e.gust<=0){
        // Kort læ efter hvert pust forhindrer, at en række møller låser ruten.
        e.gust=2.1
        e.push=Math.max(e.push,Math.min(e.d,t.tier===3?1.85:1.2))
        e.stop=Math.max(.12,e.stop)
      }
    }
    if(aimable&&first.magnet>0){
      const nearby=this.enemies.filter(e=>e!==first&&reachable(e)&&distance(first,e)<3.35)
        .sort((a,b)=>distance(first,a)-distance(first,b)).slice(0,2)
      for(const e of nearby){
        hurt(e,energy*(.25+.1*(this.heroRank-1)))
        if(!hit.includes(e))hit.push(e)
      }
    }
    if(!extra)a.cd=t.delay
    this.event('shot',{p,first,hit})
  }
  tick(dt){
    if(this.state!=='running'||!Number.isFinite(dt)||dt<=0)return
    this.buff=Math.max(0,this.buff-dt);this.time+=dt;this.spent+=dt
    marchTick(this,dt)
    for(const e of this.enemies){
      e.flash-=dt;e.slow-=dt
      if(e.served>0)e.served-=dt
      if(e.slow<=0)e.mult=1
      e.duck=Math.max(0,e.duck-dt)
      e.furrow=Math.max(0,e.furrow-dt)
      e.mark=Math.max(0,e.mark-dt)
      e.echo=Math.max(0,e.echo-dt)
      e.magnet=Math.max(0,e.magnet-dt)
      e.sun=Math.max(0,e.sun-dt)
      e.gust=Math.max(0,e.gust-dt)
      if(e.reverb>0&&(e.reverb-=dt)<1e-8){e.reverb=0;e.hp-=6;e.flash=.15}
      if(e.stop>0){
        const step=Math.min(e.push,20*dt)
        e.d=Math.max(0,e.d-step);e.push-=step;e.stop-=dt
      }else e.d+=dt*e.stats.speed*(this.march.sprint&&e.type!=='b'&&e.d>=this.route.length*2/3?1.45:1)*e.mult*(e.duck>0?.35:e.furrow>0?.25:1)
      Object.assign(e,this.route.at(e.d))
    }
    tickSkills(this,dt)
    if(this.orchestra){
      const o=this.orchestra
      o.wait-=dt
      if(o.wait<=0&&o.beat<4+2*(this.heroRank-1)){
        const {p,tower}=o.seats[o.beat%o.seats.length]
        if(p.tower===tower)this.strike(p,true)
        o.beat++
        o.wait+=1
      }
    }
    for(const p of this.pads){
      const t=p.tower
      if(!isAttack(t?.type))continue
      const rate=attackRate(this,t)
      if(t.chime>0)t.chime=Math.max(0,t.chime-dt)
      if(t.type===11)tickBaker(t,dt,rate)
      if((t.cd-=dt*rate)<=0)this.strike(p)
    }
    summon(this)
    const attackers=this.pads.filter(p=>isAttack(p.tower?.type))
    for(const e of this.enemies)if(e.hp>0&&attackers.some(p=>canHit(p.tower.type,e)&&distance(e,p)<this.range(p.tower)))e.lastCover=e.d
    const openBoxes=[]
    this.enemies=this.enemies.filter(e=>{
      if(e.hp<=0){
        if(e.type==='f')openBoxes.push(e.d)
        this.coins+=e.stats.bounty;this.kills++;this.event('coin',e)
        const value=(e.sun>0?1+this.heroRank:0)+defeatBonus(this,e)
        if(value){
          this.coins+=value
          this.event('income',{x:e.x,y:0,z:e.z,value})
        }
        if(e.magnet>0)this.buff=0
        return false
      }
      if(e.d>=this.route.length){
        e.loss=Math.max(0,e.stats.cost-this.shield-(e.pardon||0));this.shield=0
        if(this.long&&this.wave===this.waveCount&&e===this.boss)e.loss=this.lives
        e.loss=Math.min(this.lives,e.loss)
        this.leaks.push({type:e.type,loss:e.loss,cover:e.lastCover})
        this.lives-=e.loss
        if(this.customWaves&&!this.missionFailure)this.missionFailure=failedObjective(this,e)
        if(e.magnet>0)this.buff=0
        this.event('leak',e)
        return false
      }
      return true
    })
    for(const d of openBoxes){
      this.spawn(d,true)
      this.spawn(Math.max(0,d-.7),true)
    }
    if(!this.lives||this.missionFailure){this.state='lost';this.finishPower();this.event('end');return}
    if(this.remaining)return
    this.finishPower()
    for(const p of this.pads)if(p.tower?.type===6){p.tower.heat=0;p.tower.focus=null}
    if(this.heroPad>=0){
      this.heroXP++
      this.syncSupport()
    }
    for(const p of this.pads)if(p.tower?.deposit){
      this.payout+=p.tower.deposit
      this.event('income',{...p,value:p.tower.deposit})
      p.tower.deposit=0
    }
    this.coins+=this.payout
    if(this.wave===this.waveCount){this.state='won';this.event('end');return}
    this.state='ready';this.buff=0
    this.wave++
    const stopBonus=this.trip&&missionFor(this.trip).stopBonus?.[this.trip.stage]
    const bonus=this.long?longBonus(this.wave):stopBonus??(55+this.wave*8)
    this.coins+=bonus
    this.event('clear',bonus+this.payout)
  }
}
