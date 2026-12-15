import {heroSkills,canAim,targets,towerFor} from './game.js'
import {skillTargets,towerSkill} from './evner.js'
import {beamLimit,queueLimit,trayLimit} from './nye-forsvar.js'
import {helte} from './helte.js'
import {svg,art} from './icons.js'
import {portrait,icon,fairy,felttogArt} from './collection.js'

export const cost=n=>`<span class="cost">${art(6)}${n}</span>`
export const pretty=n=>n.toFixed(1).replace('.',',')
export const towerArt=i=>i<4?art(i):i<6?icon(i):i<9?fairy(i-6):felttogArt(i-9)
const close=`<button id="unpick" aria-label="Luk">${svg('close')}</button>`
const action=(id,label,used)=>`<button id="${id}" class="magic" ${used?'disabled':''}>${svg('star')} ${used?'Brugt i denne bølge':label}</button>`

function heroPanel(g,p){
  const rank=g.heroRank,s=heroSkills[g.hero],ready=g.state==='ready',next=rank===1?3:7
  const local=skillTargets(g,-1).length
  const count=g.hero===7?Math.min(5,local):local
  const enemyCount=g.enemies.filter(e=>e.hp>0).length
  const scope=['Forrest på vejen','Forrest på vejen','Hele banen','Hele banen','Bagest på vejen','Ved fronten','Byggeri','Ved udgangen','Forrest på vejen','Hele banen','Ved fælles mål','Stærkeste mål','Hele banen'][g.hero]
  const limit=[3+2*rank,3+3*rank,enemyCount,null,null,null,null,null,3+2*rank,enemyCount,null,1,null][g.hero]
  const now=ready||g.used||limit==null?'':' '+Math.min(limit,enemyCount)+' mål nu.'
  const step=(level,label,text)=>`<div class="step ${rank>=level?'learned':''}"><i>${level}</i><div><b>${label}</b> ${text}</div></div>`
  return `${close}<small>Helt · Niveau ${rank}${p.y?' · Tagplads':''}</small>
    <h3>${helte[g.hero].navn}</h3>
    <p>Radius ${pretty(g.heroRadius)} · Hvert 1,65 sekund rammer pulsen op til ${rank>=2&&g.hero===1?'fem':'tre'} for ${3+3*rank} skade hver.</p>
    ${step(1,g.power.name+' · '+scope,g.power.describe(rank-1)+now)}
    ${step(2,s.passive+' · Fast',s.passiveDesc)}
    ${step(3,s.burst+' · Ved helten',s.burstDesc+(ready?'':' '+count+' mål i cirklen nu.'))}
    ${rank<3?`<div class="xp"><span style="width:${100*g.heroXP/next}%"></span></div>
      <p>${g.heroXP} / ${next} erfaring · Næste niveau om ${next-g.heroXP} ${next-g.heroXP===1?"bølge":"bølger"}</p>
      ${ready?`<button class="buy" id="train" data-cost="${g.trainCost}">Træn til niveau ${rank+1} ${cost(g.trainCost)}</button>`:''}`:''}
    ${ready?`<div class="hero-controls"><button id="moveHero">Flyt gratis</button><button id="roster">${g.canChoose?'Skift helt':'Heltebogen'}</button></div>`:
    action('rallyNow',g.power.name,g.used)+(rank===3?action('burstNow',s.burst,g.burstUsed):'')}`
}

function towerPanel(g,p){
  const a=p.tower,t=a.stats,s=towerSkill(g,a.type),live=g.state==='running'
  const bonus=towerFor(g,a.type).max
  const buy=(id,label,name,desc)=>`<button class="upgrade-choice" id="${id}" data-cost="${t.upgrade}">
    <span><small>${label}</small>${cost(t.upgrade)}</span><b>${name}</b>${desc}</button>`
  const stats=a.type===5?`+${t.income} guld pr. hel bølge · ${live?'Nu +'+a.deposit:'Salgsværdi 30 %'}`:
    a.type===4?`+${Math.round(100*t.aura)} % tempo · Radius ${pretty(t.range)}<br>${a.neighbours} forsvar inden for rækkevidde`:
    `Skade ${t.hit} · Rækkevidde ${pretty(g.range(a))}${a.boost?'<br>Rådhusklokken giver +'+Math.round(a.boost*100)+' % tempo':''}`
  const effect=a.type===2?'Frost · −'+Math.round(100*(1-t.slow))+' % fart':
    a.type===3?'Lyn til '+t.jumps+' mål':
    a.type===6?'Varme · '+a.heat+' / '+(t.tier===3?8:4)+' · '+(g.enemies.find(e=>e.id===a.focus)?.stats.name??'Intet mål')+' · Nulstilles ved målskift':
    a.type===7?'Rune · +'+Math.round(t.rune*100)+' % skade':
    a.type===8?'Skubber op til '+(t.tier+2)+' mål':
    a.type===9?'Lys · Op til '+beamLimit(a)+' på række':
    a.type===10?'Kø · '+queueLimit(a)+' hurtige i 0,7 sekund':
    a.type===11?'På bakken · '+(live?a.pastries:2)+' / '+trayLimit(a)+' kringler':''
  const choice=a.rank===1?`<p class="next-rank">${s.second}</p>
    <button class="buy" id="upgrade" data-cost="${t.upgrade}">Opgradér til niveau 2 ${cost(t.upgrade)}</button>`:
    a.rank===2?`<small>Niveau 3 · Vælg én vej</small>
      ${buy('upgrade','Fast bonus',s.master,bonus)}
      ${buy('specialize','Delt · 1 pr. type pr. bølge',s.active,s.activeDesc+' Du beholder specialet fra niveau 2.')}`:
    a.path===1?`<small>Aktiv · 1 pr. type pr. bølge</small><h3>${s.active}</h3><p>${s.activeDesc}</p>
      ${live?action('castNow','Aktivér '+s.active,!g.canCast(p.i)):''}`:
    `<small>Fast bonus · ${s.master}</small><p>${bonus}</p>`
  return `${close}<small>Niveau ${a.rank}${p.y?' · Tagplads':''}</small><h3>${t.name}</h3><p class="origin">${t.origin}</p><p>${effect?effect+'<br>':''}${stats}</p>
    ${canAim(a.type)?`<button id="aim" title="Skift målprioritet">Mål · ${targets[a.aim]} ${svg('restart')}</button>`:''}
    ${a.copy?'<small>Bronzekopi · Forsvinder efter bølgen</small>':choice+`<button id="sell">Sælg ${cost(g.refund(p.i))}</button>`}`
}

