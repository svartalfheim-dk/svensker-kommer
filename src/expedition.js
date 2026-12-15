import {itinerary} from './progress.js'
import {maps,towers,troops} from './game.js'
import {helte} from './helte.js'
import {advice} from './wave-guide.js'

export function journeyForm(g,saved){
  if(saved){
    const {trip,round}=saved
    return `<h2>Københavnerrejsen</h2>
      <small>Stop ${trip.stage+1} af 3 · Bølge ${round.wave}</small>
      <p><b>${maps[itinerary[trip.stage]].name}</b></p>
      <p>${helte[trip.hero].navn} · ${round.lives} liv · ${round.coins} guld</p>
      <p>${trip.types.map(i=>towers[i].name).join(' · ')}</p>
      <button class="menurow buy" id="resume-trip">Fortsæt rejsen</button>
      <button class="menurow" data-page="newJourney">Vælg et nyt hold</button>`
  }
  return `<h2>Københavnerrejsen</h2>
    <p>Christiansborg → Amalienborg → Kastellet</p>
    <p>Vind tre baner på ti bølger hver med den samme helt og fire slags forsvar. Du starter med nye liv og nyt guld hvert sted. Dine almindelige baner bevares.</p>
    <label>Helt <select id="captain">${helte.map((h,i)=>`<option value="${i}" ${g.hero===i?'selected':''}>${h.navn}</option>`).join('')}</select></label>
    <div id="crew">${towers.map((t,i)=>`<label><input type="checkbox" value="${i}" ${[0,1,2,6].includes(i)?'checked':''}>${t.name}</label>`).join('')}</div>
    <p class="tiny">Rejsen gemmes på denne enhed. Lukker du midt i en bølge, starter den bølge forfra.</p>
    <button class="menurow buy" id="embark">Start rejsen</button>`
}
export function wireJourney(app,modal){
  const resume=modal.querySelector('#resume-trip')
  if(resume){
    resume.onclick=()=>app.resumeJourney(app.game.index)
    return
  }
  const button=modal.querySelector('#embark')
  const label=app.journey?'Erstat gemt rejse og start':'Start rejsen'
  button.textContent=label
  const types=()=>Array.from(modal.querySelectorAll('#crew input:checked'),el=>+el.value)
  modal.querySelector('#crew').onchange=()=>{
    button.disabled=types().length!==4
    button.textContent=button.disabled?'Vælg fire forsvar · '+types().length+' valgt':label
  }
  button.onclick=()=>{
    if(types().length===4)app.travel({hero:+modal.querySelector('#captain').value,types:types(),stage:0,origin:app.game.index})
  }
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
