import {bonusXP,burstXP} from './helteregler.js'
import './leksikon.css'
import {heroEntries,towerEntries,lookup,buildAdvice} from './opslag.js'
import {maps,towers,troops,powers,heroSkills,towerFor,canAim,isAttack} from './game.js'
import {helte} from './helte.js'
import {steder} from './steder.js'
import {towerText,heroText,finalRankText,pulseText,powerScope} from './forklaring.js'
import {towerSkill} from './evner.js'
import {debut,canHit} from './felttog.js'
import {visitors,profiles,quickDebut,waveFacts} from './svenskere.js'
import {missions} from './missioner.js'
import {duration,missionBadge,stopMoney} from './expedition.js'
import {quizGold} from './quiz.js'
import {lines} from './replikker.js'
import {enemyArt} from './army.js'
import {towerArt} from './abilities.js'
import {portrait,icon,hearHero} from './collection.js'
import {svg,art} from './icons.js'
import {showVisitor} from './portraet.js'

const rules=[
  ['Første bølge',art(7),'Tryk på Placér helt, og vælg græs eller en gylden plads tæt på vejen. Når helten står der, kan du trykke på Start bølge. Et tryk på bølgetallet viser hele optoget.'],
  ['Grundskade',towerArt(11),'Det antal livspoint et træf tager før bonusser. En Kronkringle tager 45 på niveau 1. Fire på bakken kan altså koste én svensker 180 livspoint. En rune kan øge skaden.'],
  ['Immun',enemyArt('i'),'Tårnet kan hverken gøre skade eller bremse den type. En Vasaløber er immun over for Snedronningen. Stil en Pølsevogn ved siden af. Helten kan altid ramme med sin puls.'],
  ['Målvalg',towerArt(0),'Tryk på tårnet for at vælge. Forrest går efter den nærmeste ved udgangen. Stærkest går efter flest livspoint tilbage. Hurtigst går efter den største grundfart. Det hjælper mod Fikaløbere.'],
  ['Rækkevidde',art(4),'Cirklen viser, hvor tårnet kan nå. Kig på den markerede del af vejen før køb. En gylden tagplads øger rækkevidden med 25 %. Rådhusklokken styrker kun angribende tårne i cirklen.'],
  ['Helteevner',portrait(0),`Pulsen virker af sig selv. Brug den blå knap én gang pr. bølge. Helten får 1 erfaring for hver klaret bølge. Ved ${bonusXP} får du en fast bonus og ved ${burstXP} en ekstra knap til en områdeevne. Du kan også købe træning mellem bølgerne.`],
  ['Tårnevner',towerArt(6),'På niveau 3 vælger du en fast bonus eller en knap, du kan bruge én gang pr. bølge. Alle tårne af samme slags deler ét tryk. Står der Klar, kan evnen bruges nu.'],
  ['Liv ved passage',art(5),'Når en svensker når udgangen, mister du liv. Skjolde og nogle helteevner kan mindske tabet. I finalen på Let, Mellem og Svær koster Kong Kanel alle dine resterende liv.'],
  ['Optog og bølger',enemyArt('b'),'En bølge kan være delt i to optog. Bølgens evner gælder for begge tilsammen. På Let, Mellem og Svær kommer kongen hver tiende bølge. Når du har vundet, kan du gå videre i frit spil.'],
  ['Bygningsquiz',icon(6),`Slå quizzen til i pausen eller før start. Kampen venter, mens du svarer. Rigtigt giver ${quizGold} guld. Forkert og Spring over koster ingenting. Bybogens øvespørgsmål giver stempler. Læs alle historierne under Steder.`],
  ['Gemte spil',icon(7),'Hver bane, sværhedsgrad og mission huskes lokalt. Lukker du midt i en bølge, starter den bølge forfra med opstillingen fra starten. Dine quizsvar følger med. Under Pause → App og gemte spil kan du flytte en kopi til en anden enhed.']
]
const ruleLinks=[['heroes',0],['towers',11],['foes','i'],['foes','r'],['towers',4],['heroes',1],['towers',6],['foes','b'],['foes','b']]
const titles={foes:'Svenskere',towers:'Forsvar',heroes:'Helte',sites:'Steder',trips:'Missioner',rules:'Spilleregler'}
const source=c=>`<a href="${c.url}" target="_blank" rel="noopener noreferrer">${c.kilde} ↗</a>`
const text=(label,body)=>`<h4>${label}</h4><p>${body}</p>`
const aside=s=>`<blockquote>${s}</blockquote>`
const audioButton=(audio,line,label)=>`<button class="voice-demo" data-speech="${line}" ${audio.muted||!audio.levels.speech?'disabled title="Slå stemmer til i pausen"':''}>${svg('sound')}${label}</button>`
const nameBreaks=s=>s.replace('Midsommerdanser','Midsommer&shy;danser').replace('Knækbrødsvagt','Knækbrøds&shy;vagt').replace('Storebæltsforbindelsen','Storebælts&shy;forbindelsen').replace('Jellingmonumenterne','Jelling&shy;monumenterne')
const row=(id,name,image,note='',find='',skills=[],look='')=>({id:String(id),name,image,note,find,skills,look})
function index(app){
  const book={
    foes:visitors.map(id=>row(id,troops[id].name,enemyArt(id),app.met.has(id)?'✓ Mødt':'',profiles[id].find,[],profiles[id].look)),
    towers:towers.map((t,i)=>row(i,t.name,towerArt(i),'',towerFor(app.game,i).role+' '+towerText(app.game,i).summary,towerEntries(app.game,i))),
    heroes:helte.map((person,i)=>row(i,person.navn,portrait(i),'',person.art+' '+powers[i].role,heroEntries(i))),
    sites:maps.map((m,i)=>row(i,m.name,`<span class="preview m${i}"></span>`,'',steder[i].kort.map(c=>c.titel).join(' '))),
    trips:Object.entries(missions).map(([id,m])=>row(id,m.name,missionBadge(id),app.completed.has(id)?'✓ Klaret':'',m.route.map(i=>maps[i].name).join(' '))),
    rules:rules.map(([name,image,body],i)=>row(i,name,image,'',body))
  }
  for(const [section,entries] of Object.entries(book))for(const r of entries)r.section=section
  return book
}

