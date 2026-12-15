import {holger,ice} from './practice.js'
import {svg,art} from './icons.js'
import {portrait} from './collection.js'
import {towers} from './game.js'
import {signals} from './abilities.js'

export const practiceUI=`
  <aside id="invitation" class="plate" hidden>
    <button id="practice" title="Start en øvebane med tre korte bølger">${art(0)}
      <span><small>Øvebane</small>Lær at spille</span>${svg('play')}</button>
    <button id="skip-invite" aria-label="Skjul øvebane">${svg('close')}</button>
  </aside>
  <aside id="coach" class="plate" hidden>
    <div id="advice" role="status" aria-live="polite"></div>
    <button id="quit-practice" title="Forlad øvebanen" aria-label="Forlad øvebanen">${svg('close')}</button>
  </aside>`

const get=id=>document.getElementById(id)
export function wireCoach(h){
  try{h.seenPractice=!!localStorage.getItem('sk-oevebane')}catch{}
  const hide=()=>{
    h.seenPractice=true
    get('invitation').hidden=true
    try{localStorage.setItem('sk-oevebane','1')}catch{}
  }
  get('skip-invite').onclick=hide
  get('practice').onclick=()=>h.app.practice()
  get('quit-practice').onclick=()=>h.app.leavePractice()
  h.hideInvite=hide
}

const stages={
  start1:['Start bølgen','Hold svenskerne væk fra porten. Du mister liv for hver, der når frem.','#start'],
  bridge:['De kommer over broen','Vent lidt, så Holger kan ramme hele flokken.'],
  push:['Brug Kæmpeskridt','Tryk på den blå knap. Holger skubber de fem forreste tilbage.','#start'],
  defend:['Sådan, Holger!','Livgarden skyder selv. Hver svensker, der vender om, giver guld.'],
  start2:['Prøv at bygge i kamp','Start bølgen. Vi bygger, når de hurtige fikaløbere er på vej.','#start'],
  runners:['Fikaløbere på vej','Se, hvor hurtigt de krydser broen.'],
  slow:['Se frosten brede sig','De går 40 % langsommere. Nu får Livgarden tid til flere skud.'],
  start3:['Forsvar slottet','Start sidste bølge. Vi venter med Vintertid, til flere er tæt på.','#start'],
  horses:['Vent på flokken','Vintertid virker i cirklen omkring Snedronningen.'],
  freeze:['Brug Vintertid','Tryk på den lilla knap. Alle i cirklen fryser i fem sekunder.','[data-skill="0"]'],
  frozen:['Iskoldt!','Du kan bruge hver tårntypes evne én gang pr. bølge. Holger har stadig sin egen.']
}
function advice(h){
  const g=h.g,task=g.task,buy=g.purchase
  const pad=i=>'[data-p="'+i+'"]'
  if(!get('tools').hidden){
    if(h.spot===ice.pad){
      if(task==='upgrade')return ['Opgradér til niveau 2','Brug 120 guld. Frosten når længere og gør mere skade.','#upgrade']
      if(task==='specialize')return ['Vælg Vintertid','Grøn giver en fast bonus. Vælg lilla for selv at udløse frosten.','#specialize']
    }
    if(h.spot===holger&&task==='train')return ['Træn Holger','Hver bølge giver ét erfaringspoint. Køb det sidste for at få Jernfod.','#train']
    return ['Tilbage til banen','Luk med krydset, når du har læst færdig.','#unpick']
  }
  if(h.deckOpen&&!buy)return ['Kend dine forsvar','Hvert kort viser pris og evne. Luk menuen for at fortsætte øvelsen.','#build-toggle']
  if(task==='hero')return h.placing?
    ['Sæt Holger i svinget','Tryk på den gyldne ring. Holgers puls rammer op til tre ad gangen.',pad(holger)]:
    ['Placér Holger Danske','Tryk på Placér helt. I øvelsen viser en gylden ring, hvor du skal trykke.','#start']
  if(buy){
    if(h.picked===buy.type)return task==='guard'?
      ['Op på taget','Tryk på den gyldne ring. Herfra rækker Livgarden 25 % længere.',pad(buy.pad)]:
      ['Frost ved broen','Byg på den gyldne ring. Så fortsætter bølgen automatisk.',pad(buy.pad)]
    if(h.deckOpen)return task==='guard'?
      ['Vælg Livgarden','75 guld giver hurtige skud mod ét mål ad gangen.','[data-id="0"]']:
      ['Vælg Snedronningen','Frosten bremser alle i nærheden.','[data-id="2"]']
    return task==='guard'?['Giv Holger hjælp','Åbn Byg forsvar. Du har 350 guld til dine første tårne.','#build-toggle']:
      ['Åbn Byg forsvar','Bølgen venter, mens du vælger et tårn og finder en plads.','#build-toggle']
  }
  if(task==='upgrade'||task==='specialize')return ['Tryk på Snedronningen','Brug dit guld på at forbedre tårnet ved broen.',pad(ice.pad)]
  if(task==='train')return ['Tryk på Holger','Mellem bølgerne kan du træne din helt for guld.','#hero']
  return stages[task]
}

