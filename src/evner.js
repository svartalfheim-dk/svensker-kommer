import {windMoves} from './modtraek.js'
import {canHit} from './felttog.js'
import {newSkills,serve,guests,trayLimit} from './nye-forsvar.js'

// Samme rækkefølge som i helte.js. De tre trin er puls, lokal bonus og områdemagi.
export const heroSkills=[
  {passive:'Jernfod',passiveDesc:'Den forreste i pulsen stopper et kvart sekund.',burst:'Kæmpebrøl',burstDesc:'Alle i området stopper i 3 sekunder og mister 70 livspoint.'},
  {passive:'Flere baner',passiveDesc:'Pulsen når fem i stedet for tre.',burst:'Lysspektrum',burstDesc:'Del 520 skade ligeligt i området, højst 260 til hver.'},
  {passive:'Svanevinger',passiveDesc:'Den hurtigste i pulsen går 35 % langsommere i 1,4 sekunder.',burst:'Eventyrslut',burstDesc:'Alle i området mister 40 livspoint og 25 % af de point, de allerede har mistet. Højst 150 i alt til hver.'},
  {passive:'Stjernesigte',passiveDesc:'Angribende forsvar i området får 12 % længere rækkevidde.',burst:'Stjernefald',burstDesc:'Et stjerneskud giver den stærkeste i området 220 skade og de andre 50 hver.'},
  {passive:'Tung jord',passiveDesc:'Pulsen gør dobbelt skade på fikaløbere og dalaheste.',burst:'Plovsporet',burstDesc:'Alle i området skubbes 9 skridt tilbage. Kong Kanel mister i stedet 150 livspoint.'},
  {passive:'Bronzestøv',passiveDesc:'Den forreste i pulsen får en rune, som giver 25 % ekstra skade i 2 sekunder.',burst:'På sokkel',burstDesc:'De to stærkeste i området står som statuer i 6 sekunder. Resten stopper i 2 sekunder.'},
  {passive:'Tagterrasse',passiveDesc:'Angribende forsvar på tage i området får 18 % højere tempo.',burst:'Åben plads',burstDesc:'Alle i området mister 65 livspoint. Hvert angribende forsvar i området tager en ekstra tur.'},
  {passive:'Hjertelys',passiveDesc:'Pulsen giver dobbelt skade til dem, der har under halvdelen af deres livspoint tilbage.',burst:'Fripassage',burstDesc:'De fem forreste i området koster hver op til 2 færre liv, hvis de når målet.'},
  {passive:'Solguld',passiveDesc:'Få 1 guld, når en svensker vender om i området. Højst 6 guld pr. bølge.',burst:'Lysstribe',burstDesc:'Alle i området mister 60 livspoint. Det dobbelte, hvis de også står i Solstrejf.'},
  {passive:'Efterklang',passiveDesc:'Et sekund efter pulsen mærker de ramte et ekko på 6 skade.',burst:'Jordbølger',burstDesc:'Tre bølger med 1,5 sekund imellem rammer alle i området for 45 skade hver.'},
  {passive:'Sammenhold',passiveDesc:'Pulsen gør 2 ekstra skade for hver slags angribende forsvar i området. Højst tre typer tæller.',burst:'Forbundet',burstDesc:'Alle i området mister 45 livspoint og yderligere 25 for hver slags angribende forsvar i området. Op til tre typer tæller.'},
  {passive:'Magnetfelt',passiveDesc:'Den stærkeste i pulsen mister 12 ekstra livspoint.',burst:'To poler',burstDesc:'De to fjender længst fra hinanden i området mister 170 livspoint hver, de øvrige 35.'},
  {passive:'Taktstok',passiveDesc:'Hver fjerde puls gør dobbelt skade.',burst:'Crescendo',burstDesc:'I 7 sekunder kommer pulsen tre gange så tit og rammer alle i området.'}
]
export const towerSkills=[
  {second:'22 skade pr. træf og længere rækkevidde.',master:'Dobbeltvagt',active:'Vagtskifte',activeDesc:'Ram de seks forreste i området for 140 skade og stop dem i 2 sekunder.'},
  {second:'80 skade pr. træf og længere rækkevidde.',master:'Festfyrværk',active:'Konfettiregn',activeDesc:'Lav et farvebrag på 220 skade på hver af de otte forreste i området.'},
  {second:'9 skade pr. træf og større område.',master:'Iskulde',active:'Vintertid',activeDesc:'Frys alle i området i 5 sekunder og giv hver 50 skade.'},
  {second:'63 skade på første mål og længere rækkevidde.',master:'Fem gnister',active:'Nordlys',activeDesc:'Et lysbånd springer fra den forreste i området til op til 11 naboer. Hver mister 120 livspoint.'},
  {second:'Giver 40 % højere tempo og større radius.',master:'Klokkespil',active:'Kimning',activeDesc:'Alle angribende forsvar i området angriber dobbelt så hurtigt i 7 sekunder.'},
  {second:'55 guld pr. hel bølge.',master:'Kongemønt',active:'Guldregn',activeDesc:'De syv forreste på hele banen giver hver 10 ekstra guld, hvis de vender om.'},
  {second:'22 skade ved første træf og længere rækkevidde.',master:'Middagssol',active:'Ravdrage',activeDesc:'Jager flokke på hele banen i 7 sekunder. Højst 10 glimt. Hvert glimt giver op til 5 mål 48 skade hver.'},
  {second:'Runen øger skaden med 50 %.',master:'Runemester',active:'Runekreds',activeDesc:'Alle i området tager dobbelt skade fra tårnene i 7 sekunder.'},
  {second:'Vinden skubber fire ad gangen.',master:'Vestenvind',active:'Stormstød',activeDesc:'Ram alle i området for 75 skade og skub dem 8 skridt tilbage. Kong Kanel står fast.'},
  ...newSkills
]

