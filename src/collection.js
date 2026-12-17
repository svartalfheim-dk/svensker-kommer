import {bonusXP,burstXP,heroClip} from './helteregler.js'
import {helte} from './helte.js'
import {maps,powers,heroSkills} from './game.js'
import {trainingCost} from './training.js'
import {tour,numberFor} from './tour.js'
import {steder} from './steder.js'
import {svg} from './icons.js'
import {heroText,powerScope,pulseText} from './forklaring.js'

export const icon=i=>`<span aria-hidden="true" class="art new a${i}"></span>`
export const portrait=i=>i<4?icon(i):`<span aria-hidden="true" class="art heroes-art a${i-4}"></span>`
export const felttogArt=i=>`<span aria-hidden="true" class="art march-art a${i}"></span>`
export const fairy=i=>`<span aria-hidden="true" class="art fairytale a${i}"></span>`
export function hearHero(audio,hero,button){
  // De to blå råb, områdeevnen og til sidst hilsenen ved placering.
  const n=Number(button.dataset.take||0)%4+1
  button.dataset.take=n
  button.innerHTML=svg('sound')+' Hør kampråb · '+n+'/4'
  audio.previewSpeech(heroClip(hero,n%4))
}
const source=(url,name)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name} <span aria-hidden="true">↗</span></a>`
const places=[
  [[0,12.4,-7.76,12,.49],[1.03,1.98,4.05,9,.56],[0,3,-3.44,11,.4]],
  [[0,1.8,0,39,.995],[0,2.1,14.95,13,.44],[0,5.5,-18.54,16,.47]],
  [[-3.17,3.54,-13.1,11.4,.51],[0,1,-1.34,22,1],[0,2.7,-6.27,13,.45]]
]
const sealId=(map,i)=>map+'-'+i
const pageArrows=(id,label,style='')=>`<button class="${style}" aria-label="${label}" data-step="${id}">${svg('chevron')}</button>`

export class Collection{
  constructor(hud){
    this.h=hud;this.app=hud.app
    this.entries=maps.map(()=>0)
  }
  get game(){return this.app.game}
  count(id=this.game.index){return steder[id].kort.filter((_,i)=>this.app.seals.has(sealId(id,i))).length}
  refresh(){
    const g=this.game,person=helte[g.hero]
    const b=document.getElementById('book')
    b.innerHTML=icon(6)+`<span>Bybogen</span><em>${this.count()}/3</em>`
    b.title='Se bygningerne på tæt hold og saml stempler (B)'
    const hero=document.getElementById('hero')
    hero.classList.toggle('choose',g.canChoose&&!g.practice&&g.heroPad<0)
    hero.innerHTML=portrait(g.hero)+`<span><small>${g.heroPad<0?(g.canChoose?'Vælg helt':'Din helt'):'Niveau '+g.heroRank+(g.heroRank<3&&g.state==='ready'?' · Træn':'')}</small><b>${person.navn}</b></span>`
    hero.setAttribute('aria-label',person.navn+(g.heroPad<0?(g.canChoose?' · Vælg helt':' · Placér helt'):' · Se evner og træning'))
    hero.title=person.navn+' · '+g.power.describe(g.heroRank-1)+' (H)'
  }
  heroMenu(){
    const g=this.game,n=this.choice??g.hero,h=helte[n],p=powers[n],s=heroSkills[n]
    const {tip,joke}=heroText(n)
    const rank=g.canChoose||g.hero===n?g.heroRank:1
    const pick=g.canChoose?`<button class="buy" data-pick="${n}">${g.heroPad<0?'Placér':'Spil med'} ${h.navn} ${svg('play')}</button>`:
      `<button class="buy" data-page="close">Fortsæt med ${helte[g.hero].navn}</button>`
    return `<header><h2>${g.canChoose?'Vælg din helt':'Danske helte'}</h2>
        <small>${g.canChoose?'Gratis · Vælg før første bølge':'Fast helt på denne bane'}</small></header>
      <section class="team">
        <div class="lineup" aria-label="Alle helte">${helte.map((a,i)=>`<button title="${a.navn} · ${powers[i].role}" aria-label="${a.navn}" data-person="${i}" aria-pressed="${n===i}">
          <span class="portrait" style="--glow:${powers[i].color}">${portrait(i)}</span>
          <b>${a.navn.replace('Anne Marie Carl-Nielsen','A.M. Carl-Nielsen')}</b></button>`).join('')}</div>
        <nav class="browse">${pageArrows(-1,'Forrige helte','prev')}<span aria-live="polite"></span>${pageArrows(1,'Næste helte','next')}</nav>
      </section>
      <div class="story">
        <div class="identity"><h3>${h.navn}</h3>
          <button class="voice-demo" aria-label="Hør kampråb" data-voice="${n}">${svg('sound')} Hør kampråb</button></div>
        <nav class="hero-tabs">${['Evne','Niv. 2','Niv. 3','Historie','Puls'].map((name,i)=>`<button data-detail="${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</nav>
        <div class="skill-preview" aria-live="polite">
          <section><small><span>${p.role} · </span>Blå knap én gang pr. bølge</small>
            <p><b>${p.name}</b> ${powerScope[n]}. ${p.describe(rank-1)}</p>
            <div class="puls"><small>Automatisk puls · Niveau ${rank}</small><p>${pulseText(n,rank)}</p></div>
            <p class="hero-advice">${tip}</p></section>
          <section hidden><small>2 · Fast bonus ved ${bonusXP} erfaring</small>
            <p><b>${s.passive}</b> ${s.passiveDesc}</p>
            <p class="hero-advice">+1 erfaring pr. bølge. Træn mellem bølgerne for højst ${trainingCost(0)} guld.</p></section>
          <section hidden><small>3 · Områdeevne ved ${burstXP} erfaring</small>
            <p><b>${s.burst}</b> ${s.burstDesc} Én gang pr. bølge.</p>
            <p class="hero-advice">+1 erfaring pr. bølge. Træn fra niveau 2 for højst ${trainingCost(bonusXP)} guld.</p></section>
          <section hidden><small>${h.art} · ${h.tid}</small>
            <p>${h.tekst}</p>${source(h.url,h.kilde)}<p class="hero-joke">${joke}</p></section>
          <section hidden><small>Automatisk puls · Niveau ${rank}</small>
            <p>${pulseText(n,rank)}</p><p class="hero-advice">${tip}</p></section>
        </div>
      </div>
      ${pick}`
  }
  atlas(){
    return `<small>Bybogen · ${this.app.seals.size}/${steder.length*3} stempler</small>
      <h2>Danmark rundt</h2>
      <p class="byline">Rejs direkte til en bygning, og find de tre historier på stedet.</p>
      <div class="places">${tour.map(i=>`<details name="udflugt" ${i===this.game.index?'open':''}>
        <summary><span>${numberFor(i)}</span><b>${maps[i].name}</b><em>${this.count(i)}/3</em>${svg('chevron')}</summary>
        <div><p>${steder[i].intro}</p><button class="visit" data-visit="${i}">Se stedet ${svg('play')}</button></div></details>`).join('')}</div>
      <button class="menurow buy" data-page="book">Tilbage til ${this.game.map.name}</button>`
  }
  story(){
    const g=this.game,id=g.index,i=this.entries[id]
    const cards=steder[id].kort,card=cards[i],done=this.app.seals.has(sealId(id,i))
    return `<div class="page-head">${icon(6)}<div><small>Bybogen · ${this.count()}/3 stempler</small>
        <h2>${g.map.name}</h2></div></div>
        <div class="pages"><button class="book-index" data-page="lexicon">Leksikon ${svg('chevron')}</button>${cards.map((c,j)=>`<button data-entry="${j}" aria-label="${c.titel}" aria-pressed="${i===j}">${this.app.seals.has(sealId(id,j))?icon(7):j+1}</button>`).join('')}</div>
        <article>
          <div class="chapter">${pageArrows(-1,'Forrige historie','prev')}<h3>${this.ask?"Hvad husker du?":card.titel}</h3>${pageArrows(1,'Næste historie','next')}</div>
          ${this.ask?`<p>${card.sporgsmaal}</p><div class="answers">${card.svar.map((s,j)=>`<button data-answer="${j}">${s}</button>`).join('')}</div>
             <div class="feedback" role="status">Vælg et svar</div>
             <button class="plain" data-read>Læs historien igen</button>`:
            `<p>${card.tekst}</p>${source(card.url,card.kilde)}
             ${done?`<div class="seal">${icon(7)}<strong>${this.count()===3?'Alle tre stempler i hus!':'Du fik et stempel!'}</strong>
             <button data-quiz>Prøv igen</button></div>`:''}
             ${!done?`<button class="menurow buy" data-quiz>Tag quizzen ${svg('play')}</button>`:
              this.count()===3?`<button class="menurow buy" data-page="${g.trip?'close':'maps'}">${g.trip?'Tilbage til missionen':'Se de andre baner'}</button>`:
              `<button class="menurow buy" data-next>Find næste stempel</button>`}`}
        </article>
        <nav>${g.trip?`<button data-page="missions">${svg('map')} Missioner</button>`:`<button data-page="atlas">${svg('map')} Danmark rundt</button>`}<button data-page="close">Til spillet ${svg('play')}</button></nav>`
  }
  begin(){
    if(this.camera)return
    const {zoom,angle,pitch,panX,panY}=this.app.view
    this.camera={zoom,angle,pitch,panX,panY}
    document.getElementById('spil').classList.add('exploring')
  }
  focus(){
    const v=this.app.view,g=this.game,id=g.index,i=this.entries[id]
    const [x,y,z,span,pitch]=(g.map.focus||places[id])[i]
    const card=document.querySelector('#modal.book')
    const w=innerWidth,h=innerHeight,below=w<=650&&h>w
    const roomW=below?w:Math.max(90,w-card.offsetWidth-18)
    const roomH=below?Math.max(h*.31,h-card.offsetHeight-16):h
    const angle=(id===0&&i!==1)?-.09:id===2&&i===0?-.127:g.map.angle
    const next={x,y,z,left:roomW*.5,top:roomH*.5,unit:Math.min(roomW,roomH)/span}
    if(v.focus&&v.w===w&&v.h===h&&v.angle===angle&&v.pitch===pitch&&Object.keys(next).every(key=>v.focus[key]===next[key]))return
    v.focus=next
    Object.assign(v,{panX:0,panY:0,angle,pitch})
    v.resize()
  }
  end(){
    if(!this.camera)return
    const v=this.app.view
    document.getElementById('spil').classList.remove('exploring')
    Object.assign(v,this.camera,{focus:null})
    this.camera=null;this.ask=false
    v.resize();v.draw(this.app.clock);this.h.layout()
  }
  wire(modal,page){
    this.resizeTeam?.disconnect()
    const h=this.h,g=this.game,id=g.index,i=this.entries[id],card=steder[id].kort[i]
    if(page==='heroes'){
      const people=[...modal.querySelectorAll('[data-person]')]
      const browse=modal.querySelector('.browse')
      let first=this.choice,perPage
      const showPage=i=>{
        perPage=Number(getComputedStyle(modal).getPropertyValue('--per-page'))
        const pages=Math.ceil(people.length/perPage)
        const page=(Math.floor(i/perPage)+pages)%pages
        first=page*perPage
        people.forEach((b,j)=>b.hidden=j<first||j>=first+perPage)
        browse.hidden=pages===1
        browse.querySelector('span').textContent=`Helte · ${page+1} / ${pages}`
      }
      showPage(first)
      this.resizeTeam=new ResizeObserver(()=>{
        const selected=people[this.choice]
        showPage(selected.hidden?first:this.choice)
        if(!tabs[4].offsetWidth&&tabs[4].getAttribute('aria-pressed')==='true')tabs[0].click()
      })
      this.resizeTeam.observe(modal)
      for(const b of browse.querySelectorAll('button'))b.onclick=()=>showPage(first+Number(b.dataset.step)*perPage)
      const tabs=modal.querySelectorAll('[data-detail]')
      const preview=modal.querySelector('.skill-preview')
      tabs.forEach((b,i)=>b.onclick=()=>{
        tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===b)))
        Array.from(preview.children).forEach((panel,j)=>panel.hidden=i!==j)
        preview.scrollTop=0
      })
      for(const b of people)b.onclick=()=>{
        const active=modal.querySelector('[data-detail][aria-pressed=true]').dataset.detail
        this.choice=+b.dataset.person;h.open('heroes')
        modal.querySelector(`[data-detail="${active}"]`).click()
        modal.querySelector(`[data-person="${this.choice}"]`).focus({preventScroll:true})
      }
      modal.querySelector('[data-voice]').onclick=e=>hearHero(this.app.audio,this.choice,e.currentTarget)
      const pick=modal.querySelector('[data-pick]')
      if(pick)pick.onclick=()=>{if(g.chooseHero(+pick.dataset.pick)){
        this.app.save();h.close()
        if(g.heroPad<0)h.beginPlacement()
        else h.refresh()
      }}
    }
    if(page==='atlas'){
      modal.querySelector('details[open]')?.scrollIntoView({block:'nearest'})
      for(const b of modal.querySelectorAll('[data-visit]'))b.onclick=()=>{
        const dest=Number(b.dataset.visit)
        if(id!==dest)this.app.load(dest)
        h.open('book')
      }
    }
    if(page!=='book')return
    const to=(j,ask=false)=>{
      this.entries[id]=(j+3)%3;this.ask=ask
      this.app.audio.emit('page',this.entries[id]);h.open('book')
    }
    for(const b of modal.querySelectorAll('[data-step]'))b.onclick=()=>to(i+Number(b.dataset.step))
    for(const b of modal.querySelectorAll('[data-entry]'))b.onclick=()=>to(+b.dataset.entry)
    const click=(sel,fn)=>{const b=modal.querySelector(sel);if(b)b.onclick=fn}
    click('[data-quiz]',()=>to(i,true))
    click('[data-read]',()=>to(i))
    click('[data-next]',()=>to([i+1,i+2].find(j=>!this.app.seals.has(sealId(id,j%3)))))
    for(const b of modal.querySelectorAll('[data-answer]'))b.onclick=()=>{
      if(+b.dataset.answer!==card.rigtigt){
        b.classList.add('miss');b.disabled=true
        modal.querySelector('.feedback').textContent='Prøv igen, eller læs historien en gang til.'
        return
      }
      if(!this.app.seals.has(sealId(id,i)))this.app.audio.emit('stamp')
      this.app.seals.add(sealId(id,i))
      try{localStorage.setItem('kbh-stempler',JSON.stringify([...this.app.seals]))}catch{}
      this.app.audio.tune([523,659,784,1047]);this.refresh()
      to(i)
    }
    this.begin()
    this.focus()
  }
}