export function coach(h){
  const g=h.g,practice=!!g.practice
  get('invitation').hidden=practice||g.long||g.index!==0||!!g.trip||h.seenPractice||g.state!=='ready'||g.wave!==1||
    g.heroPad!==-1||h.placing||h.deckOpen||h.picked>=0||g.pads.some(p=>p.tower)
  const panel=get('coach')
  panel.hidden=!practice||g.done
  if(h.focusHint)h.focusHint.classList.remove('teach')
  h.focusHint=null
  if(panel.hidden)return
  const [title,text,selector]=advice(h)
  const target=selector&&document.querySelector(selector)
  if(target){
    h.focusHint=target
    target.classList.add('teach')
  }
  const task=g.task
  const picture=task==='hero'||task==='push'||task==='train'?portrait(0):
    ['ice','upgrade','specialize','slow','freeze','frozen'].includes(task)?art(2):art(0)
  const tag=g.waiting||h.inspecting?'Pause':'Øvebane'
  const html=`${picture}<div><small>${tag} · Bølge ${g.wave} af ${g.waveCount}</small><b>${title}</b><p>${text}</p></div>`
  if(h.adviceHTML!==html){get('advice').innerHTML=html;h.adviceHTML=html}
  // Kun de relevante handlinger er tilgængelige. Læsepaneler må altid åbnes.
  get('start').disabled=g.state==='ready'?!task.startsWith('start')&&task!=='hero':g.used||task==='bridge'
  for(const name of ['sell','moveHero','roster','upgrade','specialize','train','rallyNow','castNow']){
    const b=get(name)
    if(!b)continue
    if(name==='rallyNow')b.disabled=g.used||task==='bridge'
    else if(name==='castNow')b.disabled=task!=='freeze'
    else b.disabled=name!==task||(name!=='train'&&h.spot!==ice.pad)
  }
  const spell=document.querySelector('[data-skill="0"]')
  if(spell){
    spell.disabled=task!=='freeze'
    if(!spell.disabled){h.nextSignal=0;signals(h)}
  }
  if(target&&target!==get('unpick')&&get('tools').contains(target)){
    const panel=get('tools')
    panel.scrollTop=Math.max(0,target.offsetTop+target.offsetHeight-panel.clientHeight+12)
  }
  const buy=g.purchase
  h.cards.forEach((card,i)=>card.classList.toggle('later',i!==buy?.type))
  for(const b of h.pads){
    const p=g.pads[+b.dataset.p]
    b.classList.toggle('eligible',!p.tower&&!p.hero&&(h.placing?p.i===holger:h.picked>=0&&p.i===buy?.pad))
  }
}

export function explainPracticeCard(h,i){
  const t=towers[i]
  h.toast(t.name+' · '+t.desc+' Prøv den i en almindelig kamp.',3700)
}
export function practiceResult(item,previous,won){
  return `${art(won?4:8)}<small>Øvebane · Christiansborg</small>
    <h2>${won?'Du er klar til vagt!':'Prøv øvelsen igen'}</h2>
    <p>${won?'Du placerede Holger, byggede i kamp og frøs svenskerne med Vintertid. Vælg Hurtig til ti bølger eller Let til dit første lange spil.':'Du kan øve dig igen uden at miste noget i din kampagne.'}</p>
    ${item('leave','Til '+previous,'play','buy')}
    ${item('maps','Vælg bane','map')}
    ${item('handbook','De tolv forsvar','help')}
    ${item('practice','Spil øvebanen igen','restart')}`
}