const longMint={...towerSkills[5],second:'10 guld pr. hel bølge.',
  activeDesc:'De syv forreste på hele banen giver hver 2 ekstra guld, hvis de vender om.'}
export const towerSkill=(g,type)=>type===5&&g?.long?longMint:towerSkills[type]

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const alive=e=>e.hp>0
const attackers=(g,p,r)=>g.pads.filter(q=>q.tower?.stats.hit>0&&dist(p,q)<=r)
const within=(g,p,r)=>g.enemies.filter(e=>alive(e)&&dist(p,e)<=r).sort((a,b)=>b.d-a.d)
const strongest=list=>list.reduce((best,e)=>e.hp>best.hp?e:best)
const hurt=(e,amount)=>{e.hp-=amount;e.flash=.18}
const stop=(e,duration)=>{e.stop=Math.max(e.stop,duration)}
const push=(e,amount)=>{e.push=Math.max(e.push,Math.min(e.d,amount));stop(e,amount/20+.06)}
const types=group=>Math.min(3,new Set(group.map(p=>p.tower.type)).size)
const nearest=(a,list)=>list.reduce((best,e)=>!best||dist(a,e)<dist(a,best)?e:best,null)

export function startSkills(g){
  g.casts=new Set()
  g.castBlock=''
  g.burstBlock=''
  g.burstUsed=false
  g.pulses=0
  g.sunCoins=0
  endSkills(g)
}
export function endSkills(g){
  g.dragon=null
  g.quake=null
  g.crescendo=0
  g.pulseLeft=0
  for(const p of g.pads)if(p.tower)p.tower.chime=0
}

function heroEvent(g,name,affected,repeat=false){
  g.event(name,{p:g.pads[g.heroPad],affected,hero:g.hero,type:null,
    color:g.power.color,radius:g.heroRadius,repeat})
}

// Området tilhører pladsen. En helt kan ikke påvirke spillet fra samlingen.
export function skillTargets(g,i){
  if(i===-1)return g.heroPad<0?[]:within(g,g.pads[g.heroPad],g.heroRadius)
  const p=g.pads[i],t=p?.tower
  if(!t)return []
  if(t.type===4)return attackers(g,p,g.range(t))
  const eligible=e=>t.type===5||canHit(t.type,e)
  if(t.type===5||t.type===6)return g.enemies.filter(e=>alive(e)&&eligible(e)).sort((a,b)=>b.d-a.d)
  const group=within(g,p,g.range(t)).filter(eligible)
  return t.type===10?guests(group):group
}

