import {training} from './training.js'
import {heroSkills,canAim,targets,towerFor,attackRate} from './game.js'
import {skillTargets,towerSkill} from './evner.js'
import {trayLimit,bakeSeconds,initialPastries} from './nye-forsvar.js'
import {towerText,finalRankText,heroText,pulseText,powerScope} from './forklaring.js'
import {helte} from './helte.js'
import {svg,art} from './icons.js'
import {portrait,icon,fairy,felttogArt} from './collection.js'

export const cost=n=>`<span class="cost">${art(6)}${n}</span>`
export const pretty=n=>n.toFixed(1).replace('.',',')
export const towerArt=i=>i<4?art(i):i<6?icon(i):i<9?fairy(i-6):felttogArt(i-9)
const close=`<button id="unpick" aria-label="Luk">${svg('close')}</button>`
const action=(id,label,used)=>`<button id="${id}" class="magic" ${used?'disabled':''}>${svg('star')} ${used?'Brugt i denne bølge':label}</button>`

function heroPanel(g,p){
  const rank=g.heroRank,s=heroSkills[g.hero],ready=g.state==='ready',{next}=training(g.heroXP)
  const local=skillTargets(g,-1).length
  const count=g.hero===7?Math.min(5,local):local
  const enemyCount=g.enemies.filter(e=>e.hp>0).length
  const limit=[3+2*rank,3+3*rank,enemyCount,null,null,null,null,null,3+2*rank,enemyCount,null,1,null][g.hero]
  const now=ready||g.used||limit==null?'':' '+Math.min(limit,enemyCount)+' mål nu.'
  const step=(level,label,text)=>`<div class="step ${rank>=level?'learned':''}"><i>${level}</i><div><b>${label}</b> ${text}</div></div>`
  return `${close}<small>Helt · Niveau ${rank}${p.y?' · Tagplads':''}</small>
    <h3>${helte[g.hero].navn}</h3>
    ${rank<3?`<div class="xp"><span style="width:${100*g.heroXP/next}%"></span></div>
      <p>${g.heroXP} / ${next} erfaring · Gratis om ${next-g.heroXP} ${next-g.heroXP===1?"bølge":"bølger"}</p>
      <p class="gain">Næste · ${rank===1?`<b>${s.passive}</b> ${s.passiveDesc}`:`<b>${s.burst}</b> ${s.burstDesc}`}</p>
      ${ready?`<button class="buy" id="train" data-cost="${g.trainCost}">Træn til niveau ${rank+1} ${cost(g.trainCost)}</button>`:'<p class="when-train">Træn med guld mellem bølgerne.</p>'}`:''}
    ${ready?`<div class="hero-controls"><button id="moveHero">Flyt gratis</button><button id="roster">${g.canChoose?'Skift helt':'Heltebogen'}</button></div>`:
    action('rallyNow',g.power.name,g.used)+(rank===3?action('burstNow',s.burst,g.burstUsed):'')}
    <p><b>Automatisk puls · Radius ${pretty(g.heroRadius)}</b><br>${pulseText(g.hero,rank,g.crescendo>0)}</p>
    ${step(1,g.power.name+' · Blå knap',powerScope[g.hero]+'. '+g.power.describe(rank-1)+now)}
    ${rank===1?'':step(2,s.passive+' · Fast bonus',s.passiveDesc)}
    ${rank===2?'':step(3,s.burst+' · Områdeevne',s.burstDesc+(ready||rank<3||g.burstUsed?'':' '+count+' mål i cirklen nu.'))}
    ${g.practice?'':`<p class="play-tip">${heroText(g.hero).tip}</p>`}`
}

function bakery(g,p){
  const a=p.tower,live=g.state==='running',limit=trayLimit(a)
  const count=live?a.pastries:initialPastries,rate=attackRate(g,a)
  const dots=Array.from({length:limit},(_,i)=>`<i class="${i<count?'filled':''}"></i>`).join('')
  const status=!live?'Ved bølgens start':!count?'Tom bakke · Bager næste kringle':
    !skillTargets(g,p.i).length?'Venter på et mål':count===limit?'Fuld bakke':'Klar til kast'
  return `<div class="baker-state"><b>${count} af ${limit} klar</b><span aria-hidden="true">${dots}</span>
    <div>${status}${rate!==1?'<br>Med bonus · '+pretty(bakeSeconds/rate)+' sek. pr. kringle':''}</div></div>`
}

