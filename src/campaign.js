import {modes} from './felttog.js'
import {maps} from './game.js'
import {coast} from './kyst.js'
import {svg,art} from './icons.js'
import {icon,fairy} from './collection.js'

import {regions,district,numberFor} from './tour.js'
const locations=[[493,406],[495,405],[496,403],[269,333],[135,456],[496,343],[305,464],[231,131],[247,193],[208,383],[288,448],[367,445],[396,431],[446,409],[493,405],[490,509],[545,488]]
const points=locations.map(([x,y])=>x+','+y)
export const stars=n=>`<span class="stars" aria-label="${n} stjerner">${[1,2,3].map(i=>`<i class="${i<=n?'earned':''}">${svg('star')}</i>`).join('')}</span>`
function cartography(app,region){
  const progress=r=>r.ids.filter(i=>app.best[i]>0).length
  const trail=regions[region].ids.map(i=>points[i]).join(' ')
  return `<div class="country">
    <svg aria-hidden="true" viewBox="0 0 620 620" width="100%" height="100%">
      <defs>
        <linearGradient id="isles" gradientTransform="rotate(73 .5 .5)">
          <stop stop-color="#b3d663"/><stop offset="1" stop-color="#79ae56"/>
        </linearGradient>
        <pattern id="waves-bg" patternUnits="userSpaceOnUse" width="78" height="56">
          <path d="M5 10q5 5 10 0t10 0M48 38q5 5 10 0t10 0" fill="none" stroke="#a9eff5" opacity=".23" stroke-width="2"/>
        </pattern>
        <pattern id="woods" patternUnits="userSpaceOnUse" width="99" height="85">
          <g fill="#4a8637" opacity=".5"><path d="m22 13-6 15h12zM28 22l-5 12h10zM15 22l-5 12h10zM76 55l-5 11h10zM83 47l-6 16h12z"/></g>
          <path d="m55 13 14-4m-48 59 10 3" stroke="#def493" opacity=".66" stroke-width="3" stroke-linecap="round"/>
        </pattern>
        <path id="dk" d="${coast}"/>
      </defs>
      <rect width="100%" height="100%" fill="url(#waves-bg)"/>
      <g stroke-linejoin="round"><use href="#dk" stroke="#88ede2" opacity=".18" stroke-width="23"/>
      <use href="#dk" transform="translate(0 6)" fill="#477353" stroke="#206769" stroke-width="7"/>
      <use href="#dk" fill="url(#isles)" stroke="#fae8a0" stroke-width="3.3"/>
      <use href="#dk" fill="url(#woods)"/></g>
      <g transform="translate(490 125)" fill="#f3cf86">
        <circle r="55" stroke="#f3cf86" opacity=".64" fill="none" stroke-width="2"/>
        <circle r="48" stroke="#f3cf86" stroke-width="5" stroke-dasharray="1 4" fill="none"/>
        ${[0,90,180,270].map(n=>`<g transform="rotate(${n})"><path d="M0 -63L12 0H-12Z"/><path d="M0 -63L12 0H0Z" fill="#ad7239"/><path d="M4 -7L28 -28L8 -4Z" fill="#fff1ba"/></g>`).join('')}
        <circle r="7" stroke="#f7bb42" stroke-width="3" fill="#d63436"/><text y="-70" fill="#ffe5a0" text-anchor="middle" font-family="Bree" font-size="21">N</text>
      </g>
      <polyline points="${trail}" stroke="#87472d" stroke-width="3" stroke-linecap="round" fill="none" stroke-dasharray="4 7"/>
      ${locations.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${region===district(i)?8:5}" fill="${app.best[i]?'#ffcd32':region===district(i)?'#ed3b3d':'#31515b'}" stroke="#fff0b0" stroke-width="3"/>`).join('')}
    </svg>
    ${regions.map((r,j)=>`<button data-area="${j}" style="left:${r.x/6.2}%;top:${r.y/6.2}%" aria-pressed="${region===j}"><b>${r.name}</b><span>${progress(r)}/${r.ids.length}</span></button>`).join('')}
    </div>`
}

export function campaign(hud){
  const {app,g,region}=hud,area=regions[region]
  const cleared=maps.filter((_,i)=>app.best[i]>0).length
  const score=maps.reduce((sum,_,i)=>sum+(app.best[i]||0),0)
  return `<header class="campaign-head">
      ${art(4)}<div><small>Danmark rundt · ${cleared} af ${maps.length} baner vundet</small><h2>Svenskerne Kommer!</h2></div>
      <div class="collection-stats" title="Kanelboller, stjerner og stempler">${fairy(8)} ${app.buns.size}/${maps.length} ${svg('star')} ${score}/${maps.length*3} ${icon(7)} ${app.seals.size}/${maps.length*3}</div>
    </header>
    ${g.practice?'':`<div class="map-shortcuts"><button class="map-mode" data-page="difficulty">Sværhedsgrad · ${modes[g.mode].name}<span> · ${modes[g.mode].waves} bølger</span>${svg('chevron')}</button>
      <button class="map-mode" data-page="missions">${svg('flag')} Missioner</button></div>`}
    <button class="practice-entry" data-page="${g.practice?'close':'practice'}">${art(0)}
      <b>Øvebane</b><span>${g.practice?'Fortsæt øvelsen':'Lær at spille · 3 bølger'}</span>${svg('play')}</button>
    <div class="journey">
      ${cartography(app,region)}
      <nav class="tabs">${regions.map((r,i)=>`<button data-area="${i}" aria-pressed="${i===region}">${r.name}</button>`).join('')}</nav>
      <section><h3>${area.name}</h3>
      <div class="destinations">${area.ids.map(i=>{
        const m=maps[i],session=app.sessions[i],wave=app.progress[i]?.wave
        const here=!g.practice&&i===g.index
        const status=here?'Her er du':app.progress[i]?.won?'Sejr · Frit spil':session&&!session.done||wave?'Fortsæt · Bølge '+(session?.wave||wave):app.best[i]?'Gennemført':'Spil bane'
        return `<button data-map="${i}" class="maprow ${here?'current':''}">
        <span class="preview m${i}"></span><span><small>${numberFor(i)} · ${status}</small><b>${m.name}</b>
        <span class="merits">${stars(app.best[i]||0)} ${icon(7)} ${hud.collection.count(i)}/3${app.buns.has(i)?fairy(8):''}</span></span>${svg('play')}</button>`
      }).join('')}</div></section>
    </div>
    <p>Vælg en landsdel og en bane. Du kan fortsætte fra den seneste bølgestart.</p>`
}
export function wireCampaign(hud,modal){
  for(const b of modal.querySelectorAll('[data-area]'))b.onclick=()=>{
    hud.region=Number(b.dataset.area)
    hud.open('maps')
  }
}
