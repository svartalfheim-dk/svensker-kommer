import {bonusXP,burstXP} from './helteregler.js'
import './style.css'
import {towerKeys} from './game.js'
import {modes} from './felttog.js'
import {Gade} from './gade.js'
import './collection.css'
import './campaign.css'
import './evner.css'
import './heltevalg.css'
import './mixer.css'
import './byg.css'
import './practice.css'
import './field.css'
import './pwa.css'
import './saves.css'
import './mobile.css'
import './felttog.css'
import {createTerrain} from './terrain.js'
import {Practice} from './practice.js'
import {heroSkills,towerSkills} from './evner.js'
import {loadPieces} from './pieces.js'
import {loadVest} from './vest.js'
import {loadOest} from './oest.js'
import {missions,missionFor,setupMission} from './missioner.js'
import {quizDue} from './quiz.js'
import {showQuiz} from './quiz-ui.js'
import {readJournal,writeJournal,quizCheckpoint,writeCheckpoint,readJourney,writeJourney,journeyState,readProfiles,currentMode,modeKey,starsKey,recordKey,loadRound,checkpoint,roundState} from './progress.js'
import {View} from './render.js'
import {pinchCamera,watchViewport} from './touch.js'
import {getSpire} from './kit.js'
import {HUD,$} from './ui.js'
import {Speech} from './stemmer.js'
import speechBytes from '../assets/stemmer.bin'
import speechIndex from '../assets/stemmer.json'
import {AudioFX,decodeClips} from './audio.js'
import {foley} from './foley.js'
import {instruments} from './instruments.js'
import {district} from './tour.js'
import {trackMission} from './quests.js'
import {Banter} from './replikker.js'
import {Effects} from './fx.js'