export function tools(h,p){
  const g=h.g,el=document.getElementById('tools')
  el.hidden=!p?.tower&&!p?.hero
  if(el.hidden){el.replaceChildren();return}
  el.innerHTML=p.hero?heroPanel(g,p):towerPanel(g,p)
  const on=(id,fn)=>{const b=el.querySelector('#'+id);if(b)b.onclick=fn}
  const invest=fn=>event=>{
    const missing=+event.currentTarget.dataset.cost-g.coins
    if(missing>0){h.toast('Du mangler '+missing+' guld.');return}
    if(fn()){el.scrollTop=0;h.refresh()}
  }
  on('unpick',()=>h.cancel())
  on('aim',()=>{g.cycleAim(p.i);if(g.state==='ready')h.app.save();h.refresh()})
  on('sell',()=>{g.sell(p.i);h.cancel()})
  on('upgrade',invest(()=>g.upgrade(p.i)))
  on('specialize',invest(()=>g.upgrade(p.i,1)))
  on('train',invest(()=>g.trainHero()))
  on('moveHero',()=>h.beginPlacement())
  on('roster',()=>h.open('heroes'))
  on('rallyNow',()=>h.action())
  on('burstNow',()=>activate(h,-1))
  on('castNow',()=>activate(h,p.i))
}

export function activate(h,i){
  const g=h.g
  if(g.state!=='running')return
  const ok=i<0?g.burst():g.castTower(i)
  if(ok)h.cancel(false,true)
  else h.toast((i<0?g.burstBlock:g.castBlock)||'Vent på et mål i området.')
}

// The indicator and the cast itself check the exact same group.
export function signals(h){
  const g=h.g,bar=document.getElementById('skills')
  if(bar.hidden||g.state!=='running'||h.nextSignal>g.spent)return
  h.nextSignal=g.spent+.10
  for(const b of bar.children){
    if(b.disabled)continue
    const hero=+b.dataset.skill===-1
    const n=skillTargets(g,+b.dataset.skill).length
    const available=n>0
    const label=b.querySelector('small')
    const status=available?(hero?'Klar · '+(g.hero===7?Math.min(n,5):n)+' mål':'Klar'):'Venter'
    if(label.textContent===status)continue
    b.classList.toggle('ready',available)
    label.textContent=status
    b.setAttribute('aria-label',b.querySelector('b').textContent+' · '+label.textContent)
  }
}

// The tray keeps all local casts accessible, even if the camera is zoomed in.
// Two towers of one kind can cover different corners but share a single use.
export function tray(h){
  const g=h.g,bar=document.getElementById('skills')
  const live=g.state==='running'
  const list=live?g.pads.filter(p=>p.tower?.path===1):[]
  const burst=live&&g.heroRank===3&&g.heroPad>=0
  const key=[burst?g.hero:'',g.burstUsed,...list.map(p=>[p.i,p.tower.type,g.canCast(p.i)].join('/'))].join()
  if(key===h.trayKey)return
  h.trayKey=key;h.nextSignal=0
  const skill=(i,image,name,tip,used,k='')=>`<button class="plate" data-skill="${i}" aria-label="${name}" title="${tip}" ${used?'disabled':''}>${image}<span><b>${name}</b><small>${used?'Brugt':''}</small></span>${k?`<kbd>${k}</kbd>`:''}</button>`
  const s=heroSkills[g.hero]
  bar.innerHTML=(burst?skill(-1,portrait(g.hero),s.burst,s.burstDesc,g.burstUsed,'E'):'')+list.map((p,j)=>{
    const type=p.tower.type,t=towerSkill(g,type),multiple=list.some(q=>q!==p&&q.tower.type===type)
    return skill(p.i,towerArt(type),t.active+(multiple?' · '+(p.i+1):''),t.activeDesc,!g.canCast(p.i),j===0?'R':'')
  }).join('')
  bar.hidden=!bar.childElementCount
  bar.classList.toggle('compact',bar.childElementCount>3)
  for(const b of bar.children){
    const id=+b.dataset.skill
    b.onclick=()=>activate(h,id)
    b.onpointerenter=b.onfocus=()=>{h.hover=id<0?g.heroPad:id;h.range()}
    b.onpointerleave=b.onblur=()=>{h.hover=-1;h.range()}
  }
  signals(h)
}