function counter(g,i){
  const {price,reason,missing}=buildAdvice(g,i)
  const note=reason||(missing?'Mangler '+missing:'Du har råd')
  return `<button data-ref="towers:${i}">${towerArt(i)}<span>${towers[i].name}<span class="counter-role">${towerFor(g,i).role}</span>
    <strong>${price} guld · ${note}</strong></span></button>`
}
function highlight(skill){
  return skill?`<section class="lex-highlight"><b>${skill.name} · Niveau ${skill.level} · ${skill.kind}</b>
    <p>${skill.desc}</p><p>${skill.how}</p></section>`:''
}

function article(h,book,tab,entry,wave){
  const g=h.g,app=h.app,id=entry.id,i=Number(id)
  const link=(section,key)=>{
    const choice=book[section].find(r=>r.id===String(key))
    return `<button data-ref="${section}:${key}">${choice.image}${choice.name}${svg('chevron')}</button>`
  }
  const links=(label,section,keys)=>keys.length?`<h4>${label}</h4><div class="lex-links">${keys.map(key=>link(section,key)).join('')}</div>`:''
  const head=(subtitle,extra='',image=entry.image)=>`<div class="lex-head">${image}<div><small>${subtitle}</small><h3 tabindex="-1">${entry.name}</h3>${extra}</div></div>`
  if(tab==='foes'){
    const {look,rule,detail,counters,joke}=profiles[id],t=troops[id],{count,alive,hp,loss}=waveFacts(g,id,wave)
    const speed=t.speed>=4?'Lynhurtig':t.speed>=2.6?'Hurtig':t.speed>=2?'Mellem':'Langsom'
    const line=lines[id][(wave-1+g.index)%lines[id].length]
    const figure=`<div class="lex-stage"><canvas width="288" height="288" aria-label="${entry.name} på banen. Træk for at dreje."></canvas>
      <button data-turn="-1" aria-label="Drej til venstre">${svg('restart')}</button><button data-turn="1" aria-label="Drej til højre">${svg('restart')}</button></div>`
    return head(entry.note||'Endnu ikke mødt',`<p>${look}</p><p class="lex-rule">${rule}</p>`,figure)+
      `<div class="lex-counters">${counters.map(i=>counter(g,i)).join('')}</div>
      ${audioButton(app.audio,'foe',`<em lang="sv">“${line}”</em>`)}`+
      `<div class="lex-stats"><span>Fart<b>${speed}</b></span><span>Liv ved passage<b>${loss}</b></span><span>Første bølge<b>${quickDebut[id]?'Hurtig '+quickDebut[id]+'<br>':''}Langt spil ${debut[id]}</b></span></div>
      ${hp.length?`<p class="lex-wave">Bølge ${wave} · ${count} i optoget${alive!=null?' · '+alive+' på vejen':''}<br>${hp.join(' eller ')} livspoint ved ankomst${hp.length>1?' · forstærket fortrop':''}</p>`:''}
      <p>${detail}</p>`+aside(joke)+
      (id==='f'||id==='b'?links('Se også','foes',['r']):'')
  }
  if(tab==='towers'){
    const t=towerFor(g,i),s=towerSkill(g,i),card=towerText(g,i)
    const missed=isAttack(i)?visitors.filter(key=>!canHit(i,{type:key})):[]
    const hits=visitors.filter(key=>profiles[key].counters.includes(i))
    const special=i===11?`<p>Fire hurtige kast kan tage ${4*g.specs(i).hit} livspoint på under ét sekund. En Pølsevogn kan holde flokken tilbage, mens bageren arbejder.</p>`:''
    return head(g.price(i)+' guld · '+t.role)+highlight(entry.match)+`<p>${card.summary}</p><p>${t.origin}</p>`+aside(card.joke)+text('God placering',card.tip)+special+
      text('Niveau 2 · '+g.specs(i).upgrade+' guld',s.second)+text('Niveau 3 · vælg én for '+g.specs(i,2).upgrade+' guld',finalRankText(g,i))+
      text('Fast · '+s.master,t.max)+text('Tryk · '+s.active,s.activeDesc+' Alle af denne slags deler ét tryk pr. bølge.')+
      links('Virker godt mod','foes',hits)+links('Går fri','foes',missed)+
      (i===11?links('Giv bageren tid','towers',[10]):'')+links('Spilleregler','rules',canAim(i)?[1,3,6]:[4,6])
  }
  if(tab==='heroes'){
    const hero=helte[i],power=powers[i],s=heroSkills[i],card=heroText(i)
    return head(hero.art+' · '+hero.tid,audioButton(app.audio,'hero','Hør kampråb'))+highlight(entry.match)+
      text('Automatisk puls',pulseText(i))+text(power.name+' · '+powerScope[i],power.describe(0)+' Tryk på den blå knap én gang pr. bølge.')+
      text('God timing',card.tip)+aside(card.joke)+text('Niveau 2 · '+s.passive,`Ved ${bonusXP} erfaring. `+s.passiveDesc+' '+pulseText(i,2))+text('Blå knap · '+power.name,power.describe(1))+
      text('Niveau 3 · '+s.burst,`Ved ${burstXP} erfaring. `+s.burstDesc+' Tryk én gang pr. bølge. '+pulseText(i,3))+text('Blå knap · '+power.name,power.describe(2))+
      text('Historien bag helten',hero.tekst)+source(hero)+links('Spilleregler','rules',[5])
  }
  if(tab==='sites'){
    const place=steder[i]
    return head(h.collection.count(i)+' af 3 stempler',`<p>${place.intro}</p>`)+place.kort.map((c,n)=>
      text((app.seals.has(i+'-'+n)?'✓ ':'')+c.titel,c.tekst)+source(c)+
      (i===g.index?`<button class="lex-visit" data-chapter="${n}">${svg('map')}Se nærbillede i Bybogen</button>`:'')).join('')+
      links('Missioner her','trips',Object.keys(missions).filter(key=>missions[key].route.includes(i)))
  }
  if(tab==='trips'){
    const m=missions[id]
    return head(duration(m),`<p>${m.lives} liv · ${m.gold} guld</p>`)+`<p>${m.description} ${stopMoney(m)}</p>`+aside(m.tip)+links('Ruten','sites',m.route)+
      (g.practice?'':'<button class="menurow buy" data-open-trip>Se hold og mission</button>')+
      (m.hero!=null?links('Helt','heroes',[m.hero]):'')+(m.types?links('Forsvar','towers',m.types):'')
  }
  const ref=ruleLinks[i]
  return head('Spilleregler')+`<p>${rules[i][2]}</p>`+(ref?links('Se et eksempel',ref[0],[ref[1]]):i===9?links('Læs om stedet','sites',[g.index]):'')
}

