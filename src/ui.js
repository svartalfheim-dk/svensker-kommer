import './rejser.css'
import {openLexicon} from './leksikon.js'
import {quizToggle,wireQuizToggle} from './quiz-toggle.js'
import {battleUI,battleStatus,lossReport} from './battle-hud.js'
import {missionFor,missionBuildBlock} from './missioner.js'
import {journeyForm,wireJourney,losses,missionMenu,tripBrief,tripResult,swapForm,storyAt} from './expedition.js'
import {waveGuide} from './wave-guide.js'
import {army,wireArmy} from './army.js'
import {mission} from './quests.js'
import {WebApp} from './pwa.js'
import {savesPage,wireSaves} from './saves.js'
import {svg,art} from './icons.js'
import {district,tour,numberFor} from './tour.js'
import {campaign,wireCampaign,stars} from './campaign.js'
import {Collection,fairy,portrait} from './collection.js'
import {buildMenu,wireBuildMenu,showMenu,explainCard} from './build-menu.js'
import {cost,towerArt,tools,tray,signals} from './abilities.js'
import {helte} from './helte.js'
import {mixer,wireMixer} from './mixer.js'
import {modes} from './felttog.js'
import {modeButton,modeMenu} from './mode-menu.js'
import {towerFor,maps,isAttack} from './game.js'
import {practiceUI,wireCoach,coach,explainPracticeCard,practiceResult} from './coach.js'
import {handbook,wireHandbook} from './handbook.js'
import {holger} from './practice.js'
import {Field} from './field.js'
import {crowding} from './placement.js'

export const $=s=>document.querySelector(s)
const btn=(id,title,icon=id)=>`<button type="button" class="plate square" id="${id}" aria-label="${title}" title="${title}">${svg(icon)}</button>`