class App{
  get journey(){return this.journeys[this.game?.trip?.id??'kbh']}
  get profile(){return this.profiles[this.mode]}
  get sessions(){return this.profile.sessions}
  get progress(){return this.profile.progress}
  get best(){return this.profile.best}
  constructor(spire,clips){
    this.view=new View($('#view'),spire)
    this.fx=new Effects(this.view)
    this.profiles=readProfiles()
    Object.assign(this,readJournal())
    this.journeys=Object.fromEntries(Object.keys(missions).map(id=>[id,readJourney(id)]))
    this.mode=currentMode()
    this.speed=1
    try{
      const n=Number(localStorage.getItem('sk-tempo'))
      if([1,2,3].includes(n))this.speed=n
    }catch{}
    this.seals=new Set()
    try{this.seals=new Set(JSON.parse(localStorage.getItem('kbh-stempler')||'[]'))}catch{}
    this.buns=new Set()
    try{this.buns=new Set(JSON.parse(localStorage.getItem('sk-kanel')||'[]'))}catch{}
    this.audio=new AudioFX(district,clips)
    this.audio.speech=new Speech(this.audio,speechBytes,speechIndex)
    this.banter=new Banter(text=>this.audio.speech.duration(text))
    this.hud=new HUD(this)
    this.street=new Gade(this)
    let last=0
    try{const id=Number(localStorage.getItem('sk-senest'));if(Number.isInteger(id)&&id>=0&&id<this.progress.length)last=id}catch{}
    const active=Object.values(this.journeys).find(t=>t?.active)
    if(active)this.resumeJourney(active)
    else this.load(last)
    this.controls()
    this.hud.web.start()
    this.last=performance.now();this.clock=0;this.next=0
    requestAnimationFrame(t=>this.loop(t))
  }
  practice(){
    if(!this.game.practice)this.returnTo={index:this.game.index,speed:this.speed}
    this.speed=1
    this.show(new Practice((type,data)=>this.event(type,data)))
  }
  leavePractice(){
    this.load(this.returnTo.index)
    if(this.game.state==='running')this.hud.open('pause')
  }
  load(index,fresh=false,mode=this.mode){
    this.mode=mode
    try{localStorage.setItem(modeKey,mode)}catch{}
    if(this.returnTo){this.speed=this.returnTo.speed;this.returnTo=null}
    if(!this.sessions[index]||fresh||this.sessions[index].state==='lost'&&this.progress[index]){
      this.sessions[index]=loadRound(index,fresh?null:this.progress[index],(type,detail)=>this.event(type,detail),mode)
    }
    this.show(this.sessions[index])
    if(fresh)this.save()
    try{localStorage.setItem('sk-senest',index)}catch{}
  }
  resumeJourney(saved=this.journey,origin=saved.trip.origin){
    const {trip,round,veteran}=saved
    this.travel({...trip,origin},round,veteran)
  }
  leaveJourney(){
    const {origin}=this.game.trip
    this.deactivateTrips()
    this.load(origin)
  }
  deactivateTrips(except){
    for(const [id,t] of Object.entries(this.journeys))if(t?.active&&id!==except){
      t.active=false
      writeJourney(t,id)
    }
  }
  travel(trip,round=null,veteran=false){
    this.deactivateTrips(trip.id??'kbh')
    const g=loadRound(missionFor(trip).route[trip.stage],round,(type,data)=>this.event(type,data))
    g.trip=trip
    g.veteran=veteran
    if(!round){
      setupMission(g)
      g.before=roundState(g)
    }
    this.show(g)
    this.save()
    if(trip.swap)this.hud.open('swap')
  }
  swapTeam(types){
    const g=this.game
    if(!g.trip.swap||types.length!==4||new Set(types).size!==4||types.filter(i=>!g.trip.types.includes(i)).length>1)return
    delete g.trip.swap
    g.trip.types=types
    this.hud.close()
    this.hud.init()
    this.save()
  }
  toggleQuiz(){
    this.quizEnabled=!this.quizEnabled
    writeJournal(this)
  }
  tryQuiz(){
    if(!this.quizEnabled||this.stopped||this.street.drag||this.touching.size||document.hidden)return
    const card=quizDue(this.game)
    if(card===null)return
    this.paused=true
    this.soundScene()
    showQuiz(this,card,()=>{
      this.paused=false
      this.last=performance.now()
      this.soundScene()
    })
  }
  saveQuiz(){
    const g=this.game
    if(g.trip){
      const trip=this.journey
      trip.round=quizCheckpoint(g,trip.round)
      writeJourney(trip)
    }else{
      const data=quizCheckpoint(g,this.progress[g.index])
      this.progress[g.index]=writeCheckpoint(g,data)
    }
    this.hud.web.sync()
  }
  continueEndless(){
    const g=this.game
    if(!g.continueEndless())return
    g.before=roundState(g)
    this.hud.close()
    this.hud.init()
    this.save()
  }
  retryWave(){
    const old=this.game
    if(!old.before||old.state!=='lost'||old.practice)return
    const g=loadRound(old.index,old.before,(type,data)=>this.event(type,data))
    g.trip=old.trip
    g.veteran=old.veteran
    if(!g.trip)this.sessions[g.index]=g
    this.show(g)
    this.save()
  }
  show(game){
    this.audio.speech.stop()
    this.hud.collection.end()
    this.hud.page=null
    $('#modal').close()
    this.paused=false
    this.game=game
    game.onVisitor=type=>{
      if(!this.met.has(type)){
        this.met.add(type)
        writeJournal(this)
      }
    }
    this.fx.clear()
    this.view.load(this.game)
    this.game.terrain??=createTerrain(this.view)
    this.hud.init()
    this.soundScene()
    if(this.game.done)this.hud.open('result')
    this.last=performance.now()
  }
  get stopped(){return this.paused||this.hud.inspecting||this.game.waiting===true}
  soundScene(){
    const stopped=this.stopped
    if(stopped!==this.audio.paused)this.last=performance.now()
    this.audio.scene(this.game.index,this.game.state,stopped,this.game.wave)
  }
  save(){
    const g=this.game
    if(g.practice)return
    if(g.trip){
      const id=g.trip.id??'kbh'
      if(g.done||g.state==='ready'||!g.spent)this.journeys[id]=journeyState(g)
      else if(this.journey)this.journey.veteran=!!g.veteran
      if(g.state==='won'&&!this.journey&&!this.completed.has(id)){
        this.completed.add(id)
        writeJournal(this)
      }
      writeJourney(this.journey,id)
      this.hud.web.sync()
    }else if(g.done||g.state==='ready'||!g.spent){
      this.progress[g.index]=checkpoint(g)
      this.hud.web.sync()
    }
  }
  score(){
    const g=this.game,lives=modes[g.mode].lives
    return g.state==='won'?(g.lives===lives?3:g.lives*2>=lives?2:1):0
  }
  event(type,data){
    const g=this.game
    if(this.street.active&&(type==='clear'||type==='end'))this.street.exit()
    if(type==='start'||type==='clear'||type==='end')this.soundScene()
    if(type==='clear'&&!g.practice)g.before=roundState(g)
    if(!g.practice&&!g.trip)trackMission(g,type)
    if(g.long&&(type==='clear'||type==='end')){
      const {records}=this.profile
      const completed=g.state==='won'?g.wave:g.wave-1
      if(completed>(records[g.index]||0)){
        records[g.index]=completed
        try{localStorage.setItem(recordKey(this.mode),JSON.stringify(records))}catch{}
      }
    }
    if(type==='early')this.hud.toast('Optoget kommer nu! +'+data+' guld')
    if(type==='relief')this.hud.toast('Fire Fikaløbere ved indgangen!')
    this.fx.emit(type,data)
    this.audio.emit(type,data)
    if(type==='clear'||type==='start'||type==='end'||g.state==='ready'&&['build','sell','trainHero','placeHero'].includes(type))this.save()
    if(type==='dissolve'||type==='buff'&&[5,6].includes(data.hero))this.hud.refresh()
    if(!g.practice&&(type==='trainHero'||type==='burst'||type==='cast')){
      const skill=heroSkills[g.hero],name=g.heroRank===2?skill.passive:skill.burst
      this.hud.toast(type==='trainHero'?'Ny evne · '+name:type==='burst'?skill.burst+'!':towerSkills[data.type].active+'!',1600)
    }
    if(type==='clear'){
      if(g.heroPad>=0&&(g.heroXP===bonusXP||g.heroXP===burstXP)){
        const level={p:g.pads[g.heroPad],hero:g.hero,rank:g.heroRank}
        this.fx.emit('trainHero',level);this.audio.emit('trainHero',level)
      }
      this.hud.refresh()
      const skill=heroSkills[g.hero]
      const extra=g.heroXP===bonusXP?' · Ny bonus · '+skill.passive:g.heroXP===burstXP?' · Ny områdeevne · '+skill.burst:''
      if(!g.practice)this.hud.toast(`Bølge ${g.wave-1} klaret!  +${data} guld`+extra,2500)
    }
    if(type==='leak')this.hud.toast(data.loss===0?'Dronning Dagmar reddede dine liv!':`${data.stats.name} slap igennem!  −${data.loss??data.stats.cost} liv`,1200)
    if(!g.practice&&type==='start'&&g.wave>1&&g.wave!==g.waveCount){
      const next=g.plan.name|| (g.preview.includes('b')?'Kong Kanel angriber!':g.preview.includes('v')?'Skjoldbærere på vej!':'Her kommer fikaløberne!')
      this.hud.toast(next)
    }
    if(type==='buff'&&!g.practice)this.hud.toast(g.power.name+'! '+g.power.role+'.',1400)
    if(type==='end'&&g.practice){
      this.audio.fanfare(g.state==='won')
      this.hud.open('result')
      return
    }
    if(type==='end'&&g.trip){
      this.audio.fanfare(g.state==='won')
      this.hud.open('result')
      return
    }
    if(type==='end'){
      if(g.challenge){
        if(!this.buns.has(g.index))this.audio.emit('prize')
        this.buns.add(g.index)
        try{localStorage.setItem('sk-kanel',JSON.stringify([...this.buns]))}catch{}
      }
      this.best[g.index]=Math.max(this.best[g.index]||0,this.score())
      try{localStorage.setItem(starsKey(this.mode),JSON.stringify(this.best))}catch{}
      this.audio.fanfare(this.score()>0)
      this.hud.open('result')
    }
    this.hud.stats()
  }
  loop(now){
    requestAnimationFrame(t=>this.loop(t))
    let dt=Math.max(0,Math.min(.25,(now-this.last)/1000))
    if(this.stopped){this.last=now;return}
    const running=this.game.state==='running'
    if(!running&&now<this.next&&this.fx.idle)return
    this.last=now;this.next=now+1000/26
    this.clock+=dt*(running?Math.sqrt(this.speed):1)
    if(running){
      let elapsed=dt*this.speed
      while(elapsed>0){
        const s=Math.min(elapsed,1/60)
        this.game.tick(s);elapsed-=s
        if(this.game.waiting||this.game.state!=='running')break
      }
      if(this.street.active&&this.game.waiting)this.street.exit()
      const line=!this.audio.speech.heroSpeaking&&this.banter.next(this.game,dt)
      if(line&&!(this.game.fika>0)){
        this.fx.emit('quip',line)
        this.audio.emit('quip',line)
      }
      this.hud.stats()
    }
    if(this.street.looking)this.street.draw()
    else this.view.draw(this.clock)
    this.fx.render(dt,this.street.looking)
    if(running)this.tryQuiz()
  }
  zoom(mult,x=innerWidth*.5,y=innerHeight*.5){
    const v=this.view,old=v.zoom
    v.zoom=Math.min(3.1,Math.max(.82,v.zoom*mult))
    if(old===v.zoom)return
    v.panX+=(x-v.w*.5)/v.unit*(1-old/v.zoom);v.panY+=(y-v.h*.5)/v.unit*(1-old/v.zoom)
    this.move()
  }
  move(){
    const v=this.view
    v.panX=Math.min(20,Math.max(-20,v.panX));v.panY=Math.min(13,Math.max(-13,v.panY))
    v.place();this.hud.layout()
    this.redrawIfStopped()
  }
  redrawIfStopped(){
    if(!this.stopped||this.hud.page)return
    this.view.draw(this.clock)
    this.fx.render(0)
    this.street.draw()
  }
  controls(){
    const v=this.view,el=$('#view'),h=this.hud
    const fingers=new Map()
    const touching=this.touching=new Set()
    addEventListener('pointerdown',e=>touching.add(e.pointerId),true)
    for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>touching.delete(e.pointerId),true)
    addEventListener('blur',()=>touching.clear())
    let moving=false,pinch=false,motion=0
    // Both touch points may move within one frame. Only bake the city once.
    const moveCamera=()=>{
      if(!motion)motion=requestAnimationFrame(()=>{motion=0;this.move()})
    }
    watchViewport(v,()=>{
      cancelAnimationFrame(motion);motion=0
      fingers.clear();h.field.leave()
      if(h.collection.camera){
        v.focus=null
        h.collection.focus()
        return
      }
      v.resize();h.layout();h.tip();this.redrawIfStopped()
    })
    const pauseOnLeave=()=>{
      if(this.game.state==='running'&&!this.stopped){
        if(this.street.active)this.street.exit()
        h.open('pause')
      }
    }
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOnLeave()})
    if(ANDROID_APP)import('./android.js').then(m=>m.connect(this,pauseOnLeave))
    document.addEventListener('pointerdown',()=>this.audio.unlock())
    el.addEventListener('wheel',e=>{
      e.preventDefault()
      this.zoom(Math.exp(-Math.sign(e.deltaY)*.115),e.clientX,e.clientY)
    },{passive:false})
    // Touch placement happens on pointerup. Suppress the subsequent legacy
    // click on the newly created tower, which would immediately pause again.
    el.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
    el.oncontextmenu=e=>e.preventDefault()
    el.onpointerdown=e=>{
      if(fingers.size>=2)return
      if(!fingers.size)moving=pinch=false
      else {pinch=moving=true;h.field.leave()}
      el.setPointerCapture(e.pointerId)
      const preview=e.pointerType!=='mouse'&&h.field.active
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,orbit:e.button===2||e.shiftKey,preview})
      if(!pinch&&preview)h.field.move(e.clientX,e.clientY)
    }
    el.onpointermove=e=>{
      const p=fingers.get(e.pointerId)
      if(!p){
        if(!fingers.size&&e.pointerType==='mouse')h.field.move(e.clientX,e.clientY)
        return
      }
      const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y
      if(p.preview&&!pinch){
        p.x=x;p.y=y
        return h.field.move(x,y)
      }
      if(!moving&&Math.abs(dx)+Math.abs(dy)<5)return
      moving=true;h.field.leave()
      if(fingers.size===2){
        const before=[...fingers.values()]
        fingers.set(e.pointerId,{...p,x,y})
        pinchCamera(v,before,[...fingers.values()])
      }else{
        if(p.orbit){
          const a=v.framing?.angle??v.game.map.angle
          v.angle=Math.max(a-.6,Math.min(a+.6,v.angle-dx*.0046))
          v.pitch=Math.max(.48,Math.min(1.25,v.pitch+dy*.004))
        }else{
          v.panX-=dx/v.unit;v.panY-=dy/v.unit
        }
        p.x=x;p.y=y
      }
      moveCamera()
    }
    el.onpointerup=e=>{
      const p=fingers.get(e.pointerId)
      fingers.delete(e.pointerId)
      if(!p||moving||this.paused)return
      if(e.button===2){h.cancel();return}
      if(p.orbit||e.button!==0)return
      const {clientX:x,clientY:y}=e
      const target=document.elementFromPoint(x,y)
      if(el.contains(target))h.field.click(x,y)
      else if(p.preview){
        h.field.leave()
        const roof=target?.closest('.eligible')
        if(roof)h.select(+roof.dataset.p)
      }
    }
    el.onpointerleave=()=>{if(!fingers.size)h.field.leave()}
    el.onpointercancel=el.onlostpointercapture=e=>{
      if(fingers.delete(e.pointerId)){moving=true;h.field.leave()}
    }
    addEventListener('keydown',e=>{
      this.audio.unlock()
      if(this.paused)return
      if(this.street.active)return this.street.key(e)
      if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
      const k=e.key.toLowerCase()
      if(k==='escape'){
        e.preventDefault()
        if(h.deckOpen||h.placing||h.picked!==-1||h.spot!==-1)h.cancel()
        else h.open('pause')
      }else if(k===' '){
        if(e.target.matches('button:focus-visible'))return
        e.preventDefault();h.action()
      }else if(k==='t')h.toggleMenu()
      else if(k==='h')h.open('heroes')
      else if(k==='x')h.open('lexicon')
      else if(k==='e')$('#skills [data-skill="-1"]')?.click()
      else if(k==='r')$('#skills [data-skill]:not([data-skill="-1"])')?.click()
      else if(k==='b')h.open('book')
      else if(towerKeys.includes(k))h.cards[towerKeys.indexOf(k)].click()
      else if(k==='k')h.open('maps')
      else if(k==='o')h.open('quest')
      else if(k==='+'||k==='=')this.zoom(1.18)
      else if(k==='-')this.zoom(1/1.18)
      else if(k==='0')$('#center').click()
      else if(k==='f'&&!$('#speed').hidden)$('#speed').click()
      else if(k==='p')h.open('pause')
      else if(k==='m')$('#sound').click()
      else if(k.startsWith('arrow')){
        v.panX+=(k==='arrowright'?2:k==='arrowleft'?-2:0)
        v.panY+=(k==='arrowdown'?2:k==='arrowup'?-2:0);this.move()
      }
    })
  }
}
async function main(){
  const [spire,clips]=await Promise.all([getSpire(),decodeClips({...foley,...instruments}),loadPieces(),loadVest(),loadOest()])
  const app=new App(spire,clips)
  $('#loading').hidden=true
  if(DEBUG){window.app=app;window.view=app.view}
}
main().catch(e=>{
  console.error(e)
  $('#loading').textContent=ANDROID_APP?
    'Spillet kunne ikke starte. Opdatér Android System WebView og Chrome i Google Play, og prøv igen. Spillet kræver WebGL 2.':
    'Kunne ikke åbne spillet. Aktivér WebGL 2 i browseren, og prøv igen.'
})
