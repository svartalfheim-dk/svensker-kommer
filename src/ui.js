import {mission} from './quests.js'
import {svg,art} from './icons.js'
import {district,tour,numberFor} from './tour.js'
import {campaign,wireCampaign,stars} from './campaign.js'
import {Collection,icon,fairy} from './collection.js'
import {towers,targets,troops,specs,maps,total,isAttack,canAim} from './game.js'

export const $=s=>document.querySelector(s)
const cost=n=>`<span class="cost">${art(6)}${n}</span>`
const btn=(id,title,icon=id)=>`<button type="button" class="plate square" id="${id}" aria-label="${title}" title="${title}">${svg(icon)}</button>`
const pretty=n=>n.toFixed(1).replace('.',',')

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
    $('#hero').onclick=()=>this.open('heroes')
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
    this.sound()
  }
  sound(){
    const m=this.app.audio.muted
    $('#sound').innerHTML=svg(m?'mute':'sound')
    $('#sound').title=m?'Slå lyd til':'Slå lyd fra'
    $('#sound').setAttribute('aria-label',$('#sound').title)
  }
  action(){
    this.cancel()
    const g=this.app.game
    if(g.state==='ready'){
      g.start()
      if(!g.pads.some(p=>p.tower))this.toast('Vælg et forsvar og tryk på et plus på banen.',3600)
    }else if(g.state==='running'&&!g.rally()&&!g.used)this.toast(g.rallyBlock||'Vent på de næste svenskere.')
    this.stats()
  }
  init(){
    const g=this.app.game
    this.g=g;this.clearToast()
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
    const key=[g.lives,g.coins,g.wave,g.state,s,Math.ceil(g.buff),g.used,g.remaining,g.powerStatus].join()
    if(this.last===key)return
    this.last=key
    const heroState=[g.hero,g.canChoose,g.heroRank].join()
    if(this.heroState!==heroState){this.collection.refresh();this.heroState=heroState}
    if(this.g.hero===3)this.range()
    $('#health').textContent=g.lives
    $('#balance').textContent=g.coins
    $('#waves span:last-child').innerHTML=`Bølge ${g.wave}<em>/${total}</em>`
    $('#speed').innerHTML=svg('fast')+s+'×'
    const a=$('#start'),ready=g.state==='ready'
    a.classList.toggle('rally',!ready)
    a.disabled=!ready&&g.used
    a.innerHTML=ready?svg('play')+'Start bølge':g.buff>0?`${g.power.name} · ${Math.ceil(g.buff)} s`:g.used?g.powerStatus||`${g.remaining} tilbage`:svg('flag')+g.power.name
    a.title=ready?'Start næste bølge (mellemrum)':g.power.describe(g.heroRank-1)+' (mellemrum)'
    this.cards.forEach((b,i)=>{
      const price=g.price(i)
      b.setAttribute('aria-disabled',g.coins<price)
      if(+b.dataset.price!==price){
        b.dataset.price=price
        b.setAttribute('aria-label',towers[i].name+', '+price+' guld')
        b.querySelector('.cost').outerHTML=cost(price)
      }
    })
    const up=$('#upgrade')
    if(up)up.setAttribute('aria-disabled',this.g.coins<Number(up.dataset.cost))
  }
  tip(){
    let i=this.cardHover<0?this.picked:this.cardHover
    const tip=$('#tip'),p=this.g.pads[this.spot]
    const open=!!p&&!p.tower
    tip.hidden=i<0&&!open
    if(tip.hidden)return
    let x=i>=0?this.cards[i].offsetLeft:0

    const where=p?.y?'Tagplads · +25 % rækkevidde':'Vælg et forsvar'
    tip.innerHTML=i<0?`<strong>${where}</strong>Tryk på et kort for at bygge her.`:
      `<strong>${towers[i].name}</strong>${towers[i].desc}<small>${open?'Byg her for '+this.g.price(i)+' guld':this.picked===i?'Tryk på et plus på banen':!isAttack(i)?(i===4?'Radius 8 · Støtte':'Ingen angreb · Indtægt'):'Rækkevidde '+pretty(towers[i].range)+' · Skade '+towers[i].hit}</small>`
    tip.style.left=Math.min(x,innerWidth-tip.offsetWidth-38)+'px'
  }
  cancel(){
    this.cardHover=this.hover=this.spot=this.picked=-1
    this.clearToast();this.refresh()
  }
  choose(i){
    const t=towers[i],p=this.g.pads[this.spot]
    if(this.picked===i){this.cancel();return}
    if(this.g.coins<this.g.price(i)){this.toast('Du mangler '+(this.g.price(i)-this.g.coins)+' guld.');return}
    if(p&&!p.tower){
      if(this.g.build(p.i,i))this.cancel()
      return
    }
    this.picked=i;this.spot=-1;this.clearToast()
    this.refresh()
  }
  select(i){
    const p=this.g.pads[i]
    if(!p.tower&&this.picked>=0){
      if(this.g.build(i,this.picked))this.cancel()
      else this.toast('Du har for lidt guld.')
      return
    }
    this.clearToast();this.spot=this.spot===i?-1:i;this.picked=-1
    this.refresh()
  }
  refresh(){
    this.cards.forEach((b,i)=>{b.classList.toggle('selected',this.picked===i);b.setAttribute('aria-pressed',this.picked===i)})
    this.pads.forEach((b,i)=>{
      const p=this.g.pads[i],t=p.tower,loc=p.y?'Tagplads med 25 % ekstra rækkevidde':'Byggeplads'
      b.setAttribute('aria-label',loc+' '+(i+1)+(t?' · '+t.stats.name+' niveau '+t.rank:' · ledig'))
      b.classList.toggle('built',!!t);b.classList.toggle('marked',this.spot===i)
      b.title=p.y?'Tagplads · +25 % rækkevidde':t?t.stats.name:''
    })
    const p=this.g.pads[this.spot],a=p?.tower
    const panel=$('#tools')
    panel.hidden=!a
    if(a){
      let t=a.stats
      panel.innerHTML=`<button id="unpick" aria-label="Luk">${svg('close')}</button><small>Niveau ${a.rank}${p.y?' · Tagplads':''}</small>
        <h3>${t.name}</h3>
        <p>${a.type===5?`+${t.income} guld pr. hel bølge<br>${this.g.state==='running'?'Denne bølge giver '+a.deposit+' guld.':'Salgsværdi 30 %.'}`:
          a.type===4?`+${Math.round(100*t.aura)} % tempo · Radius ${pretty(t.range)}<br>${a.neighbours} forsvar inden for rækkevidde`:
          `Skade ${t.hit} · Rækkevidde ${pretty(this.g.range(a))}${a.boost?'<br>Klokketårn giver +'+Math.round(a.boost*100)+' % tempo':''}`}</p>
        ${canAim(a.type)?`<button id="aim" title="Skift målprioritet">Mål · ${targets[a.aim]} ${svg('restart')}</button>`:''}
        ${a.rank===3?'<p>'+t.max+'</p>':`<button class="buy" id="upgrade" data-cost="${t.upgrade}" aria-disabled="${this.g.coins<t.upgrade}">Opgradér ${cost(t.upgrade)}</button>`}
        <button id="sell">Sælg ${cost(this.g.refund(p.i))}</button>`
      if(a.copy){
        panel.querySelector('#sell').remove()
        panel.querySelector('#upgrade')?.remove()
        panel.insertAdjacentHTML('beforeend','<small>Bronzekopi · Forsvinder efter bølgen</small>')
      }
      if($('#aim'))$('#aim').onclick=()=>{this.g.cycleAim(p.i);if(this.g.state==='ready')this.app.save();this.refresh()}
      $('#unpick').onclick=()=>this.cancel()
      if($('#sell'))$('#sell').onclick=()=>{this.g.sell(p.i);this.cancel()}
      if($('#upgrade'))$('#upgrade').onclick=()=>{
        if(this.g.upgrade(p.i))this.refresh()
        else this.toast('Du mangler '+(t.upgrade-this.g.coins)+' guld.')
      }
    }else panel.replaceChildren()
    this.tip();this.layout();this.stats()
  }
  layout(){
    const view=this.app.view,s=view.unit
    this.pads.forEach((b,i)=>{
      const p=this.g.pads[i],built=!!p.tower,v=view.project(p.x,p.y+(built?1.31:.44),p.z)
      b.style.cssText=`left:${v.x}px;top:${v.y}px;width:${Math.max(31,2.4*s)}px;height:${Math.max(29,s*(built?3:1.78))}px`
    })
    const m=$('#tools'),p=this.g.pads[this.spot]
    if(!m.hidden&&p){
      const v=view.project(p.x,p.y+1,p.z)
      let x=v.x>innerWidth/2?v.x-m.offsetWidth-s*1.6:v.x+s*1.6
      let y=v.y-m.offsetHeight/2
      if(innerWidth<540){x=(innerWidth-m.offsetWidth)/2;y=v.y<innerHeight*.46?v.y+44:v.y-m.offsetHeight-44}
      m.style.left=Math.max(9,Math.min(x,innerWidth-9-m.offsetWidth))+'px'
      m.style.top=Math.max(14,Math.min(y,innerHeight-m.offsetHeight-15))+'px'
    }
    this.range()
  }
  range(){
    const i=this.hover!==-1?this.hover:this.spot
    const p=this.g.pads[i],o=$('#range'),v=this.app.view
    const type=this.picked>=0?this.picked:this.cardHover
    const t=p&&(p.tower?.stats||(type>=0?specs(type,1,p.y>0):null))
    const bell=p?.tower?p.tower.type===4:type===4
    this.pads.forEach((b,j)=>{
      const q=this.g.pads[j]
      b.classList.toggle('linked',!!(bell&&t&&p!==q&&Math.hypot(p.x-q.x,p.z-q.z)<=t.range&&(!q.tower||isAttack(q.tower.type))))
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
      <div class="mix"><button id="master" aria-pressed="${!audio.muted}">${svg(audio.muted?'mute':'sound')} Lyd ${audio.muted?'fra':'til'}</button>
      <button id="music" aria-pressed="${audio.music}">♫ Musik ${audio.music?'til':'fra'}</button></div>`,
      guide:()=>`<h2>Svenskerne Kommer!</h2>
      <p>Hold svenskerne væk i ti bølger. Du vinder, hvis du har mindst ét liv tilbage.</p>
      <p>Vælg et kort, og klik på et plus. På en bygning rækker forsvaret 25 % længere. Klik på en figur for at sælge eller opgradere den.</p>
      <p>Før første bølge kan du vælge en helt. Brug den blå knap til heltens evne én gang pr. bølge. Evnen bliver stærkere i bølge 4 og 8.</p>
      <p>Klokketårne styrker forsvaret omkring dem. Møntgården giver guld efter hver hel bølge. Vælg målprioritet på en garder, kanon, et lynspir, et solspejl eller en runesten.</p>
      <p>Åbn Bybogen for at opdage tre detaljer pr. bane. Saml stempler ved at svare på spørgsmål. Spillet venter på dig.</p>
      <p>Træk for at flytte byen, og zoom med hjul eller to fingre. Træk med højre museknap for at dreje kameraet. Brug 1–9 til kort, K til Danmarkskort, O til opgave, H til helte, B til Bybogen, mellemrum til bølge eller helteevne, F til tempo og Esc til pause.</p>${close}`,
      maps:()=>campaign(this),
      army:()=>`<small>Den svenske hær · ${g.formation}</small><h2>Bølge ${g.wave} af ${total}</h2>${Object.entries(troops).map(([id,t],i)=>{
        const count=g.preview.split(id).length-1
        return `<div class="enemy ${count?'':'dim'}">${fairy(3+i)}<div><b>${t.name} · ${t.cost} liv</b><em>“${t.quip}”</em></div><strong>×${count}</strong></div>`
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
    if(page==='pause'){
      $('#master').onclick=()=>{audio.toggle();this.sound();this.open('pause')}
      $('#music').onclick=()=>{audio.toggleMusic();this.open('pause')}
    }
    if(!modal.open)modal.showModal()
    modal.scrollTop=0
    if(page==='maps')wireCampaign(this,modal)
    this.collection.wire(modal,page)
  }
  close(){
    this.collection.end()
    if(this.g.done){if(this.page!=='result')this.open('result');return}
    $('#modal').close();this.app.paused=false;this.app.soundScene();this.page=null;this.app.last=performance.now()
  }
}