function towerPanel(g,p){
  const a=p.tower,t=a.stats,s=towerSkill(g,a.type),live=g.state==='running'
  const bonus=towerFor(g,a.type).max
  const {summary,joke}=towerText(g,a.type,a.rank,a.path)
  const buy=(id,label,name,desc)=>`<button class="upgrade-choice" id="${id}" data-cost="${t.upgrade}">
    <span><small>${label}</small>${cost(t.upgrade)}</span><b>${name}</b>${desc}</button>`
  const rate=attackRate(g,a)
  const stats=a.type===5?(live?'Denne bølge · +'+a.deposit+' guld':'Salgsværdi 30 %'):
    a.type===4?`Radius ${pretty(t.range)} · ${a.neighbours} forsvar i cirklen`:
    `Grundskade ${t.hit} · Rækkevidde ${pretty(g.range(a))}${rate>1?'<br>Tempo med bonus · +'+Math.round((rate-1)*100)+' %':''}`
  const heat=a.type===6&&live?`<br>Varme · ${a.heat} / ${t.tier===3?8:4} · ${g.enemies.find(e=>e.id===a.focus)?.stats.name??'Intet mål'}`:''
  const choice=a.rank===1?`<p class="next-rank">${s.second}</p>
    <button class="buy" id="upgrade" data-cost="${t.upgrade}">Opgradér til niveau 2 ${cost(t.upgrade)}</button>`:
    a.rank===2?`<small>Niveau 3 · Vælg én vej</small><p class="next-choice">${finalRankText(g,a.type)}</p>
      ${buy('upgrade','Fast bonus',s.master,bonus)}
      ${buy('specialize','Aktiv · 1 pr. type pr. bølge',s.active,s.activeDesc+(a.type===11?` Der er stadig plads til ${trayLimit(a)}.`:''))}`:
    a.path===1?`<small>Aktiv · 1 pr. type pr. bølge</small><h3>${s.active}</h3><p>${s.activeDesc}</p>
      ${live?action('castNow','Aktivér '+s.active,!g.canCast(p.i)):''}`:
    `<small>Fast bonus · ${s.master}</small><p>${bonus}</p>`
  return `${close}<small>Niveau ${a.rank}${p.y?' · Tagplads':''}</small><h3>${t.name}</h3>
    ${a.copy?'<small>Bronzekopi · Forsvinder efter bølgen</small>':`<div class="options">${choice}</div>`}
    ${a.rank===2&&a.type!==11?'<p>Med den aktive evne beholder du specialet fra niveau 2.</p>':''}
    <p>${summary}</p>${a.type===11?bakery(g,p):''}<p><b>${stats}</b>${heat}</p>
    ${canAim(a.type)?`<button id="aim" title="Skift målprioritet">Mål · ${targets[a.aim]} ${svg('restart')}</button>`:''}
    <div class="tower-controls">
      ${g.practice?'':`<button id="lex-tower" data-lex-tower="${a.type}">${svg('help')} Leksikon</button>`}
      ${a.copy?'':`<button id="sell">Sælg ${cost(g.refund(p.i))}</button>`}
    </div>
    <p class="origin">${joke}</p>`
}

export function tools(h,p){
  const g=h.g,el=document.getElementById('tools')
  el.hidden=!p?.tower&&!p?.hero
  if(el.hidden){el.replaceChildren();return}
  el.scrollTop=0
  el.innerHTML=p.hero?heroPanel(g,p):towerPanel(g,p)
  const on=(id,fn)=>{const b=el.querySelector('#'+id);if(b)b.onclick=fn}
  const invest=fn=>event=>{
    const missing=+event.currentTarget.dataset.cost-g.coins
    if(missing>0){h.toast('Du mangler '+missing+' guld.');return}
    if(fn()){el.scrollTop=0;h.refresh()}
  }
  on('unpick',()=>h.cancel())
  on('lex-tower',()=>h.lexTower(p.tower.type))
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
