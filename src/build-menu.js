import {towers,towerKeys,towerFor,isAttack} from './game.js'
import {cost,pretty,towerArt} from './abilities.js'
import {towerText} from './forklaring.js'
import {svg} from './icons.js'

// Et lille borgtårn med Dannebrog, også synligt når kortene er gemt.
const castle=`<svg class="castle" viewBox="0 0 64 66" aria-hidden="true">
  <defs>
    <linearGradient id="stone" x2="0.9" y2="0.24">
      <stop stop-color="#ffefbb"/><stop offset=".54" stop-color="#eeb562"/><stop offset="1" stop-color="#b46535"/>
    </linearGradient>
  </defs>
  <g stroke="#402415" stroke-width="2.2" stroke-linejoin="round">
    <path d="M25 29V5" stroke-width="4"/><path d="M25 29V5" stroke="#ffe0a2"/>
    <path d="M26 5Q33 1 43 5T60 4L58 21Q51 25 42 21T26 21Z" fill="#ec2032"/>
    <path d="M37 4V20M26 13Q33 9 43 13T59 12" fill="none" stroke="#fff9ee" stroke-width="3.6"/>
    <circle cx="25" cy="4" r="3" fill="#ffdd76" stroke-width="1.5"/>
    <path d="M13 38H49L53 58H9Z" fill="url(#stone)"/>
    <path d="M13 38H49L50 44H12Z" stroke="none" fill="#9d5429"/>
    <path d="M8 24H19V30H26V24H36V30H43V24H54V36L48 40H14L8 36Z" fill="url(#stone)"/>
    <path d="M10 26H17M28 26H34M45 26H52M11 35H51M15 48H21M41 54H50" stroke="#ffedaa" stroke-linecap="round"/>
    <path d="M9 57H53L56 63H6Z" fill="url(#stone)"/>
    <path d="M24 63V52a7 7 0 0 1 14 0V63Z" fill="#382436"/>
  </g>
</svg>`

export function buildMenu(){
  return `<button class="plate" id="build-toggle" aria-expanded="false" aria-controls="deck" aria-keyshortcuts="T" title="Byg forsvar (T)">
      ${castle}<span>Byg forsvar</span>${svg('chevron')}
    </button>
    <div id="deck" role="group" aria-label="Vælg forsvar" hidden>
      ${towers.map((t,i)=>`<button class="card" data-id="${i}" style="--glow:${t.color}a3" aria-keyshortcuts="${towerKeys[i]}">
        <span class="portrait">${towerArt(i)}</span><kbd>${towerKeys[i].toUpperCase()}</kbd>
        <strong>${t.name}</strong><span class="role">${t.role}</span>${cost(t.cost)}
      </button>`).join('')}
      <button id="read-cards" aria-pressed="false" aria-controls="tip">${svg('help')} <span>Læs kort</span></button>
      <div id="tip" class="bubble" role="status" hidden></div>
    </div>`
}

export function wireBuildMenu(h){
  const button=document.getElementById('build-toggle')
  const deck=document.getElementById('deck')
  h.cards=[...deck.querySelectorAll('.card')]
  // Lad et lodret træk på håndtaget åbne eller lukke, uden et ekstra klik ved slip.
  let startY,dragged=false
  button.onpointerdown=e=>{
    startY=e.clientY;dragged=false
    button.setPointerCapture(e.pointerId)
  }
  // Stop browserens rulning ved et strøg, så det næste tryk når frem til kortet.
  button.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
  button.onpointercancel=()=>{startY=undefined}
  button.onpointerup=e=>{
    if(startY===undefined||Math.abs(startY-e.clientY)<25)return
    dragged=true
    if(h.deckOpen!==(startY>e.clientY))h.toggleMenu()
  }
  button.onclick=e=>{if(!dragged||!e.detail)h.toggleMenu()}
  const hover=i=>{h.cardHover=i;h.tip();h.range()}
  const read=document.getElementById('read-cards')
  read.onclick=()=>{
    h.readCards=!h.readCards
    hover(h.readCards?-1:h.cardHover)
  }
  h.cards.forEach((card,i)=>{
    card.onclick=()=>h.readCards?hover(i):h.choose(i)
    card.onpointerenter=e=>{if(!h.readCards&&e.pointerType==='mouse')hover(i)}
    card.onpointerleave=()=>{if(!h.readCards)hover(-1)}
    card.onfocus=()=>{if(!h.readCards&&card.matches(':focus-visible'))hover(i)}
    card.onblur=()=>{if(!h.readCards)hover(-1)}
  })
}

export function showMenu(h,open){
  const button=document.getElementById('build-toggle'),deck=document.getElementById('deck')
  if(!open&&deck.contains(document.activeElement))button.focus({preventScroll:true})
  h.deckOpen=open
  h.readCards=false
  h.cardHover=-1
  deck.hidden=!open
  button.setAttribute('aria-expanded',open)
  const label=open?'Luk menu':h.picked>=0?'Skift tårn':'Byg forsvar'
  button.querySelector('span').textContent=label
  button.title=label+' (T)'
}

export function explainCard(h){
  const i=h.cardHover,p=h.g.pads[h.spot]||h.pending
  const tip=document.getElementById('tip')
  const read=document.getElementById('read-cards')
  read.setAttribute('aria-pressed',String(h.readCards))
  read.querySelector('span').textContent=h.readCards?'Til køb':'Læs kort'
  h.cards.forEach((card,n)=>card.classList.toggle('reading',i===n))
  tip.hidden=!h.deckOpen||i<0&&!p&&!h.readCards
  if(tip.hidden)return
  const t=towerFor(h.g,i)
  if(t){
    const g=h.g,stats=g.specs(i,1,p?.y>0),range=pretty(stats.range)
    let info=isAttack(i)?'Rækkevidde '+range+' · Skade '+stats.hit:'Radius '+range+' · Støtte'
    if(i===5){
      const rounds=Math.max(0,g.waveCount-g.wave-(g.state==='running'?1:0))
      info=g.long&&g.pads.some(q=>q.tower?.type===5)?'Du har allerede bygget Den Kgl. Mønt.':
        g.endless?'Frit spil · '+stats.income+' guld pr. hel bølge':rounds*stats.income+' guld inden finalen på niveau 1'
    }
    const {summary,joke}=towerText(g,i)
    tip.innerHTML=`<strong>${t.name}</strong>${summary}<small>${info}</small><em>${joke}</em>`
  }else if(h.readCards){
    tip.innerHTML='<strong>Hvad gør de?</strong>Tryk på kortene for at læse. Vælg »Til køb«, når du vil bygge.'
  }else{
    const where=p.y?'Tagplads · +25 % rækkevidde':'Vælg et forsvar'
    tip.innerHTML=`<strong>${where}</strong>Tryk på et kort for at bygge her.${h.g.heroPad<0?'<small>Du kan også trykke på Placér her.</small>':''}`
  }
  const deck=tip.parentElement
  const x=t?h.cards[i].offsetLeft:0
  tip.style.left=Math.max(0,Math.min(x,deck.clientWidth-tip.offsetWidth))+'px'
}
