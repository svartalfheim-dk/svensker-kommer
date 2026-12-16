import './army.css'
import {towers,troops} from './game.js'
import {canHit,debut,modes} from './felttog.js'
import {fairy,felttogArt} from './collection.js'
import {svg} from './icons.js'
import {advice,builtAttacks} from './wave-guide.js'
import {lines} from './replikker.js'

const classic={s:3,r:4,h:5,v:6,b:7}
const guests={k:3,c:4,m:5,i:6,l:7,f:8}
export const enemyArt=id=>id in classic?fairy(classic[id]):felttogArt(guests[id])

function ownAnswer(g,built,id){
  const answers=built.filter(type=>canHit(type,{type:id}))
  if(answers.length>2)return `<span class="army-ready">${answers.length} af ${built.length} tårntyper kan ramme</span>`
  if(answers.length)return '<span class="army-ready">Kan ramme · '+answers.map(type=>towers[type].name).join(', ')+'</span>'
  return '<span class="army-watch">'+(g.heroPad>=0?'Kun helten kan ramme':'Placér en helt eller et forsvar')+'</span>'
}

function report(g,wave){
  const plan=g.long||g.customWaves?g.planFor(wave):{queue:g.preview,name:g.formation}
  const final=g.long&&wave===g.waveCount
  const types=[...new Set(plan.queue)]
  if(!g.long&&!g.customWaves)for(const id of Object.keys(classic))if(!types.includes(id))types.push(id)
  const built=builtAttacks(g)
  const lead=id=>{
    if(!g.long&&!g.customWaves)return 0
    if(id==='b'||g.long&&debut[id]===wave)return 2
    return built.some(t=>canHit(t,{type:id}))?0:1
  }
  types.sort((a,b)=>lead(b)-lead(a))
  const rows=types.map(id=>{
    const t=troops[id],count=plan.queue.split(id).length-1
    const loss=final&&id==='b'?'Koster alle dine liv ved passage':'Koster '+t.cost+' liv ved passage'
    const text=lines[id][(wave-1+g.index)%lines[id].length]
    return `<div data-foe="${id}" class="enemy ${count?'':'dim'}">
      <button class="army-lookup" data-lex-foe="${id}" aria-label="Slå ${t.name} op">${enemyArt(id)}<span>Slå op</span></button><div>
        <b>${t.name}</b>
        <span>${loss}</span>
        <p>${advice[id]}</p>
        ${g.long||g.customWaves?ownAnswer(g,built,id):''}
        <button class="voice-demo" data-quote="${text}" aria-label="Hør ${t.name}">${svg('sound')}<em lang="sv">“${text}”</em></button>
      </div>
      <strong>×${count}</strong>
    </div>`
  }).join('')
  const details=[]
  if(plan.hint)details.push(plan.hint)
  if(plan.royal)details.push('De fire løbere ved halvt liv er talt med.')
  if(plan.split)details.push(`To optog med ${plan.gap} sekunders mellemrum.`)
  return `<div class="army-summary">
    <h3>${plan.name}</h3>
    ${details.length?`<p>${details.join(' ')}</p>`:''}
  </div>
  <div class="army-list">${rows}</div>`
}

function heading(g,wave){
  if(g.endless)return 'Frit spil · Bølge '+wave
  if(g.long&&wave===g.waveCount)return 'Finale · Bølge '+wave
  return 'Bølge '+wave+' af '+g.waveCount
}

export function army(g){
  const suffix=g.long?' · '+modes[g.mode].name:''
  const switchable=(g.long||g.customWaves)&&g.wave<g.waveCount
  return `<small>Den svenske hær${suffix}</small>
    <h2>${heading(g,g.wave)}</h2>
    ${switchable?`<div class="army-switch" role="group" aria-label="Vælg bølge">
      <button data-wave="${g.wave}" aria-pressed="true">Nu · ${g.wave}</button>
      <button data-wave="${g.wave+1}" aria-pressed="false">Næste · ${g.wave+1}</button>
    </div>`:''}
    <section class="army-report" aria-label="Hele bølgen" aria-live="polite" tabindex="0">${report(g,g.wave)}</section>
    ${g.long?'<div class="army-note">Helten kan ramme alle. Tjek rækkevidden på banen.</div>':''}
    <div class="army-actions"><button class="menurow" data-page="lexicon">${svg('help')}Alle svenskere</button><button class="menurow buy" data-page="close">${svg('play')}Fortsæt</button></div>`
}

export function wireArmy(g,modal,audio,lookup){
  const buttons=modal.querySelectorAll('.army-switch button')
  const body=modal.querySelector('.army-report')
  const selectedWave=()=>Number(modal.querySelector('[data-wave][aria-pressed=true]')?.dataset.wave??g.wave)
  modal.querySelector('[data-page=lexicon]').onclick=()=>lookup(null,selectedWave())
  body.onclick=e=>{
    const foe=e.target.closest('[data-lex-foe]')
    if(foe)return lookup(foe.dataset.lexFoe,selectedWave())
    const button=e.target.closest('[data-quote]')
    if(button)audio.previewSpeech(button.dataset.quote)
  }
  for(const b of buttons)b.onclick=()=>{
    audio.speech?.stop()
    const wave=Number(b.dataset.wave)
    for(const button of buttons)button.setAttribute('aria-pressed',String(button===b))
    modal.querySelector('h2').textContent=heading(g,wave)
    body.innerHTML=report(g,wave)
    for(const button of body.querySelectorAll('.voice-demo'))button.disabled=audio.muted||!audio.levels.speech
    body.scrollTop=0
  }
}
