import './handbook.css'
import {towers,specs,towerFor,towerKeys} from './game.js'
import {towerSkill} from './evner.js'
import {towerArt} from './abilities.js'
import {art} from './icons.js'

const tips=[
  'Stil garderen midt i et sving. Skift mål til Hurtigst, når fikaløberne kommer.',
  'Lad Snedronningen bremse de forreste, så resten af flokken når med til braget.',
  'Stil hende lige før Livgarden. Så får garderen flere skud, mens svenskerne har kolde tæer.',
  'Sæt tårnet ved et sving, hvor flokken går tæt. En dalahest alene giver ingen spring.',
  'Find en plads midt mellem flere tårne. Fra et tag rækker klokken 25 % længere.',
  'Spar de gode sving til andre tårne. Byg før bølgen starter. Seks hele bølger betaler for byggeriet.',
  'Lad strålen følge Kong Kanel gennem et langt sving. Slip Ravdragen løs, når flokken går tæt.',
  'Stil stenen lige før Livgarden. Så kan garderen nå at ramme samme rune flere gange.',
  'Stil møllen lige efter Snedronningen. Så blæser svenskerne tilbage i kulden.',
  'Se langs vejen fra enden af en bro. Lysstriben går lige gennem det valgte mål.',
  'Stil vognen ved andre forsvar. De får ekstra tid til at ramme gæsterne i køen.',
  'Bageren kan nå at fylde bakken, mens gæsterne går hen til sidste sving.'
]

const gold=n=>`<span class="hb-gold">${art(6)}${n} guld</span>`

function entry(g,i){
  const t=towerFor(g,i),skill=towerSkill(g,i),mint=i===5&&g?.long
  const tip=mint?'Byg tidligt på en ledig plads. På niveau 1 tager det 30 hele bølger at tjene prisen hjem.':tips[i]
  return `<section class="hb-page" id="hb-page-${i}" role="tabpanel" aria-labelledby="hb-tab-${i}" aria-hidden="${i!==0}" tabindex="${i===0?0:-1}">
    <div class="hb-summary">
      <span class="hb-portrait" style="--shine:${t.color}a3">${towerArt(i)}</span>
      <div><h3>${t.name}</h3><span>${t.role}</span></div>${gold(t.cost)}
    </div>
    <p>${t.desc.replaceAll(' %',' %')}</p>
    <p class="hb-tip"><b>Prøv selv</b> ${tip}</p>
    <h4>Niveau 2 ${gold(specs(i).upgrade)}</h4>
    <p>${skill.second}</p>
    <h4>Niveau 3 · Vælg én vej ${gold(specs(i,2).upgrade)}</h4>
    <div class="hb-branches">
      <div><small>Fast bonus</small><h5>${skill.master}</h5><p>${t.max}</p></div>
      <div><small>Aktiv evne</small><h5>${skill.active}</h5><p>${skill.activeDesc}</p></div>
    </div>
  </section>`
}

export function handbook(g){
  return `<h2>De tolv forsvar</h2>
    <div class="hb-spread">
      <div class="hb-index" role="tablist" aria-label="Vælg et forsvar">
        ${towers.map((t,i)=>`<button role="tab" id="hb-tab-${i}" aria-keyshortcuts="${towerKeys[i]}" aria-controls="hb-page-${i}" aria-selected="${i===0}" tabindex="${i===0?0:-1}" ${i===0?'autofocus':''} style="--shine:${t.color}a3">
          <kbd aria-hidden="true">${towerKeys[i].toUpperCase()}</kbd>${towerArt(i)}<strong>${t.name}</strong>
        </button>`).join('')}
      </div>
      <div class="hb-details">
        <div class="hb-pages">${towers.map((_,i)=>entry(g,i)).join('')}</div>
        <p class="hb-note">Tryk, når der står <b>Klar</b>. Tårne af samme type deler én aktivering pr. bølge.</p>
      </div>
    </div>`
}

export function wireHandbook(modal){
  const body=modal.querySelector('.dialog-body')
  const tabs=[...body.querySelectorAll('.hb-index button')]
  const pages=body.querySelectorAll('.hb-page')
  const details=body.querySelector('.hb-details')
  function choose(n){
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',i===n)
      pages[i].setAttribute('aria-hidden',i!==n)
      tab.tabIndex=pages[i].tabIndex=i===n?0:-1
    })
    tabs[n].focus({preventScroll:true})
    tabs[n].scrollIntoView({block:'nearest'})
    details.scrollTop=0
  }
  tabs.forEach((tab,i)=>{tab.onclick=()=>choose(i)})
  body.onkeydown=e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    const key=towerKeys.indexOf(e.key.toLowerCase())
    if(key>=0){
      e.preventDefault()
      choose(key)
      return
    }
    const i=tabs.indexOf(e.target)
    if(i<0)return
    const n={ArrowLeft:i-1,ArrowRight:i+1,ArrowDown:i+3,ArrowUp:i-3,Home:0,End:tabs.length-1}[e.key]
    if(n===undefined)return
    e.preventDefault()
    choose((n+tabs.length)%tabs.length)
  }
  if(modal.open)tabs[0].focus({preventScroll:true})
}