export function pressBurst(g){
  const reject=why=>{g.burstBlock=why;return false}
  if(g.heroPad<0)return reject('Placér en helt først.')
  if(g.heroRank<3)return reject('Helten skal nå niveau 3.')
  if(g.state!=='running')return reject('Vent på en bølge.')
  if(g.burstUsed)return reject('Evnen er brugt i denne bølge.')
  const p=g.pads[g.heroPad], group=skillTargets(g,-1)
  if(!group.length)return reject('Vent på svenskere i heltens område.')
  g.burstUsed=true
  g.burstBlock=''
  let affected=group
  switch(g.hero){
    case 0:
      for(const e of group){stop(e,3);hurt(e,70)}
      break
    case 1:
      for(const e of group)hurt(e,Math.min(260,520/group.length))
      break
    case 2:
      for(const e of group)hurt(e,Math.min(150,40+.25*Math.max(0,e.max-e.hp)))
      break
    case 3:{
      const main=strongest(group)
      for(const e of group)hurt(e,e===main?220:50)
      affected=[main,...group.filter(e=>e!==main)]
      break
    }
    case 4:
      for(const e of group)if(e.type==='b')hurt(e,150);else push(e,9)
      break
    case 5:
      group.sort((a,b)=>b.hp-a.hp).forEach((e,i)=>stop(e,i<2?6:2))
      break
    case 6:
      for(const e of group)hurt(e,65)
      for(const q of attackers(g,p,g.heroRadius))g.strike(q,true)
      break
    case 7:
      affected=group.slice(0,5)
      for(const e of affected)e.pardon=2
      break
    case 8:
      for(const e of group)hurt(e,e.sun>0?120:60)
      break
    case 9:
      for(const e of group)hurt(e,45)
      g.quake={wait:1.5,remaining:2}
      break
    case 10:{
      const damage=45+25*types(attackers(g,p,g.heroRadius))
      for(const e of group)hurt(e,damage)
      break
    }
    case 11:{
      let gap=-1,a=group[0],b=a
      for(const [i,x] of group.entries())for(let j=i+1;j<group.length;j++){
        const d=dist(x,group[j])
        if(d>gap){gap=d;a=x;b=group[j]}
      }
      for(const e of group)hurt(e,e===a||e===b?170:35)
      affected=a===b?[a]:[a,b,...group.filter(e=>e!==a&&e!==b)]
      break
    }
    case 12:
      g.crescendo=7
      g.pulseLeft=0
      break
  }
  heroEvent(g,'burst',affected)
  return true
}

function pulse(g,p){
  const passive=g.heroRank>=2?g.hero:-1
  const hits=within(g,p,g.heroRadius).slice(0,g.crescendo>0?Infinity:passive===1?5:3)
  if(!hits.length)return
  g.pulses++
  g.pulseLeft=1.65/(g.crescendo>0?3:1)
  let amount=3+3*g.heroRank
  if(passive===10)amount+=2*types(attackers(g,p,g.heroRadius))
  if(passive===12&&g.pulses%4===0)amount*=2
  const heavy=passive===11?strongest(hits):null
  if(passive===0)stop(hits[0],.25)
  if(passive===2){
    const runner=hits.reduce((best,e)=>e.stats.speed>best.stats.speed?e:best)
    runner.slow=Math.max(runner.slow,1.4)
    runner.mult=Math.min(runner.mult||1,.65)
  }
  if(passive===5&&(!hits[0].mark||hits[0].rune<=.25)){hits[0].mark=2;hits[0].rune=.25}
  for(const e of hits){
    const double=(passive===4&&(e.type==='h'||e.type==='r'))||(passive===7&&e.hp<e.max/2)
    if(passive===9)e.reverb=1
    hurt(e,(double?2:1)*amount+(e===heavy?12:0))
  }
  heroEvent(g,'pulse',hits)
}

export function tickSkills(g,dt){
  if(g.dragon)fly(g,dt)
  if(g.heroPad<0)return
  const p=g.pads[g.heroPad]
  if(g.quake&&(g.quake.wait-=dt)<1e-8){
    const hits=within(g,p,g.heroRadius)
    for(const e of hits)hurt(e,45)
    if(hits.length)heroEvent(g,'burst',hits,true)
    if(--g.quake.remaining===0)g.quake=null
    else g.quake.wait+=1.5
  }
  if((g.pulseLeft-=dt)<1e-8)pulse(g,p)
  g.crescendo=Math.max(0,g.crescendo-dt)
}

export function defeatBonus(g,e){
  let bonus=e.goldMark||0
  if(g.heroPad>=0&&g.hero===8&&g.heroRank>=2&&g.sunCoins<6&&dist(e,g.pads[g.heroPad])<=g.heroRadius){
    g.sunCoins++
    bonus++
  }
  return bonus
}

