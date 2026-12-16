import './handbook.css'
import {towers,towerFor,towerKeys} from './game.js'
import {towerSkill} from './evner.js'
import {towerArt} from './abilities.js'
import {art} from './icons.js'
import {towerText,finalRankText} from './forklaring.js'

const gold=n=>`<span class="hb-gold">${art(6)}${n} guld</span>`

function entry(g,i){
  const t=towerFor(g,i),skill=towerSkill(g,i)
  const {summary,tip,joke}=towerText(g,i)
  return `<section class="hb-page" id="hb-page-${i}" role="tabpanel" aria-labelledby="hb-tab-${i}" aria-hidden="${i!==0}" tabindex="${i===0?0:-1}">
    <div class="hb-summary">
      <span class="hb-portrait" style="--shine:${t.color}a3">${towerArt(i)}</span>
      <div><h3>${t.name}</h3><span>${t.role}</span></div>${gold(t.cost)}
    </div>
    <p>${summary.replaceAll(' %',' %')}</p>
    <p class="hb-joke">${joke}</p>
    <p class="hb-tip"><b>Prøv selv</b> ${tip}</p>
    <h4>Niveau 2 ${gold(g.specs(i).upgrade)}</h4>
    <p>${skill.second}</p>
    <h4>Niveau 3 · Vælg én vej ${gold(g.specs(i,2).upgrade)}</h4>
    <p>${finalRankText(g,i)}</p>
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
