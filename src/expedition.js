import {maps,towers,troops,powers} from './game.js'
import {helte} from './helte.js'
import {steder} from './steder.js'
import {advice} from './wave-guide.js'
import {missions,missionFor} from './missioner.js'
import {quizToggle} from './quiz-toggle.js'
import {portrait} from './collection.js'
import {towerArt} from './abilities.js'
import {svg} from './icons.js'

const badges={bager:towerArt(11),ur:towerArt(4),ski:towerArt(10),kbh:portrait(0),jylland:towerArt(7),eventyr:portrait(2)}
export const missionBadge=id=>badges[id]
export const storyAt=index=>index===7?1:0
export const stopMoney=m=>m.stopBonus?`Mellem bølgerne får du ${m.stopBonus[0]} guld ved første stop, ${m.stopBonus[1]} ved det næste og ${m.stopBonus[2]} ved det sidste. Dusører kommer oveni.`:''
export const duration=m=>m.route.length===1?m.waves+' bølger':m.route.length+' stop · '+m.route.length*m.waves+' bølger'

export function missionMenu(app){
  function tile(id){
    const m=missions[id],save=app.journeys[id],stage=save?.trip.stage??0
    const status=save?'Fortsæt · '+(m.route.length>1?'Stop '+(stage+1)+' · ':'')+'Bølge '+save.round.wave:duration(m)
    return `<button data-mission="${id}">
      <span class="preview m${m.route[stage]}">${save?portrait(save.trip.hero):badges[id]}${app.completed.has(id)?'<em>✓ Klaret</em>':''}</span>
      <span><b>${m.name.replace('Københavnerrejsen','Københavner<wbr>rejsen')}</b><span>${status}</span></span>${svg('chevron')}
    </button>`
  }
  return `<small>${app.completed.size} af ${Object.keys(missions).length} klaret</small><h2>Missioner</h2>
    <h3>Korte udfordringer</h3><div class="trip-grid">${['bager','ski','ur'].map(tile).join('')}</div>
    <h3>Rejser</h3><div class="trip-grid">${['kbh','jylland','eventyr'].map(tile).join('')}</div>
    <p class="tiny">Når du starter, gemmes hold og bølge for hver mission. Dine andre baner bevares.</p>`
}
const kit=types=>`<div class="crew-list">${types.map(i=>`<span>${towerArt(i)}${towers[i].name}</span>`).join('')}</div>`
const title=(m,stage=0)=>`<div class="trip-route">${m.route.map((i,n)=>`<div class="${n===stage?'here':''}">
  <div class="preview m${i}"></div><b>${maps[i].name.replace('Jellingmonumenterne','Jelling&shy;monumenterne').replace('Storebæltsforbindelsen','Storebælts&shy;forbindelsen')}</b></div>`).join('')}</div>`