export class HUD{
  constructor(app){
    this.app=app;this.picked=-1;this.spot=-1;this.hover=-1;this.cardHover=-1
    this.collection=new Collection(this)
    this.web=new WebApp(this)
    $('#hud').innerHTML=`
      <header class="top">
        <button id="level" aria-label="Vælg bane" title="Vælg bane" class="plate">${art(4)}<div><small></small><strong></strong></div>${svg('chevron')}</button>
        <button id="book" class="plate" aria-label="Åbn Bybogen"></button>
        <div class="plate resources">
          <span title="Liv">${art(5)}<b id="health"></b></span><i></i>
          <span title="Guld">${art(6)}<b id="balance"></b></span><i></i>
          <button id="waves" title="Se den svenske hær">${art(7)}<span></span></button>
        </div>
        ${btn('sound','Slå lyd fra')}
        <button id="pause" class="plate square" aria-haspopup="dialog" aria-label="Menu og pause" title="Sæt spillet på pause og åbn menuen (Esc)">${svg('pause')}<span>Menu</span></button>
      </header>
      <aside id="camera"><button id="bun" class="plate square" title="Kong Kanels udfordring (O)" aria-label="Kong Kanels udfordring">${fairy(8)}</button>${btn('plus','Zoom ind (+)')}${btn('minus','Zoom ud (−)')}${btn('center','Nulstil kamera (0)')}</aside>
      <button id="difficulty" title="Vælg sværhedsgrad" class="plate" hidden></button>
      ${practiceUI}
      ${battleUI}
      <div id="toolbar">
        ${buildMenu()}
        <div id="wave-guide" class="plate" role="status" hidden></div>
        <div id="placement" class="plate" role="status" hidden></div>
        <div id="skills" aria-label="Aktive evner" hidden></div>
        <div id="actions"><button id="hero" class="plate" aria-label="Helte"></button><button id="speed" class="plate" title="Skift tempo (F)"></button>
          <button id="resume-wave" class="plate" title="Fortsæt bølgen (Esc)" aria-label="Fortsæt bølgen" hidden>${svg('play')}</button>
          <button id="start" class="action"></button></div>
      </div>
      <div id="tools" class="plate" hidden></div>`
    wireBuildMenu(this)
    $('#march button').onclick=()=>this.g.callNext()
    $('#casualties').onclick=()=>this.open('losses')
    wireCoach(this)
    $('#resume-wave').onclick=()=>this.cancel()
    $('#hero').onclick=()=>this.g.heroPad<0?(this.g.practice||this.g.trip?this.beginPlacement():this.open('heroes')):this.select(this.g.heroPad)
    $('#bun').onclick=()=>this.open('quest')
    $('#book').onclick=()=>this.open('book')
    $('#difficulty').onclick=()=>this.open('difficulty')
    $('#level').onclick=()=>this.open('maps')
    $('#pause').onclick=()=>this.open('pause')
    $('#sound').onclick=()=>{app.audio.toggle();this.sound()}
    $('#waves').onclick=()=>this.open('army')
    $('#speed').onclick=()=>{
      app.speed=app.speed===3?1:app.speed+1
      if(!this.g.practice)try{localStorage.setItem('sk-tempo',String(app.speed))}catch{}
      this.stats()
    }
    $('#start').onclick=()=>this.action()
    $('#plus').onclick=()=>app.zoom(1.22)
    $('#minus').onclick=()=>app.zoom(1/1.22)
    $('#center').onclick=()=>{app.view.reset();this.layout();app.redrawIfStopped()}
    $('#modal').oncancel=e=>{e.preventDefault();this.close()}
    $('#modal').onclick=e=>{if(e.target===$('#modal'))this.close()}
    document.addEventListener('visibilitychange',()=>{if(this.page==='pause')this.syncMixer?.()})
    this.sound()
  }
  sound(){
    const m=this.app.audio.muted
    $('#sound').innerHTML=svg(m?'mute':'sound')
    $('#sound').title=m?'Slå lyd til':'Slå lyd fra'
    $('#sound').setAttribute('aria-label',$('#sound').title)
  }
  action(){
    const g=this.app.game
    if(this.placing){this.cancel();return}
    if(g.state==='ready'&&g.heroPad<0){
      if(this.pending)return this.commit(this.pending,-1)
      const pad=g.pads[this.spot]
      if(pad&&!pad.tower)this.deploy(pad.i)
      else this.beginPlacement()
      return
    }
    this.cancel()
    if(g.state==='ready'){
      g.start();this.range()
      if(!g.pads.some(p=>p.tower))this.toast('Tryk på Byg forsvar eller direkte på en fri flade.',3600)
    }else if(g.state==='running'&&!g.rally()&&!g.used)this.toast(g.rallyBlock||'Vent på de næste svenskere.')
    this.stats()
  }
  init(){
    this.teamDrafts=new Map()
    const g=this.app.game
    this.g=g;this.clearToast();this.placing=false;this.pending=null;this.trayKey=''
    this.spot=this.picked=this.hover=this.cardHover=-1
    $('#hud').classList.toggle('practice',!!g.practice)
    $('#bun').hidden=!!g.practice||g.endless||!!g.trip
    if(g.practice)this.hideInvite()
    this.cards.forEach(b=>b.classList.remove('later'))
    showMenu(this,false)
    $('#bun').classList.toggle('complete',this.app.buns.has(g.index))
    $('#deck').classList.toggle('journey',!!g.trip)
    this.cards.forEach((card,i)=>card.hidden=!!g.trip&&!g.trip.types.includes(i))
    $('#level small').textContent=g.trip?(missionFor(g.trip).route.length>1?'Stop '+(g.trip.stage+1)+' / '+missionFor(g.trip).route.length:'Udfordring'):g.practice?g.map.name:modes[g.mode].name+' · Bane '+numberFor(g.index)+' / '+maps.length
    $('#difficulty').innerHTML=modeButton(g)
    $('#level strong').textContent=g.practice?'Øvebane':g.map.name
    $('#level').title=g.map.name+(g.trip?' · Rejsepause':' · Vælg bane (K)')
    $('#level').setAttribute('aria-label',$('#level').title)
    $('#points').innerHTML='<svg id="coverage" aria-hidden="true" hidden><path clip-path="url(#reach)"/><clipPath id="reach"><ellipse/></clipPath></svg><div id="range" hidden></div><div id="ghost" hidden></div>'
    this.pads=[]
    this.field=new Field(this)
    this.last='';this.heroState=''
    this.refresh()
  }
  syncPads(){
    const pads=this.g.pads
    while(this.pads.length>pads.length)this.pads.pop().remove()
    while(this.pads.length<pads.length){
      const i=this.pads.length,el=document.createElement('button')
      this.pads.push(el)
      el.className='pad';el.dataset.p=i
      el.onclick=()=>this.select(i)
      el.onpointerenter=e=>{if(e.pointerType==='mouse'){this.hover=i;this.range()}}
      el.onpointerleave=()=>{this.hover=-1;this.range()}
      el.onfocus=()=>{if(el.matches(':focus-visible')){this.hover=i;this.range()}}
      el.onblur=()=>{this.hover=-1;this.range()}
      $('#points').append(el)
    }
  }
  get inspecting(){return this.g?.state==='running'&&(this.deckOpen||this.spot>=0||this.picked>=0)}
  stats(){
    let g=this.g,s=this.app.speed
    battleStatus(this)
    const key=[g.lives,g.coins,g.wave,g.state,s,Math.ceil(g.buff),g.used,g.remaining,g.powerStatus,g.hero,g.heroPad,g.heroXP,this.placing,this.spot,g.burstUsed,g.task,...g.casts].join()
    if(g.state==='running')signals(this)
    if(this.last===key)return
    this.last=key
    const heroState=[g.hero,g.canChoose,g.heroRank,g.heroPad].join()
    if(this.heroState!==heroState){this.collection.refresh();this.heroState=heroState}
    tray(this)
    if(this.g.hero===3||g.state!=='running')this.range()
    $('#health').textContent=g.lives
    $('#balance').textContent=g.coins
    const stopped=this.inspecting||g.waiting
    $('#waves').classList.toggle('waiting',!!stopped)
    $('#waves span:last-child').innerHTML=stopped?`${svg('pause')} Pause`:`<span class="wave-label">Bølge </span>${g.wave}<em>/${g.endless?'∞':g.waveCount}</em>`
    const canResume=this.inspecting&&!g.waiting
    $('#speed').hidden=canResume
    $('#resume-wave').hidden=!canResume
    $('#speed').innerHTML=svg('fast')+s+'×'
    const a=$('#start'),ready=g.state==='ready'
    a.classList.toggle('rally',!ready)
    a.disabled=!ready&&g.used
    const needsHero=ready&&g.heroPad<0
    const guide=$('#wave-guide')
    const tip=!this.deckOpen&&!this.placing&&this.picked<0&&this.spot<0&&waveGuide(g)
    $('#difficulty').hidden=!ready||g.practice||!!g.trip||g.wave!==1||this.placing||this.spot>=0||this.deckOpen||this.picked>=0
    guide.hidden=!tip
    if(tip){
      const [title,message,visitor,wave]=tip
      const label=`<b>${title}${visitor?'<em>Slå op ›</em>':''}</b>${message}`
      guide.innerHTML=visitor?`<button>${label}</button>`:label
      if(visitor)guide.firstElementChild.onclick=()=>openLexicon(this,'foes',visitor,wave)
    }
    a.classList.toggle('first-step',!!tip&&g.wave===1)
    a.innerHTML=this.placing?svg('close')+'Annullér':needsHero?svg('flag')+(this.pending||g.pads[this.spot]&&!g.pads[this.spot].tower?'Placér her':'Placér helt'):ready?svg('play')+'Start bølge':g.buff>0?`${g.power.name} · ${Math.ceil(g.buff)} s`:g.used?g.powerStatus||`${g.remaining} tilbage`:svg('flag')+g.power.name
    a.title=this.placing?'Afbryd placering (Esc)':needsHero?'Placér '+helte[g.hero].navn+' på en fri flade (mellemrum)':ready?'Start næste bølge (mellemrum)':g.power.describe(g.heroRank-1)+' (mellemrum)'
    this.cards.forEach((b,i)=>{
      const price=g.price(i),info=towerFor(g,i)
      const built=i===5&&g.long&&g.pads.some(q=>q.tower?.type===5)
      const blocked=missionBuildBlock(g,i)
      const role=blocked?'Begrænset':built?'Allerede bygget':info.role
      b.setAttribute('aria-disabled',!!blocked||built||g.coins<price)
      if(+b.dataset.price!==price||b.dataset.role!==role){
        b.dataset.price=price
        b.dataset.role=role
        b.querySelector('.role').textContent=role
        b.setAttribute('aria-label',info.name+', '+price+' guld. '+(built?'Allerede bygget. ':'')+info.desc)
        b.querySelector('.cost').outerHTML=cost(price)
      }
    })
    this.prices()
    coach(this)
    this.app.soundScene()
  }
  prices(){
    for(const b of document.querySelectorAll('#tools [data-cost]'))b.setAttribute('aria-disabled',this.g.coins<Number(b.dataset.cost))
  }
  tip(){explainCard(this)}
  toggleMenu(point=null){
    this.app.audio.emit('menu')
    this.cancel(!this.deckOpen,false,point)
  }
  beginPlacement(){
    if(this.g.state!=='ready')return
    this.cancel()
    this.placing=true;this.refresh()
  }
  commit(site,type){
    const g=this.g,p=g.site(site.x,site.z,type)
    const i=g.locate(p,type)
    if(i===-1){
      if(this.pending){
        this.pending=null
        if(type>=0)this.choose(type)
        else this.beginPlacement()
      }
      this.toast(p.reason||'Vælg en anden placering.')
      return
    }
    if(type===-1)this.deploy(i)
    else this.build(i,type)
  }
  deploy(i){
    const g=this.g
    if(g.practice&&i!==holger){this.toast('Tryk på den gyldne ring ved svinget.');return}
    if(!g.placeHero(i)){this.toast('Vælg en anden placering.');return}
    this.cancel()
    if(!g.practice&&g.wave>1)this.toast(helte[g.hero].navn+' er klar! Tryk på portrættet for at træne eller flytte.',3300)
  }
  build(i,type){
    const g=this.g
    if(g.practice&&i!==g.purchase?.pad){this.toast('Tryk på den gyldne ring.');return}
    if(g.build(i,type))this.cancel()
    else this.toast(g.buildBlock||(g.coins<g.price(type)?'Du har for lidt guld.':'Vælg en anden placering.'))
  }
  cancel(menu=false,keepToast=false,pending=null){
    this.pending=pending
    this.placing=false
    this.hover=this.spot=this.picked=-1
    showMenu(this,menu)
    if(!keepToast)this.clearToast()
    this.refresh()
  }
  choose(i){
    if(this.g.trip&&!this.g.trip.types.includes(i)){this.toast('Det forsvar er ikke med på rejsen.');return}
    const p=this.g.pads[this.spot]
    const block=missionBuildBlock(this.g,i)
    if(block){this.toast(block,3500);return}
    if(this.g.practice&&this.g.purchase?.type!==i){explainPracticeCard(this,i);return}
    if(i===5&&this.g.long&&this.g.pads.some(p=>p.tower?.type===5)){
      this.toast('Du kan kun have én mønt i et langt spil.');return
    }
    if(this.picked===i){this.cancel();return}
    if(this.g.coins<this.g.price(i)){this.toast('Du mangler '+(this.g.price(i)-this.g.coins)+' guld.');return}
    if(this.pending)return this.commit(this.pending,i)
    if(p&&!p.tower&&!p.hero){this.build(p.i,i);return}
    this.placing=false
    this.app.audio.emit('select',i)
    this.picked=i;this.spot=-1;this.clearToast()
    showMenu(this,false)
    this.refresh()
  }
  select(i){
    const p=this.g.pads[i]
    this.pending=null
    if(p.y>0&&!p.hero&&!p.tower&&this.field.active){
      const reason=crowding(this.g.pads,p.x,p.z,this.field.type,this.placing)
      if(reason){this.toast(reason);return}
    }
    if(this.placing){this.deploy(i);return}
    if(!p.tower&&!p.hero&&this.picked>=0){this.build(i,this.picked);return}
    if(this.g.practice&&!p.tower&&!p.hero){
      if(this.g.task==='hero'){this.beginPlacement();return}
      if(this.g.purchase?.pad!==i){this.toast('Følg den gyldne markering i øvebanen.');return}
    }
    this.app.audio.emit('menu')
    this.clearToast();this.spot=this.spot===i?-1:i;this.picked=-1
    showMenu(this,this.spot>=0&&!p.tower&&!p.hero)
    this.refresh()
  }
  refresh(){
    const g=this.g,name=helte[g.hero].navn
    const hint=$('#placement')
    hint.hidden=!this.placing&&this.picked<0
    if(this.placing)hint.innerHTML=portrait(g.hero)+`<span><small>${g.heroPad<0?'Placér':'Flyt'} ${name} · Gratis</small>Vælg grønt felt eller tag</span>`
    if(this.picked>=0){
      const t=towerFor(g,this.picked)
      hint.innerHTML=towerArt(this.picked)+`<span><small>${t.name} · ${g.price(this.picked)} guld</small>Vælg grønt felt eller tag</span>
        <button id="cancel-build" aria-label="Annullér byggeri">${svg('close')}</button>`
      $('#cancel-build').onclick=()=>this.cancel()
    }
    this.syncPads()
    $('#points').classList.toggle('placing',this.field.active)
    this.pads.forEach((b,i)=>{
      const p=this.g.pads[i],t=p.tower,loc=p.y?'Tagplads med 25 % ekstra rækkevidde':'Forsvar'
      const guide=g.practice&&(this.placing?i===holger:this.picked>=0&&i===g.purchase?.pad)
      const roof=this.field.active&&p.y>0
      b.hidden=!p.hero&&!t&&!roof&&!guide
      b.dataset.x=p.x;b.dataset.y=p.y;b.dataset.z=p.z
      b.classList.toggle('roof',roof&&!t&&!p.hero)
      b.classList.toggle('crowded',!!(roof&&!t&&!p.hero&&crowding(g.pads,p.x,p.z,this.field.type,this.placing)))
      const who=p.hero?name+' · Niveau '+g.heroRank:t?t.stats.name+' · Niveau '+t.rank:''
      b.setAttribute('aria-label',loc+' '+(i+1)+' · '+(who||(this.placing?'Placér '+name:'ledig')))
      b.classList.toggle('built',!!t);b.classList.toggle('marked',this.spot===i)
      b.classList.toggle('hero-spot',!!p.hero)
      b.classList.toggle('eligible',!!((guide||roof)&&!p.hero&&!t))
      b.innerHTML=p.hero?portrait(g.hero)+`<i>${g.heroRank}</i>`:''
      b.title=[who,p.hero?'Træn og se evner':'',p.y?'Tagplads · +25 % rækkevidde':''].filter(Boolean).join(' · ')
    })
    tools(this,g.pads[this.spot])
    this.last=''
    this.tip();this.layout();this.stats()
    if(this.inspecting)this.app.redrawIfStopped()
  }
  layout(){
    battleStatus(this)
    const view=this.app.view,s=view.unit
    this.pads.forEach((b,i)=>{
      const p=this.g.pads[i],built=!!p.tower,v=view.project(p.x,p.y+(p.hero?2:built?1.31:p.y?.21:0),p.z)
      const size=Math.max(32,Math.min(58,2.18*s))
      if(p.hero)v.y-=Math.max(0,16-s)
      b.style.cssText=`left:${v.x}px;top:${v.y}px;width:${p.hero?size:Math.max(31,2.4*s)}px;height:${p.hero?size:Math.max(29,s*(built?3:1.78))}px`
    })
    const m=$('#tools'),p=this.g.pads[this.spot]
    if(!m.hidden&&p){
      const v=view.project(p.x,p.y+1,p.z)
      let x=v.x>innerWidth/2?v.x-m.offsetWidth-s*1.6:v.x+s*1.6
      let y=v.y-m.offsetHeight/2
      if(innerWidth<540){x=(innerWidth-m.offsetWidth)/2;y=v.y<innerHeight*.46?v.y+44:v.y-m.offsetHeight-44}
      m.style.left=Math.max(9,Math.min(x,innerWidth-9-m.offsetWidth))+'px'
      const room=$('#actions').getBoundingClientRect().top-18
      const bottom=innerWidth>=540&&room>m.offsetHeight+80?room:innerHeight-15
      m.style.top=Math.max(14,Math.min(y,bottom-m.offsetHeight))+'px'
    }
    this.field.layout()
    this.range()
  }
  range(){
    const i=this.hover!==-1?this.hover:this.spot
    const ground=this.field.preview()
    const p=this.g.pads[i]||ground,o=$('#range'),v=this.app.view
    const type=this.picked>=0?this.picked:this.cardHover
    const hero=p&&(p.hero||this.placing&&!p.tower)
    const t=hero?{range:this.g.heroRangeAt(p.i)}:p&&(p.tower?.stats||(type>=0?this.g.specs(type,1,p.y>0):null))
    o.classList.toggle('hero-range',!!hero)
    const bell=!hero&&(p?.tower?p.tower.type===4:type===4)
    this.pads.forEach((b,j)=>{
      const q=this.g.pads[j]
      b.classList.toggle('linked',!!(bell&&t&&p!==q&&q.tower&&Math.hypot(p.x-q.x,p.z-q.z)<=t.range&&isAttack(q.tower.type)))
    })
    const road=$('#coverage')
    const trace=!this.g.practice&&t?.range&&!bell&&(hero||this.field.active||p?.tower)
    road.toggleAttribute('hidden',!trace)
    const approach=this.g.index===3&&this.g.state==='ready'&&this.g.wave===1&&!trace&&!this.field.active&&!this.deckOpen&&this.spot<0
    if(approach)road.removeAttribute('hidden')
    road.firstElementChild.id=approach?'approach':''
    if(approach)road.firstElementChild.removeAttribute('clip-path')
    else road.firstElementChild.setAttribute('clip-path','url(#reach)')
    if(approach||trace){
      const path=this.g.route.line.map(([x,z],i)=>{
        const q=v.project(x,.07,z)
        return (i?'L':'M')+q.x+','+q.y
      }).join('')
      road.firstElementChild.setAttribute('d',path)
      if(!approach){
        const c=v.project(p.x,.07,p.z),r=(p.tower?this.g.range(p.tower):t.range)*v.unit
        const clip=road.querySelector('ellipse')
        clip.setAttribute('cx',c.x)
        clip.setAttribute('cy',c.y)
        clip.setAttribute('rx',r)
        clip.setAttribute('ry',r*Math.sin(v.pitch))
      }
    }
    o.hidden=!t?.range
    if(t){
      const c=v.project(p.x,.17,p.z),size=(p.tower?this.g.range(p.tower):t.range)*v.unit*2
      o.style.cssText=`left:${c.x}px;top:${c.y}px;width:${size}px;height:${size*Math.sin(v.pitch)}px`
    }
  }
  toast(msg,ms=2200){
    this.clearToast()
    $('#message').textContent=msg
    this.timeout=setTimeout(()=>this.clearToast(),ms)
  }
  clearToast(){clearTimeout(this.timeout);$('#message').textContent=''}
  lexTower(type){openLexicon(this,'towers',type)}
  open(page){
    if(page==='lexicon')return openLexicon(this)
    if(this.g.trip&&['maps','quest','practice','atlas'].includes(page))page='pause'
    if(page==='quest'&&this.g.practice)page='handbook'
    if(page==='quest'&&this.g.endless)page='army'
    const from=this.page
    if(from)this.app.audio.speech.stop()
    this.syncMixer=null
    if(this.app.audio.previewing)this.app.audio.stopMusic()
    if(page==='maps'&&this.page!=='maps')this.region=district(this.g.index)
    if(page!=='book')this.collection.end()
    if(page==='heroes'&&this.page!=='heroes')this.collection.choice=this.g.hero
    this.app.paused=true
    this.cancel()
    this.page=page
    const modal=$('#modal'),g=this.g
    const item=(id,title,icon,cls="")=>`<button class="menurow ${cls}" data-page="${id}">${svg(icon)} ${title}</button>`
    const close=item('close','Fortsæt','play','buy'),choose=item('maps','Vælg bane','map'),again=item('retry','Start forfra','restart')
    const practice=g.practice?item('leave','Forlad øvebanen','flag'):item('practice','Øvebane · Lær at spille','flag')
    const q=mission(g),won=this.app.buns.has(g.index)
    const audio=this.app.audio
    if(from!==page){
      if(page==='book')audio.emit('book')
      else if(page==='atlas')audio.emit('page',1)
      else if(page!=='result')audio.emit('menu')
    }
    const exitTrip=item('home',this.app.journey?'Gem og gå tilbage til min bane':'Tilbage til min bane','map')
    const retryWave=g.state==='lost'?item('waveRetry','Prøv bølgen igen','restart','buy'):''
    const mode=modes[g.mode],modeLabel=g.endless?'Frit spil':mode.name
    const difficulty=g.trip||g.practice?'':item('difficulty','Sværhedsgrad · '+mode.name,'flag')
    const veteran=g.practice||g.customWaves||!g.long&&![0,2].includes(g.index)?'':item('veteran','Veteran · '+(g.veteran?'Slå fra':'Kald optog frem for guld'),'fast')
    const body={
      difficulty:()=>modeMenu(this.app)+quizToggle(this.app),
      missions:()=>missionMenu(this.app),
      expedition:()=>journeyForm(this),
      newJourney:()=>journeyForm(this,true),
      swap:()=>swapForm(g),
      losses:()=>lossReport(g)+close,
      quest:()=>`<small>Kong Kanels udfordring</small>${fairy(8)}
        <h2>${q.name}</h2><small>${g.map.name}</small>
        <p>${q.goal}</p>
        <strong class="criterion">${g.challenge===false?'Prøv igen i næste spil':q.met?'Dit forsvar opfylder kravet':'Kravet er endnu ikke opfyldt'}</strong>
        <p>Vind med opgaven opfyldt gennem hele bølge ${mode.waves}. Så snupper du Kong Kanels kanelbolle. Du kan vinde banen uden at løse opgaven.</p>
        ${g.trip?exitTrip:item('missions','Missioner','map')+veteran}
        <p>${won?'Du har vundet denne bolle. ':''}${this.app.buns.size} af ${maps.length} boller samlet.</p>${close}`,
      heroes:()=>this.collection.heroMenu(),
      book:()=>this.collection.story(),
      atlas:()=>this.collection.atlas(),
      app:()=>this.web.page(),
      saves:()=>savesPage(this),
      pause:()=>`<small>Pause · ${g.practice||g.trip?'':modeLabel+' · '}Bølge ${g.wave}${g.endless?'':' af '+g.waveCount}</small><h2>Svenskerne Kommer!</h2>
      <div class="pause-columns"><div>${close}
        <div class="shortcuts">${item('lexicon','Leksikon','help')}${g.practice?'':item('missions','Missioner','flag')}</div>
        ${g.practice?'':quizToggle(this.app)}
        ${g.trip?tripBrief(g)+exitTrip:practice+difficulty+choose}
        ${g.practice||g.trip||g.endless?'':item('quest','Kong Kanels udfordring','star')}${veteran}
        ${item('book','Bybogen','map')}${item('heroes','Danske helte','star')}
      </div><div>${this.web.pauseRow()}${item('handbook','De tolv forsvar','help')}${item('guide','Sådan spiller du','help')}
        ${g.practice?item('practice','Start øvebanen forfra','restart'):g.trip?'':again}${mixer(audio)}
      </div></div>`,
      handbook:()=>handbook(g),
      guide:()=>`<h2>Svenskerne Kommer!</h2>
      <p>Hold stand med mindst ét liv i 10, 40, 60 eller 80 bølger. Tryk på <b>Sværhedsgrad</b> for at skifte. Hvert spil gemmes for sig.</p>
      <p>Tryk på <b>bølgetallet</b> for at se svenskerne. I lange spil kan du også se næste bølge og hvilke tårne der kan ramme. Stop den sidste konge for at vinde. Fortsæt derefter i frit spil, så længe du kan.</p>
      <p>Åbn øvebanen fra Danmarkskortet for at prøve tre korte bølger med Holger Danske.</p>
      <p>Tryk på <b>Byg forsvar</b> eller brug T. Vælg et kort, og tryk på en grøn flade. Du kan også vælge et sted på jorden først. På en telefon kan du trække enheden og se rækkevidden, inden du slipper. Store tårne kræver mere plads. På en gylden tagplads får du 25 % ekstra rækkevidde. Klik på en figur for at sælge eller opgradere den.</p>
      <p>Bølgen holder pause, mens du vælger et forsvar eller undersøger et tårn eller din helt. Byg, luk panelet eller tryk på den grønne pil for at fortsætte med samme fart.</p>
      <p>Vælg din helt på portrættet. Tryk på Placér helt, og vælg en fri flade tæt på vejen. Pulsen rammer automatisk op til tre i cirklen. Brug den blå knap én gang pr. bølge.</p>
      <p>Tryk på helten mellem bølgerne for at flytte eller træne. Du får 1 erfaring pr. bølge. Ved 3 får du en fast bonus og ved 7 en ekstra områdeevne. Du kan betale med guld for at nå næste niveau tidligere.</p>
      <p>På niveau 3 vælger du en fast bonus eller en aktiv evne til tårnet. Når knappen til evnen lyser og viser Klar, er der et mål. Tryk for at bruge den. Tårne af samme type deler én aktivering pr. bølge.</p>
      <p>Rådhusklokken styrker tårnene omkring sig. Den Kgl. Mønt giver guld efter hver hel bølge. Du kan vælge målprioritet for Livgarden, Tivolikanonen, Ørsteds lyn, Solvognen, Jellingstenen, fyret og bageren.</p>
      <p>I <b>Pause → Leksikon</b> kan du dreje de svenske figurer og finde et forsvar mod hver af dem. Under <b>Missioner</b> kan du prøve tre korte udfordringer og tre rejser.</p>
      <p>Åbn Bybogen for at opdage tre detaljer pr. bane og samle stempler. Slå <b>Bygningsquiz</b> til i pausen, hvis du også vil have spørgsmål midt i kampen. Spillet venter på dig. Et rigtigt svar giver ekstra guld.</p>
      <p>Hør kampråb på heltekortene, eller tryk på et svensk citat i bølgeoversigten. Justér <b>Stemmer</b> i pausen. Spillets replikker er indtalt med ElevenLabs Eleven v4.</p>
      <p>Træk for at flytte byen, og zoom med hjul eller to fingre. Drej med to fingre eller træk med højre museknap. Brug 1–9, I, J og L til at vælge forsvar direkte, K til Danmarkskort, O til opgave, H til helte, X til leksikonet, B til Bybogen, mellemrum til bølge eller helteevne, E til områdeevne, R til første tårnevne, F til tempo og Esc til pause.</p>${close}`,
      maps:()=>campaign(this),
      army:()=>army(g),
      retry:()=>`<small>${g.map.name}</small><h2>Start forfra?</h2><p>Du mister dine fremskridt på denne bane. Optjente stjerner beholder du.</p>${item('reset','Ja, start forfra','restart','buy')}${item('close','Fortsæt spillet','play')}`,
      result:()=>g.practice?practiceResult(item,maps[this.app.returnTo.index].name,g.state==='won'):g.trip?tripResult(g,item,retryWave,exitTrip):`${art(g.state==='won'?4:8)}<h2>${g.state==='won'?'Forsvaret holdt!':'Svenskerne slap igennem'}</h2>${g.endless?'':stars(this.app.score())}<p>${g.map.name} · ${modeLabel} · Bølge ${g.wave}/${g.endless?'∞':g.waveCount}<br>${g.long?'Rekord · '+(this.app.profile.records[g.index]||0)+' bølger klaret<br>':''}${g.kills} svenskere vendte om.</p>${g.challenge?`<div class="prize">${fairy(8)}<b>Du snuppede kanelbollen!</b></div>`:''}${g.state==='won'&&g.long?item('endless','Fortsæt i frit spil · '+(g.wave+1),'play','buy'):''}${g.state==='won'&&tour.indexOf(g.index)<tour.length-1?item('next','Næste bane','play','buy'):''}${losses(g)}${retryWave}${item('reset','Spil igen','restart')}${difficulty}${choose}`
    }
    modal.className=page
    modal.innerHTML=`<div class="dialog-body ${page}">${page!=='result'&&page!=='swap'?`<button class="exit" aria-label="Luk" data-page="close">${svg('close')}</button>`:''}${body[page]()}</div>`
    modal.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{
      const dest=b.dataset.page
      if(dest==='close')this.close()
      else if(dest==='endless')this.app.continueEndless()
      else if(dest==='waveRetry')this.app.retryWave()
      else if(dest==='veteran'){g.veteran=!g.veteran;if(g.trip)this.app.save();this.close();this.toast(g.veteran&&g.long?'Veteran · Kald næste optog frem i pausen og tjen ekstra guld.':g.veteran?'Veteran · Kald andet optog frem på Christiansborg i bølge 7–9 eller Kastellet i bølge 4–8.':'Veteran slået fra',4200)}
      else if(dest==='detail'){this.collection.entries[g.index]=storyAt(g.index);this.open('book')}
      else if(dest==='home')this.app.leaveJourney()
      else if(dest==='travel')this.app.resumeJourney()
      else if(dest==='practice')this.app.practice()
      else if(dest==='leave')this.app.leavePractice()
      else if(dest==='reset'||dest==='next')this.app.load(dest==='reset'?g.index:tour[tour.indexOf(g.index)+1],dest==='reset')
      else this.open(dest)
    })
    modal.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
      if(b.dataset.mode===g.mode)this.close()
      else this.app.load(g.index,false,b.dataset.mode)
    })
    modal.querySelectorAll('[data-map]').forEach(b=>b.onclick=()=>{
      const id=Number(b.dataset.map)
      if(!g.practice&&id===g.index)this.close();else this.app.load(id)
    })
    if(page==='army'||page==='heroes'){
      for(const b of modal.querySelectorAll('.voice-demo')){
        if(audio.muted||!audio.levels.speech){
          b.disabled=true
          b.title='Slå lyden til og skru op for Stemmer i pausen.'
        }
      }
    }
    if(['missions','expedition','newJourney','swap'].includes(page))wireJourney(this,modal,i=>openLexicon(this,'heroes',i))
    if(page==='army')wireArmy(g,modal,audio,(id,wave)=>openLexicon(this,'foes',id,wave))
    if(page==='handbook')wireHandbook(modal)
    wireQuizToggle(this.app,modal)
    if(page==='pause')this.syncMixer=wireMixer(this,modal)
    if(page==='saves')wireSaves(this,modal)
    if(page==='pause'||page==='app')this.web.bind(page)
    if(!modal.open)modal.showModal()
    modal.scrollTop=0
    if(page==='maps')wireCampaign(this,modal)
    this.collection.wire(modal,page)
  }
  close(){
    if(this.g.trip?.swap)return
    this.collection.resizeTeam?.disconnect()
    this.collection.end()
    if(this.g.done){if(this.page!=='result')this.open('result');return}
    if(this.page==='book'||this.page==='atlas')this.app.audio.emit('closeBook')
    this.syncMixer=null
    this.app.audio.speech.stop()
    $('#modal').close();this.app.paused=false;this.app.soundScene();this.page=null;this.app.last=performance.now()
  }
}
