import {mission} from './quests.js'
import {svg,art} from './icons.js'
import {district,tour,numberFor} from './tour.js'
import {campaign,wireCampaign,stars} from './campaign.js'
import {Collection,icon,fairy,portrait} from './collection.js'
import {cost,pretty,tools,tray,signals} from './abilities.js'
import {helte} from './helte.js'
import {mixer,wireMixer} from './mixer.js'
import {lines} from './replikker.js'
import {towers,troops,specs,maps,total,isAttack} from './game.js'

export const $=s=>document.querySelector(s)
const btn=(id,title,icon=id)=>`<button type="button" class="plate square" id="${id}" aria-label="${title}" title="${title}">${svg(icon)}</button>`

export class HUD{
  constructor(app){
    this.app=app;this.picked=-1;this.spot=-1;this.hover=-1;this.cardHover=-1
    this.collection=new Collection(this)
    $('#hud').innerHTML=`
      <header class="top">
        <button id="level" aria-label="Vælg bane" title="Vælg bane" class="plate">${art(4)}<div><small></small><strong></strong></div>${svg('chevron')}</button>
        <button id="book" class="plate" aria-label="Åbn Bybogen"></button>
        <div class="plate resources">
          <span title="Liv">${art(5)}<b id="health"></b></span><i></i>
          <span title="Guld">${art(6)}<b id="balance"></b></span><i></i>
          <button id="waves" title="Se den svenske hær">${art(7)}<span></span></button>
        </div>
        ${btn('sound','Slå lyd fra')}${btn('pause','Pause og menu (Esc)')}
      </header>
      <aside id="camera"><button id="bun" class="plate square" title="Kong Kanels udfordring (O)" aria-label="Kong Kanels udfordring">${fairy(8)}</button>${btn('plus','Zoom ind (+)')}${btn('minus','Zoom ud (−)')}${btn('center','Nulstil kamera (0)')}</aside>
      <div id="deck" aria-label="Vælg forsvar">${towers.map((t,i)=>`
        <button class="card" data-id="${i}" style="--glow:${t.color}a3" aria-label="${t.name}, ${t.cost} guld" aria-keyshortcuts="${i+1}">
          <span class="portrait">${i<4?art(i):i<6?icon(i):fairy(i-6)}</span><kbd>${i+1}</kbd>
          <strong>${t.name}</strong>${cost(t.cost)}
        </button>`).join('')}
        <div id="tip" class="bubble" hidden></div>
      </div>
      <div id="placement" class="plate" role="status" hidden></div>
      <div id="skills" aria-label="Aktive evner" hidden></div>
      <div id="actions"><button id="hero" class="plate" aria-label="Helte"></button><button id="speed" class="plate" title="Skift tempo (F)"></button><button id="start" class="action"></button></div>
      <div id="tools" class="plate" hidden></div>`
    this.cards=[...document.querySelectorAll('.card')]
    this.cards.forEach((card,i)=>{
      card.onclick=()=>this.choose(i)
      card.onpointerenter=e=>{if(e.pointerType==='mouse'){this.cardHover=i;this.tip()}}
      card.onpointerleave=()=>{this.cardHover=-1;this.tip()}
      card.onfocus=()=>{if(card.matches(':focus-visible')){this.cardHover=i;this.tip()}}
      card.onblur=()=>{this.cardHover=-1;this.tip()}
    })
    $('#hero').onclick=()=>this.g.heroPad<0?this.open('heroes'):this.select(this.g.heroPad)
    $('#bun').onclick=()=>this.open('quest')
    $('#book').onclick=()=>this.open('book')
    $('#level').onclick=()=>this.open('maps')
    $('#pause').onclick=()=>this.open('pause')
    $('#sound').onclick=()=>{app.audio.toggle();this.sound()}
    $('#waves').onclick=()=>this.open('army')
    $('#speed').onclick=()=>{app.speed=app.speed===3?1:app.speed+1;this.stats()}
    $('#start').onclick=()=>this.action()
    $('#plus').onclick=()=>app.zoom(1.22)
    $('#minus').onclick=()=>app.zoom(1/1.22)
    $('#center').onclick=()=>{app.view.reset();this.layout()}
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
      const pad=g.pads[this.spot]
      if(pad&&!pad.tower)this.deploy(pad.i)
      else this.beginPlacement()
      return
    }
    this.cancel()
    if(g.state==='ready'){
      g.start()
      if(!g.pads.some(p=>p.tower))this.toast('Vælg et forsvar og tryk på et plus på banen.',3600)
    }else if(g.state==='running'&&!g.rally()&&!g.used)this.toast(g.rallyBlock||'Vent på de næste svenskere.')
    this.stats()
  }
  init(){
    const g=this.app.game
    this.g=g;this.clearToast();this.placing=false;this.trayKey=''
    this.spot=this.picked=this.hover=this.cardHover=-1
    $('#bun').classList.toggle('complete',this.app.buns.has(g.index))
    $('#level small').textContent='Bane '+numberFor(g.index)+' / '+maps.length
    $('#level strong').textContent=g.map.name
    $('#level').title=g.map.name+' · Vælg bane (K)'
    $('#level').setAttribute('aria-label',g.map.name+' · Vælg bane')
    $('#points').innerHTML=`<div id="range" hidden></div>`+g.pads.map(p=>`<button class="pad" data-p="${p.i}"></button>`).join('')
    this.pads=[...document.querySelectorAll('.pad')]
    this.pads.forEach((el,i)=>{
      el.onclick=()=>this.select(i)
      el.onpointerenter=e=>{if(e.pointerType==='mouse'){this.hover=i;this.range()}}
      el.onpointerleave=()=>{this.hover=-1;this.range()}
      el.onfocus=()=>{if(el.matches(':focus-visible')){this.hover=i;this.range()}}
      el.onblur=()=>{this.hover=-1;this.range()}
    })
    this.last='';this.heroState=''
    this.stats();this.refresh()
  }
  stats(){
    let g=this.g,s=this.app.speed
    const key=[g.lives,g.coins,g.wave,g.state,s,Math.ceil(g.buff),g.used,g.remaining,g.powerStatus,g.hero,g.heroPad,g.heroXP,this.placing,this.spot,g.burstUsed,...g.casts].join()
    if(g.state==='running')signals(this)
    if(this.last===key)return
    this.last=key
    const heroState=[g.hero,g.canChoose,g.heroRank,g.heroPad].join()
    if(this.heroState!==heroState){this.collection.refresh();this.heroState=heroState}
    tray(this)
    if(this.g.hero===3)this.range()
    $('#health').textContent=g.lives
    $('#balance').textContent=g.coins
    $('#waves span:last-child').innerHTML=`Bølge ${g.wave}<em>/${total}</em>`
    $('#speed').innerHTML=svg('fast')+s+'×'
    const a=$('#start'),ready=g.state==='ready'
    a.classList.toggle('rally',!ready)
    a.disabled=!ready&&g.used
    const needsHero=ready&&g.heroPad<0
    a.innerHTML=this.placing?svg('close')+'Annullér':needsHero?svg('flag')+(g.pads[this.spot]&&!g.pads[this.spot].tower?'Placér her':'Placér helt'):ready?svg('play')+'Start bølge':g.buff>0?`${g.power.name} · ${Math.ceil(g.buff)} s`:g.used?g.powerStatus||`${g.remaining} tilbage`:svg('flag')+g.power.name
    a.title=this.placing?'Afbryd placering (Esc)':needsHero?'Placér '+helte[g.hero].navn+' på et plus (mellemrum)':ready?'Start næste bølge (mellemrum)':g.power.describe(g.heroRank-1)+' (mellemrum)'
    this.cards.forEach((b,i)=>{
      const price=g.price(i)
      b.setAttribute('aria-disabled',g.coins<price)
      if(+b.dataset.price!==price){
        b.dataset.price=price
        b.setAttribute('aria-label',towers[i].name+', '+price+' guld')
        b.querySelector('.cost').outerHTML=cost(price)
      }
    })
    this.prices()
  }
  prices(){
    for(const b of document.querySelectorAll('#tools [data-cost]'))b.setAttribute('aria-disabled',this.g.coins<Number(b.dataset.cost))
  }
  tip(){
    let i=this.cardHover<0?this.picked:this.cardHover
    const tip=$('#tip'),p=this.g.pads[this.spot]
    const open=!!p&&!p.tower&&!p.hero
    tip.hidden=i<0&&!open
    if(tip.hidden)return
    let x=i>=0?this.cards[i].offsetLeft:0

    const where=p?.y?'Tagplads · +25 % rækkevidde':'Vælg et forsvar'
    tip.innerHTML=i<0?`<strong>${where}</strong>Tryk på et kort for at bygge her.${this.g.heroPad<0?'<small>Du kan også trykke på Placér her.</small>':''}`:
      `<strong>${towers[i].name}</strong>${towers[i].desc}<small>${open?'Byg her for '+this.g.price(i)+' guld':this.picked===i?'Tryk på et plus på banen':!isAttack(i)?(i===4?'Radius 8 · Støtte':'Ingen angreb · Indtægt'):'Rækkevidde '+pretty(towers[i].range)+' · Skade '+towers[i].hit}</small>`
    tip.style.left=Math.min(x,innerWidth-tip.offsetWidth-38)+'px'
  }
  beginPlacement(){
    if(this.g.state!=='ready')return
    this.cancel()
    if(!this.g.pads.some(p=>!p.hero&&!p.tower)){this.toast('Alle pladser er optaget. Sælg et forsvar for at få plads.');return}
    this.placing=true;this.refresh()
  }
  deploy(i){
    const g=this.g
    if(!g.placeHero(i)){this.toast('Vælg et ledigt plus.');return}
    this.cancel()
    this.toast(helte[g.hero].navn+' er klar! Tryk på portrættet for at træne eller flytte.',3300)
  }
  build(i,type){
    const g=this.g
    if(g.heroPad<0&&g.pads.filter(p=>!p.tower).length===1){
      this.beginPlacement();this.toast('Den sidste plads er reserveret til din helt.');return
    }
    if(g.build(i,type))this.cancel()
    else this.toast('Du har for lidt guld.')
  }
  cancel(){
    this.placing=false
    this.cardHover=this.hover=this.spot=this.picked=-1
    this.clearToast();this.refresh()
  }
  choose(i){
    const p=this.g.pads[this.spot]
    if(this.picked===i){this.cancel();return}
    if(this.g.coins<this.g.price(i)){this.toast('Du mangler '+(this.g.price(i)-this.g.coins)+' guld.');return}
    if(p&&!p.tower&&!p.hero){this.build(p.i,i);return}
    this.placing=false
    this.app.audio.emit('select',i)
    this.picked=i;this.spot=-1;this.clearToast()
    this.refresh()
  }
  select(i){
    const p=this.g.pads[i]
    if(this.placing){this.deploy(i);return}
    if(!p.tower&&!p.hero&&this.picked>=0){this.build(i,this.picked);return}
    this.app.audio.emit('menu')
    this.clearToast();this.spot=this.spot===i?-1:i;this.picked=-1
    this.refresh()
  }
  refresh(){
    const g=this.g,name=helte[g.hero].navn
    const hint=$('#placement')
    hint.hidden=!this.placing
    if(this.placing)hint.innerHTML=portrait(g.hero)+`<span><small>${g.heroPad<0?'Placér':'Flyt'} ${name} · Gratis</small>Tryk på et lysende plus</span>`
    this.cards.forEach((b,i)=>{b.classList.toggle('selected',this.picked===i);b.setAttribute('aria-pressed',this.picked===i)})
    this.pads.forEach((b,i)=>{
      const p=this.g.pads[i],t=p.tower,loc=p.y?'Tagplads med 25 % ekstra rækkevidde':'Byggeplads'
      const who=p.hero?name+' · Niveau '+g.heroRank:t?t.stats.name+' · Niveau '+t.rank:''
      b.setAttribute('aria-label',loc+' '+(i+1)+' · '+(who||(this.placing?'Placér '+name:'ledig')))
      b.classList.toggle('built',!!t);b.classList.toggle('marked',this.spot===i)
      b.classList.toggle('hero-spot',!!p.hero)
      b.classList.toggle('eligible',this.placing&&!p.hero&&!t)
      b.innerHTML=p.hero?portrait(g.hero)+`<i>${g.heroRank}</i>`:''
      b.title=[who,p.hero?'Træn og se evner':'',p.y?'Tagplads · +25 % rækkevidde':''].filter(Boolean).join(' · ')
    })
    tools(this,g.pads[this.spot])
    this.last=''
    this.tip();this.layout();this.stats()
  }
  layout(){
    const view=this.app.view,s=view.unit
    this.pads.forEach((b,i)=>{
      const p=this.g.pads[i],built=!!p.tower,v=view.project(p.x,p.y+(p.hero?2:built?1.31:.44),p.z)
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
      const room=$('#deck').getBoundingClientRect().top-18
      const bottom=innerWidth>=540&&room>m.offsetHeight+80?room:innerHeight-15
      m.style.top=Math.max(14,Math.min(y,bottom-m.offsetHeight))+'px'
    }
    this.range()
  }
  range(){
    const i=this.hover!==-1?this.hover:this.spot
    const p=this.g.pads[i],o=$('#range'),v=this.app.view
    const type=this.picked>=0?this.picked:this.cardHover
    const hero=p&&(p.hero||this.placing&&!p.tower)
    const t=hero?{range:this.g.heroRangeAt(p.i)}:p&&(p.tower?.stats||(type>=0?specs(type,1,p.y>0):null))
    o.classList.toggle('hero-range',!!hero)
    const bell=!hero&&(p?.tower?p.tower.type===4:type===4)
    this.pads.forEach((b,j)=>{
      const q=this.g.pads[j]
      b.classList.toggle('linked',!!(bell&&t&&p!==q&&!q.hero&&Math.hypot(p.x-q.x,p.z-q.z)<=t.range&&(!q.tower||isAttack(q.tower.type))))
    })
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
  open(page){
    const from=this.page
    this.syncMixer=null
    if(this.app.audio.previewing)this.app.audio.stopMusic()
    if(page==='maps'&&this.page!=='maps')this.region=district(this.g.index)
    if(page!=='book')this.collection.end()
    if(page==='heroes'&&this.page!=='heroes')this.collection.choice=this.g.hero
    this.cancel()
    this.app.paused=true;this.app.soundScene();this.page=page
    const modal=$('#modal'),g=this.g
    const item=(id,title,icon,cls="")=>`<button class="menurow ${cls}" data-page="${id}">${svg(icon)} ${title}</button>`
    const close=item('close','Fortsæt','play','buy'),choose=item('maps','Vælg bane','map'),again=item('retry','Start forfra','restart')
    const q=mission(g),won=this.app.buns.has(g.index)
    const audio=this.app.audio
    if(from!==page){
      if(page==='book')audio.emit('book')
      else if(page==='atlas')audio.emit('page',1)
      else if(page!=='result')audio.emit('menu')
    }
    const body={
      quest:()=>`<small>Kong Kanels udfordring</small>${fairy(8)}
        <h2>${q.name}</h2><small>${g.map.name}</small>
        <p>${q.goal}</p>
        <strong class="criterion">${g.challenge===false?'Prøv igen i næste spil':q.met?'Dit forsvar opfylder kravet':'Kravet er endnu ikke opfyldt'}</strong>
        <p>Vind med opgaven opfyldt gennem hele bølge 10. Så snupper du Kong Kanels kanelbolle. Du kan vinde banen uden at løse opgaven.</p>
        <p>${won?'Du har vundet denne bolle. ':''}${this.app.buns.size} af ${maps.length} boller samlet.</p>${close}`,
      heroes:()=>this.collection.heroMenu(),
      book:()=>this.collection.story(),
      atlas:()=>this.collection.atlas(),
      pause:()=>`<small>Pause · Bølge ${g.wave} af ${total}</small><h2>Svenskerne Kommer!</h2>${close}${choose}${item('book','Bybogen','map')}${item('heroes','Danske helte','star')}${item('quest','Kong Kanels udfordring','star')}${item('guide','Sådan spiller du','help')}${again}
      ${mixer(audio)}`,
      guide:()=>`<h2>Svenskerne Kommer!</h2>
      <p>Hold svenskerne væk i ti bølger. Du vinder, hvis du har mindst ét liv tilbage.</p>
      <p>Vælg et kort, og klik på et plus. På en bygning rækker forsvaret 25 % længere. Klik på en figur for at sælge eller opgradere den.</p>
      <p>Vælg din helt på portrættet. Tryk på Placér helt, og vælg et plus ved vejen. Pulsen rammer automatisk op til tre i cirklen. Brug den blå knap én gang pr. bølge.</p>
      <p>Tryk på helten mellem bølgerne for at flytte eller træne. Du får 1 erfaring pr. bølge. Ved 3 får du en fast bonus og ved 7 en ekstra områdeevne. Du kan betale med guld for at nå næste niveau tidligere.</p>
      <p>På niveau 3 vælger du en fast bonus eller en aktiv evne til tårnet. Når evnen over kortene lyser og viser Klar, er der et mål. Tryk for at bruge den. Tårne af samme type deler én aktivering pr. bølge.</p>
      <p>Klokketårne styrker forsvaret omkring dem. Møntgården giver guld efter hver hel bølge. Vælg målprioritet på en garder, kanon, et lynspir, et solspejl eller en runesten.</p>
      <p>Åbn Bybogen for at opdage tre detaljer pr. bane. Saml stempler ved at svare på spørgsmål. Spillet venter på dig.</p>
      <p>Træk for at flytte byen, og zoom med hjul eller to fingre. Træk med højre museknap for at dreje kameraet. Brug 1–9 til kort, K til Danmarkskort, O til opgave, H til helte, B til Bybogen, mellemrum til bølge eller helteevne, E til områdeevne, R til første tårnevne, F til tempo og Esc til pause.</p>${close}`,
      maps:()=>campaign(this),
      army:()=>`<small>Den svenske hær · ${g.formation}</small><h2>Bølge ${g.wave} af ${total}</h2>${Object.entries(troops).map(([id,t],i)=>{
        const count=g.preview.split(id).length-1
        return `<div class="enemy ${count?'':'dim'}">${fairy(3+i)}<div><b>${t.name} · ${t.cost} liv</b><em lang="sv">“${lines[id][(g.wave-1+g.index)%lines[id].length]}”</em></div><strong>×${count}</strong></div>`
      }).join('')}${close}`,
      retry:()=>`<small>${g.map.name}</small><h2>Start forfra?</h2><p>Du mister dine fremskridt på denne bane. Optjente stjerner beholder du.</p>${item('reset','Ja, start forfra','restart','buy')}${item('close','Fortsæt spillet','play')}`,
      result:()=>`${art(g.state==='won'?4:8)}<h2>${g.state==='won'?'Forsvaret holdt!':'Svenskerne slap igennem'}</h2>${stars(this.app.score())}<p>${g.map.name} · Bølge ${g.wave}/10<br>${g.kills} svenskere vendte om.</p>${g.challenge?`<div class="prize">${fairy(8)}<b>Du snuppede kanelbollen!</b></div>`:''}${g.state==='won'&&tour.indexOf(g.index)<tour.length-1?item('next','Næste bane','play','buy'):''}${item('reset','Spil igen','restart',g.state==='lost'?'buy':'')}${choose}`
    }
    modal.className=page
    modal.innerHTML=`<div class="dialog-body ${page}">${page!=='result'?`<button class="exit" aria-label="Luk" data-page="close">${svg('close')}</button>`:''}${body[page]()}</div>`
    modal.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{
      const dest=b.dataset.page
      if(dest==='close')this.close()
      else if(dest==='reset'||dest==='next')this.app.load(dest==='reset'?g.index:tour[tour.indexOf(g.index)+1],dest==='reset')
      else this.open(dest)
    })
    modal.querySelectorAll('[data-map]').forEach(b=>b.onclick=()=>{
      const id=Number(b.dataset.map)
      if(id===g.index)this.close();else this.app.load(id)
    })
    if(page==='pause')this.syncMixer=wireMixer(this,modal)
    if(!modal.open)modal.showModal()
    modal.scrollTop=0
    if(page==='maps')wireCampaign(this,modal)
    this.collection.wire(modal,page)
  }
  close(){
    this.collection.end()
    if(this.g.done){if(this.page!=='result')this.open('result');return}
    if(this.page==='book'||this.page==='atlas')this.app.audio.emit('closeBook')
    this.syncMixer=null
    $('#modal').close();this.app.paused=false;this.app.soundScene();this.page=null;this.app.last=performance.now()
  }
}