export function pressTower(g,i){
  const reject=why=>{g.castBlock=why;return false}
  const p=g.pads[i],t=p?.tower
  if(g.state!=='running')return reject('Vent på en bølge.')
  if(!Number.isInteger(i)||!t||t.copy||t.path!==1||t.rank!==3)return reject('Vælg en aktiv evne på niveau 3.')
  if(g.casts.has(t.type))return reject('Denne type har brugt sin evne i bølgen.')
  let affected=skillTargets(g,i)
  if(!affected.length){
    if(t.type===4)return reject('Placér et angribende tårn inden for Rådhusklokkens rækkevidde.')
    return reject(t.type===5||t.type===6?'Vent på de næste svenskere.':'Vent på svenskere i området.')
  }
  g.castBlock=''
  g.casts.add(t.type)
  switch(t.type){
    case 0:
      affected=affected.slice(0,6)
      for(const e of affected){hurt(e,140);stop(e,2)}
      break
    case 1:
      affected=affected.slice(0,8)
      for(const e of affected)hurt(e,220)
      break
    case 2:
      for(const e of affected){stop(e,5);hurt(e,50)}
      break
    case 3:{
      const chain=[affected[0]]
      while(chain.length<12){
        const tail=chain.at(-1)
        const next=nearest(tail,g.enemies.filter(e=>alive(e)&&canHit(3,e)&&!chain.includes(e)))
        if(!next||dist(tail,next)>4)break
        chain.push(next)
      }
      affected=chain
      for(const e of chain)hurt(e,120)
      break
    }
    case 4:
      for(const q of affected)q.tower.chime=7
      break
    case 5:
      affected=affected.slice(0,7)
      for(const e of affected)e.goldMark=g.long?2:10
      break
    case 6:{
      const prey=flock(affected)
      g.dragon={x:p.x,y:p.y+2.6,z:p.z,angle:Math.atan2(prey.x-p.x,prey.z-p.z),
        left:7,prey,wait:.75,shots:0,color:t.stats.color}
      affected=[prey]
      break
    }
    case 7:
      for(const e of affected){e.mark=7;e.rune=1}
      break
    case 8:
      for(const e of affected){hurt(e,75);if(windMoves(e))push(e,8)}
      break
    case 9:
      affected=affected.slice(0,10)
      for(const e of affected)hurt(e,95)
      break
    case 10:
      affected=affected.slice(0,6)
      for(const e of affected){serve(e,3);hurt(e,65)}
      break
    case 11:
      affected=affected.slice(0,4)
      for(const e of affected)hurt(e,90)
      t.pastries=trayLimit(t)
      t.baking=t.cd=0
      break
  }
  g.event('cast',{p,affected,hero:g.hero,type:t.type,color:t.stats.color,radius:g.range(t)})
  return true
}

// Vælg den tætteste flok ved hvert solglimt. Lige store flokke afgøres
// af, hvem der er længst fremme på vejen. Et glimt når højst fem.
const radius=2.45
function flock(swarm){
  let best=null,score=0
  for(const first of swarm){
    let count=0
    for(const e of swarm)if(dist(first,e)<=radius&&++count===5)break
    if(count>score||count===score&&first.d>best.d){best=first;score=count}
  }
  return best
}

// Flyv fra Solvognen til vejen, følg flokken og slå skiftevis et sving til
// hver side. Vinklen følger den faktiske bevægelse også rundt i skarpe sving.
function fly(g,dt){
  const d=g.dragon
  d.left-=dt
  if(d.left<1e-8){g.dragon=null;return}
  const age=7-d.left
  if(!d.prey||!alive(d.prey)||!g.enemies.includes(d.prey))d.prey=flock(g.enemies.filter(e=>alive(e)&&canHit(6,e)))
  const target=g.route.at(Math.max(0,Math.min(g.route.length,(d.prey?.d??0)+1.4*Math.cos(2.6*age))))
  const sway=2.2*Math.sin(2.6*age)
  const dx=target.x+sway*Math.cos(target.rot)-d.x
  const dz=target.z-sway*Math.sin(target.rot)-d.z
  const len=Math.hypot(dx,dz)
  if(len>.001){
    const delta=Math.atan2(dx,dz)-d.angle
    d.angle+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*7)
    const step=Math.min(1,dt*(age<.8?8:5),dt*(age<.8?70:13)/len)
    d.x+=dx*step;d.z+=dz*step
  }
  const altitude=4.8+.65*Math.sin(3.2*age)+Math.max(0,.7-d.left)*2
  d.y+=(altitude-d.y)*Math.min(1,dt*5)
  if((d.wait-=dt)<1e-8&&d.shots<10){
    d.wait+=.64
    d.shots++
    const first=d.prey
    if(!first)return
    d.prey=null
    const affected=[first,...within(g,first,radius).filter(e=>e!==first&&canHit(6,e)).slice(0,4)]
    for(const e of affected)hurt(e,48)
    g.event('dragon',{p:{x:d.x,y:d.y,z:d.z,angle:d.angle,left:d.left},affected,
      color:d.color,radius,hero:g.hero,type:6})
  }
}