// Et selvstændigt vindue bevarer valgt plads, udsnit og rulleposition, også
// når spilleren åbner en artikel fra næste bølge i et andet vindue.
export function openLexicon(h,tab='foes',key=null,wave=h.g.wave){
  if(document.getElementById('lexicon'))return
  const app=h.app,audio=app.audio,book=index(app),paused=app.paused
  app.paused=true
  audio.speech.stop()
  if(audio.previewing)audio.stopMusic()
  app.soundScene()
  const modal=document.createElement('dialog')
  modal.id='lexicon'
  modal.setAttribute('aria-label','Leksikon')
  const origin=h.page==='army'?'Bølge '+wave:h.page==='pause'?'Menu':h.page==='book'?'Bybogen':['expedition','newJourney'].includes(h.page)?'Hold':tab==='towers'&&key!=null?'Tårn':'Spil'
  modal.innerHTML=`<div class="lex-shell">
    <div class="lex-top"><button data-back>${svg('chevron')}<b></b></button><h2>${icon(6)}Leksikon</h2>
      <span class="lex-met">Mødt ${app.met.size} af ${visitors.length}</span>
      <span class="lex-count" aria-live="polite"></span>
      <button aria-label="Luk leksikon" title="Luk leksikon" data-dismiss>${svg('close')}</button></div>
    <nav aria-label="Kapitler">${Object.entries(titles).map(([id,title])=>`<button data-tab="${id}">${title}</button>`).join('')}</nav>
    <div class="lex-pages"><div class="lex-index"><input type="search" aria-label="Søg i hele leksikonet" enterkeyhint="search" placeholder="Søg navn, evne eller kendetegn" autocomplete="off">
      <div class="lex-grid"></div></div>
      <div class="lex-reader"><article></article>
        <div class="lex-turn" role="group" aria-label="Bladr i kapitlet">
          <button data-flip="-1">${svg('chevron')}Forrige</button>
          <div><button data-index>${svg('grid')}Oversigt</button><span aria-live="polite"></span></div>
          <button data-flip="1">Næste${svg('chevron')}</button>
        </div>
      </div>
    </div></div>`
  document.body.append(modal)
  const q=s=>modal.querySelector(s),grid=q('.lex-grid'),detail=q('article'),search=q('input')
  const history=[]
  let current=null,removeFigure,matches=[],position=-1
  function close(){
    removeFigure?.()
    audio.speech.stop()
    modal.close()
    modal.remove()
    app.paused=paused
    app.last=performance.now()
    app.soundScene()
  }
  function show(entry,focus=false){
    audio.speech.stop()
    removeFigure?.()
    removeFigure=null
    current=entry
    modal.classList.toggle('reading',!!entry)
    const display=entry??matches[0]
    position=matches.indexOf(display)
    const prev=history.at(-1)
    const destination=prev?book[prev.section].find(r=>r.id===prev.key)?.name||titles[prev.tab]:origin
    q('[data-back] b').textContent=prev?'Tilbage':origin
    q('[data-back]').title='Tilbage til '+destination
    q('[data-back]').setAttribute('aria-label','Tilbage til '+destination)
    const section=display?.section??tab
    q('.lex-met').hidden=section!=='foes'
    for(const button of modal.querySelectorAll('[data-tab]'))button.setAttribute('aria-pressed',String(button.dataset.tab===section))
    q('.lex-turn').hidden=!display
    const counter=display?(position+1)+' af '+matches.length:''
    q('.lex-count').textContent=q('.lex-turn span').textContent=counter
    for(const button of modal.querySelectorAll('[data-flip]')){
      const neighbor=matches[position+Number(button.dataset.flip)]
      button.disabled=!neighbor
      button.setAttribute('aria-label',button.textContent+(neighbor?' · '+neighbor.name:''))
    }
    for(const button of grid.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.entry===display?.id&&button.dataset.kind===section))
    detail.innerHTML=display?article(h,book,section,display,wave):''
    if(!display)return
    if(section==='foes')removeFigure=showVisitor(app.view,q('canvas'),display.id)
    detail.scrollTop=0
    const active=q('[data-entry][aria-pressed=true]')
    if(entry&&active.getClientRects().length){
      const choice=active.getBoundingClientRect(),list=grid.getBoundingClientRect()
      if(choice.top<list.top)grid.scrollTop+=choice.top-list.top
      else if(choice.bottom>list.bottom)grid.scrollTop+=choice.bottom-list.bottom
    }
    if(focus)q('h3').focus({preventScroll:true})
  }
  function render(key=null,top=0,section=tab){
    const searching=!!search.value.trim()
    modal.dataset.section=searching?'search':tab
    matches=lookup(book,tab,search.value)
    grid.innerHTML=matches.map(r=>`<button data-kind="${r.section}" data-entry="${r.id}">${r.image}
      <b>${nameBreaks(r.name)}</b>${searching?`<span class="lex-match">${r.match?r.match.name+' · Niveau '+r.match.level:titles[r.section]}</span>`:''}
      ${r.note?`<span class="lex-mark">${r.note}</span>`:''}</button>`).join('')||'<p>Ingen opslag. Prøv et andet ord.</p>'
    const entry=key===null?null:matches.find(r=>r.id===String(key)&&r.section===section)
    show(entry)
    if(!entry)grid.scrollTop=top
  }
  function remember(focus=matches[position]){
    history.push({tab,section:focus?.section??tab,key:current?.id??null,filter:search.value,top:grid.scrollTop,articleTop:detail.scrollTop,focus:focus?.id})
  }
  const rowFor=(section,id)=>q(`[data-kind="${section}"][data-entry="${id}"]`)
  function back(){
    const prev=history.pop()
    if(!prev)return close()
    tab=prev.tab
    search.value=prev.filter
    render(prev.key,prev.top,prev.section)
    grid.scrollTop=prev.top
    detail.scrollTop=prev.articleTop
    const target=prev.key!=null?q('h3'):rowFor(prev.section,prev.focus)||q('[aria-pressed=true][data-tab]')
    target?.focus({preventScroll:true})
  }
  function overview(){
    const prev=history.at(-1)
    if(prev?.tab===tab&&prev.key===null&&prev.filter===search.value)return back()
    const target=rowFor(current?.section,current?.id)
    show(null)
    target?.scrollIntoView({block:'nearest'})
    target?.focus({preventScroll:true})
  }
  function flip(step){
    const entry=matches[position+step]
    if(!entry)return
    if(!current)remember()
    show(entry,true)
  }
  modal.oncancel=e=>{e.preventDefault();back()}
  modal.onkeydown=e=>{
    if(e.target===search&&e.key==='Enter'&&matches.length){
      e.preventDefault()
      grid.querySelector('button').click()
      return
    }
    if(e.target===search||e.altKey||e.ctrlKey||e.metaKey||!detail.clientWidth)return
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      flip(e.key==='ArrowRight'?1:-1)
    }
  }
  search.oninput=()=>render()
  modal.onclick=e=>{
    const button=e.target.closest('button')
    if(e.target===modal)return close()
    if(!button)return
    const data=button.dataset
    if('dismiss' in data)return close()
    if('back' in data)return back()
    if('index' in data)return overview()
    if(data.flip)return flip(Number(data.flip))
    if(data.speech){
      const id=matches[position].id
      if(data.speech==='hero')return hearHero(audio,id,button)
      return audio.previewSpeech(lines[id][(wave-1+h.g.index)%lines[id].length])
    }
    if(data.entry!=null){
      const entry=matches.find(r=>r.id===data.entry&&r.section===data.kind)
      if(!current)remember(entry)
      return show(entry,true)
    }
    if(data.tab||data.ref){
      if(data.tab===tab&&!current&&!search.value)return
      if(data.tab===tab&&current&&!search.value)return overview()
      if(current||data.ref||search.value)remember()
      const [next,id]=data.ref?data.ref.split(':'):[data.tab,null]
      tab=next
      search.value=''
      render(id)
      if(id!=null)q('h3').focus({preventScroll:true})
      return
    }
    if('openTrip' in data){
      h.missionId=current?.id??grid.firstElementChild.dataset.entry
      close()
      h.open('expedition')
    }
    if(data.chapter!=null){
      close()
      h.collection.entries[h.g.index]=Number(data.chapter)
      h.open('book')
    }
  }
  modal.showModal()
  render(key)
}