const captainInfo=i=>`<button data-captain="${i}" aria-label="${powers[i].name} · ${powers[i].role}">${powers[i].name}<span> · ${powers[i].role}</span> ${svg('chevron')}</button>`
export function journeyForm(h,newTeam=false){
  const app=h.app,id=h.missionId,m=missions[id],saved=!newTeam&&app.journeys[id],one=m.route.length===1
  const draft=h.teamDrafts.get(id)
  const hero=saved?saved.trip.hero:m.hero??draft?.hero??h.g.hero
  const chosen=draft?.types??[0,1,2,6]
  const types=saved?saved.trip.types:m.types
  const stage=saved?saved.trip.stage:0
  const same=!h.g.done&&h.g.trip&&(h.g.trip.id??'kbh')===id
  const form=`<label class="captain">${portrait(hero)}${m.hero!=null||saved?helte[hero].navn:`Helt <select id="captain">${helte.map((person,i)=>`<option value="${i}" ${hero===i?'selected':''}>${person.navn}</option>`).join('')}</select>`}</label>
    ${captainInfo(hero)}
    ${types?kit(types):`<b>Vælg fire forsvar</b><div id="crew">${towers.map((t,i)=>`<label><input type="checkbox" value="${i}" ${chosen.includes(i)?'checked':''}>${towerArt(i)}<span>${t.name.replace('Snedronningen','Sne&shy;dronningen').replace('Tivolikanonen','Tivoli&shy;kanonen').replace('Rådhusklokken','Rådhus&shy;klokken')}</span></label>`).join('')}</div>`}`
  const round=same?h.g:saved?.round
  const status=saved?`${one?'':'Stop '+(stage+1)+' · '}Bølge ${round.wave} · ${round.lives} liv · ${round.coins} guld`:
    `${duration(m)} · ${m.lives} liv · ${m.gold} guld`
  return `<header><button class="trip-back" data-page="missions">‹ Missioner</button><h2>${m.name}</h2></header>
    <div class="trip-body">
      <section class="trip-plan"><small>${status}</small>
        <nav>${['Rute og mål','Tip og quiz'].map((name,i)=>`<button data-plan="${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</nav>
        <div class="trip-sheet">${title(m,stage)}<p>${m.description}</p></div>
        <div class="trip-sheet" hidden>${quizToggle(app)}
          <p class="mission-tip">${saved?m.stops[stage]:m.tip} ${stopMoney(m)}</p>
          <p class="tiny">${same&&saved?'Fortsæt fra samme øjeblik.':'Lukker du spillet under en bølge, starter den bølge forfra.'}</p>
        </div>
      </section>
      <section class="trip-team">${form}</section>
    </div>
    <footer>${saved?`<button class="menurow" data-page="newJourney">${one?'Start forfra':'Vælg et nyt hold'}</button>
      <button class="menurow buy" id="resume-trip">${svg('play')}Fortsæt ${one?'udfordringen':'rejsen'}</button>`:
    `<button class="menurow buy" id="embark">${newTeam?'Erstat gemt spil og start':one?'Start udfordringen':'Start rejsen'}</button>`}</footer>`
}

const options=types=>types.map(i=>`<option value="${i}">${towers[i].name}</option>`).join('')
export function swapForm(g){
  const m=missionFor(g.trip),team=g.trip.types
  return `<small>Sidste stop · ${m.name}</small><h2>${g.map.name}</h2>
    <p>${m.stops[g.trip.stage]}</p>${kit(team)}<p>Du må bytte ét forsvar, før du placerer din helt.</p>
    <label>Send hjem <select id="outgoing">${options(team)}</select></label>
    <label>Tag med <select id="incoming">${options(towers.map((_,i)=>i).filter(i=>!team.includes(i)))}</select></label>
    <button class="menurow buy" id="swap-team">Byt og fortsæt</button><button class="menurow" id="keep-team">Behold holdet</button>`
}
export function wireJourney(h,modal,readHero){
  const {app,g}=h,origin=g.trip?.origin??g.index
  for(const button of modal.querySelectorAll('[data-mission]'))button.onclick=()=>{
    h.missionId=button.dataset.mission
    h.open('expedition')
  }
  if(h.page==='swap'){
    modal.querySelector('#keep-team').onclick=()=>app.swapTeam([...g.trip.types])
    modal.querySelector('#swap-team').onclick=()=>{
      const index=+modal.querySelector('#outgoing').value
      app.swapTeam(g.trip.types.map(i=>i===index?+modal.querySelector('#incoming').value:i))
    }
    return
  }
  const id=h.missionId,m=missions[id],resume=modal.querySelector('#resume-trip')
  const sheets=modal.querySelectorAll('.trip-sheet')
  const pages=modal.querySelectorAll('[data-plan]')
  pages.forEach((b,i)=>b.onclick=()=>{
    pages.forEach((tab,j)=>{
      tab.setAttribute('aria-pressed',String(i===j))
      sheets[j].hidden=i!==j
    })
    modal.querySelector('.trip-plan').scrollTop=0
  })
  const team=modal.querySelector('.trip-team')
  if(team)team.onclick=e=>{
    const button=e.target.closest('[data-captain]')
    if(button)readHero(+button.dataset.captain)
  }
  if(resume){
    resume.onclick=()=>{
      if(!g.done&&g.trip&&(g.trip.id??'kbh')===id)h.close()
      else app.resumeJourney(app.journeys[id],origin)
    }
    return
  }
  const button=modal.querySelector('#embark')
  if(!button)return
  const captain=modal.querySelector('#captain'),crew=modal.querySelector('#crew')
  const leader=()=>m.hero??+captain.value
  const keepDraft=()=>h.teamDrafts.set(id,{hero:leader(),types:types()})
  if(captain)captain.onchange=()=>{
    keepDraft()
    modal.querySelector('.captain .art').outerHTML=portrait(+captain.value)
    modal.querySelector('[data-captain]').outerHTML=captainInfo(+captain.value)
  }
  const types=()=>m.types?[...m.types]:Array.from(crew.querySelectorAll('input:checked'),el=>+el.value)
  const label=button.textContent
  const checkTeam=()=>{
    button.disabled=types().length!==4
    button.textContent=button.disabled?'Vælg fire forsvar · '+types().length+' valgt':label
  }
  if(crew){
    crew.onchange=()=>{keepDraft();checkTeam()}
    checkTeam()
  }
  button.onclick=()=>{
    if(types().length===4)app.travel({id,hero:leader(),types:types(),stage:0,origin})
  }
}

export function tripBrief(g){
  const m=missionFor(g.trip)
  return `<section class="trip-brief"><b>${m.name}${m.route.length>1?' · Stop '+(g.trip.stage+1)+'/'+m.route.length:''}</b><p>${m.description}</p><p>${m.stops[g.trip.stage]}</p></section>`
}
export function tripResult(g,item,retry,home){
  const m=missionFor(g.trip),stage=g.trip.stage,next=m.route[stage+1],won=g.state==='won'
  const card=steder[g.index].kort[storyAt(g.index)]
  const headline=!won?'Prøv igen!':next!=null?'Videre til næste stop!':m===missions.kbh?'København er reddet!':'Mission fuldført!'
  return `<small>${m.name} · ${g.map.name}</small><h2>${headline}</h2>
    <p>${won?m.stops[stage]:g.missionFailure||m.tip}</p>${losses(g)}${retry}
    ${won&&next!=null?item('travel','Videre til '+maps[next].name,'play','buy'):''}
    ${item('detail','Se nærmere · '+card.titel,'map')}
    ${item('missions','Missioner','flag')}${home}`
}
export function losses(g){
  if(!g.leaks.length)return ''
  const groups=new Map()
  for(const {type,loss,cover} of g.leaks){
    const row=groups.get(type)??{type,n:0,total:0,points:new Set()}
    row.n++
    row.total+=loss
    row.points.add(cover==null?'ingen dækning':Math.round(100*cover/g.route.length)+' %')
    groups.set(type,row)
  }
  const rows=[...groups.values()].sort((a,b)=>b.total-a.total)
  return `<section class="losses"><small>Forbi forsvaret · Sidste dækning på ruten</small>
    ${rows.map(r=>`<p>${r.n} × ${troops[r.type].name} · −${r.total} liv<br>${[...r.points].join(', ')}</p>`).join('')}
    <b>${!g.long&&rows[0].points.has('ingen dækning')?'Byg et angribende forsvar ved et sving.':advice[rows[0].type]}</b></section>`
}
