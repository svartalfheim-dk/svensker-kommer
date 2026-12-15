import {tunes,beat} from './score.js'

// Styrken af grundtone og overtoner. Web Audio normaliserer og båndbegrænser dem.
const colours={
  pluck:[1,.53,.18,.24,.055,.07,.08,.04],
  bow:[1,.66,.28,.1,.21,.08,.12,.08,.03,.02],
  flute:[1,.09,.13,.025,.01],
  horn:[1,.7,.41,.22,.07,.02],
  bass:[1,.46,.21,.13,.06],
  reed:[.54,1,.48,.12,.37,.11,.08,.06],
  bell:[1,.08,.27,0,.03,.15,0,0,.05],
  wood:[1,.1,.06,.37,0,.06],
  drum:[1,.32,.11,.06]
}
const attacks={flute:.044,bow:.053,horn:.03,reed:.018,wind:.095}
// Små svar på heltenes pulser. Samme klang vender tilbage ved placering og træning.
// Instrument, to skalatrin og tid mellem anslag, i rækkefølgen fra helte.js.
const calls=[
  ['drum',-2,-6,.059],['sine',5,12,.053],['pluck',8,5,.075],
  ['bell',12,15,.082],['wood',1,-2,.06],['bell',1,5,.106],
  ['pluck',3,8,.047],['flute',5,8,.066],['bell',8,10,.061],
  ['bass',-2,1,.088],['horn',1,5,.048],['sine',12,5,.078],['drum',-6,-2,.106]
]
const cooldown={coin:.16,income:.16,leak:.12,pulse:.32,dragon:.29,cast:.09}
const panAt=p=>Math.max(-.55,Math.min(.55,(p.x||0)/30))
function enabled(key){
  try{return localStorage.getItem(key)!=='0'}catch{return true}
}
function volume(channel,initial){
  try{
    const n=localStorage.getItem('sk-volume-'+channel)
    if(n!=null&&/^\d{1,3}$/.test(n)&&Number(n)<=100)return Number(n)
  }catch{}
  return initial
}

// Decode the bundled mono recordings before the first click. If a browser cannot
// read an individual file, its synthesised counterpart is still available.
export async function decodeClips(files){
  const Offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext
  const clips={}
  if(!Offline)return clips
  try{
    const decoder=new Offline(1,1,24000)
    await Promise.all(Object.entries(files).map(async([name,bytes])=>{
      try{clips[name]=await decoder.decodeAudioData(bytes.slice().buffer)}catch{}
    }))
  }catch{}
  return clips
}

function save(key,on){
  try{localStorage.setItem(key,on?'1':'0')}catch{}
}

// En kort stereoimpuls til orkestret. Direkte lyd og rumklang følger
// samme musikskyder. Mønter, klik og andre korte signaler forbliver tørre.
function stage(c,bus){
  const dry=c.createGain()
  dry.gain.value=1.36
  dry.connect(bus)
  if(!c.createConvolver)return dry
  const hall=c.createConvolver(),wet=c.createGain()
  const response=c.createBuffer(2,Math.round(c.sampleRate*.61),c.sampleRate)
  let seed=2173
  for(let ch=0;ch<2;ch++){
    const a=response.getChannelData(ch)
    let energy=0,y=0
    for(let i=Math.round((.018+ch*.005)*c.sampleRate);i<a.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      y=.57*y+seed/2147483648-1
      a[i]=y*Math.exp(-10*i/c.sampleRate)
      energy+=a[i]*a[i]
    }
    const scale=1/Math.sqrt(energy)
    for(let i=0;i<a.length;i++)a[i]*=scale
  }
  hall.normalize=false
  hall.buffer=response
  wet.gain.value=.18
  dry.connect(hall).connect(wet).connect(bus)
  return dry
}

export class AudioFX{
  constructor(district=()=>0,clips={}){
    this.district=district
    this.clips=clips
    this.wave=1
    this.levels={effects:volume('effects',75),music:volume('music',65),speech:volume('speech',80)}
    this.song=tunes[0]
    this.previewing=false
    this.muted=!enabled('kbh-sound')
    this.music=enabled('kbh-music')
    this.voices=new Set()
    this.until=new Map()
    this.variation=0
    this.resumeBeat=0
    this.credit=3
    this.lastShot=0
    globalThis.document?.addEventListener('visibilitychange',()=>{
      if(!this.ctx)return
      if(document.hidden)this.silence()
      else if(!this.muted)this.unlock()
    })
  }
  connect(c){
    this.ctx=c
    const mix=c.createDynamicsCompressor()
    mix.threshold.value=-14
    mix.knee.value=9
    mix.ratio.value=7
    mix.attack.value=.003
    mix.release.value=.16
    mix.connect(c.destination)
    this.mix=mix
    this.duck=c.createGain()
    this.duck.connect(mix)
    this.tracks={music:c.createGain(),effects:c.createGain(),speech:c.createGain()}
    this.stage=stage(c,this.tracks.music)
    this.tracks.music.connect(this.duck)
    this.tracks.effects.connect(mix)
    this.tracks.speech.connect(mix)
    for(const [name,bus] of Object.entries(this.tracks))bus.gain.value=this.levels[name]/100
    this.waves={}
    for(const [name,partials] of Object.entries(colours)){
      this.waves[name]=c.createPeriodicWave(new Float32Array(partials.length+1),new Float32Array([0,...partials]))
    }
    this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate)
    const samples=this.noise.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  unlock(){
    if(this.muted||globalThis.document?.hidden)return
    if(!this.ctx){
      const Context=globalThis.AudioContext||globalThis.webkitAudioContext
      if(!Context)return
      try{this.connect(new Context())}catch{this.ctx=null;return}
    }
    if(this.sleeping||this.ctx.state!=='running')this.ctx.resume().catch(()=>{})
    this.sleeping=false
    this.startMusic()
  }
  setVolume(name,amount){
    if(!['music','effects','speech'].includes(name)||!Number.isFinite(amount))return
    const n=Math.max(0,Math.min(100,Math.round(amount)))
    this.levels[name]=n
    if(name==='speech'&&!n)this.speech?.stop()
    try{localStorage.setItem('sk-volume-'+name,String(n))}catch{}
    this.tracks?.[name].gain.setTargetAtTime(n/100,this.ctx.currentTime,.018)
  }
  previewSpeech(id){
    if(this.muted||!this.levels.speech)return
    this.unlock()
    this.speech?.say(id,true)
  }
  // Give a hero, new rank or tower spell a brief opening in the score.
  accent(){
    if(!this.duck||!this.music)return
    const t=this.ctx.currentTime,g=this.duck.gain
    g.cancelScheduledValues(t)
    g.setTargetAtTime(.57,t,.031)
    g.setTargetAtTime(1,t+.42,.24)
  }
  toggle(){
    this.muted=!this.muted
    save('kbh-sound',!this.muted)
    if(this.muted)this.silence()
    else{
      this.unlock()
      this.tune([494,740])
    }
  }
  toggleMusic(){
    this.music=!this.music
    save('kbh-music',this.music)
    if(this.music)this.startMusic()
    else this.stopMusic()
  }
  get audible(){return !!this.ctx&&!this.muted&&!globalThis.document?.hidden}
  silence(){
    if(!this.ctx)return
    this.speech?.stop()
    this.stopMusic(true)
    this.cut(false,true)
    this.until.clear()
    this.sleeping=true
    this.ctx.suspend().catch(()=>{})
  }
  cut(score,now=false){
    for(const v of this.voices){
      if(v.score!==score)continue
      const t=this.ctx.currentTime
      if(!now&&v.gain.cancelAndHoldAtTime){
        v.gain.cancelAndHoldAtTime(t)
        v.gain.linearRampToValueAtTime(0,t+.04)
        v.source.stop(t+.045)
      }else v.source.stop(t)
      this.voices.delete(v)
    }
  }
  route(source,env,score,pan){
    const c=this.ctx,bus=score?this.stage:this.tracks.effects
    if(pan&&c.createStereoPanner){
      const node=c.createStereoPanner()
      node.pan.value=Math.min(1,Math.max(-1,pan))
      env.connect(node).connect(bus)
    }else env.connect(bus)
    const voice={source,gain:env.gain,score}
    this.voices.add(voice)
    source.onended=()=>this.voices.delete(voice)
  }
  sample(id,level,delay=0,pan=0,rate=1,score=false,duration=0){
    const buffer=this.clips[id]
    if(!buffer||!this.audible||!this.tracks||this.voices.size>=44)return false
    const c=this.ctx,t=c.currentTime+delay+.007
    const source=c.createBufferSource(),env=c.createGain(),g=env.gain
    source.buffer=buffer
    source.playbackRate.value=rate
    const len=Math.min(duration||Infinity,buffer.duration/rate)
    const fade=duration?Math.min(.06,len*.32):Math.min(.008,len*.18)
    g.value=0
    g.setValueAtTime(0,t)
    g.linearRampToValueAtTime(level,t+Math.min(.001,len*.1))
    g.setValueAtTime(level,t+len-fade)
    g.linearRampToValueAtTime(0,t+len)
    source.connect(env)
    this.route(source,env,score,pan)
    source.start(t)
    source.stop(t+len+.001)
    return true
  }
  // Ét kort anslag. Ved støj styrer frekvensen et båndpas, ellers tonehøjden.
  play(kind,hz,duration,level,delay=0,end=hz,pan=0,score=false){
    if(!this.audible||this.voices.size>=44)return
    const c=this.ctx,t=c.currentTime+delay+.007
    const env=c.createGain(),gain=env.gain
    // Også lydløs før anslaget, hvis spilleren afbryder en planlagt tone.
    gain.value=0
    const noise=kind==='air'||kind==='wind'
    let source,pitch
    if(noise){
      source=c.createBufferSource()
      source.buffer=this.noise
      const filter=c.createBiquadFilter()
      filter.type='bandpass'
      filter.Q.value=.85
      source.connect(filter).connect(env)
      pitch=filter.frequency
    }else{
      source=c.createOscillator()
      if(this.waves[kind])source.setPeriodicWave(this.waves[kind])
      source.connect(env)
      pitch=source.frequency
    }
    const sustained=attacks[kind]
    const attack=Math.min(duration*.3,sustained||.004)
    pitch.setValueAtTime(hz,t)
    if(hz!==end)pitch.exponentialRampToValueAtTime(end,t+duration*.79)
    else if(sustained){
      pitch.setValueAtTime(hz*.986,t)
      pitch.linearRampToValueAtTime(hz,t+attack)
      for(let i=1;i*.09+attack<duration;i++)
        pitch.linearRampToValueAtTime(hz*(i%2?1.003:.997),t+attack+i*.09)
    }
    gain.setValueAtTime(0,t)
    gain.linearRampToValueAtTime(level,t+attack)
    if(sustained)gain.linearRampToValueAtTime(level*.72,t+duration*.64)
    gain.exponentialRampToValueAtTime(.0001,t+duration)
    this.route(source,env,score,pan)
    if(noise)source.start(t,Math.random()*Math.max(0,1-duration))
    else source.start(t)
    source.stop(t+duration+.01)
  }
  hz(degree){
    const n=degree-1
    return this.song.root*2**(Math.floor(n/7)+this.song.mode[(n%7+7)%7]/12)
  }
  scene(mapId,state,paused=false,wave=1){
    this.wave=wave
    if(this.mapId===mapId&&this.state===state&&this.paused===paused)return
    this.stopMusic()
    if(paused||this.mapId!==mapId||state==='lost'||state==='won')this.speech?.stop()
    if(this.mapId!==mapId||this.state!==state)this.resumeBeat=0
    if(this.mapId!==mapId){
      this.song=tunes[this.district(mapId)]||tunes[0]
      this.variation=mapId%2
      this.cut(false)
    }else if(state!==this.state&&state==='running')this.variation++
    else if(paused&&!this.paused&&(state==='ready'||state==='running'))this.cut(false)
    this.mapId=mapId
    this.state=state
    this.paused=paused
    this.startMusic()
  }
  startMusic(preview=false){
    if(!this.audible||this.timer||!this.music||(this.paused&&!preview)||!['ready','running'].includes(this.state))return
    this.previewing=preview
    const running=this.state==='running'
    const step=20/(this.song.pace*(running?1:.74))
    // Planlæg 300 ms ad gangen på lydkortets ur, uafhængigt af spiltempoet.
    let tick=preview?0:this.resumeBeat
    let next=this.ctx.currentTime+(preview||tick ? .025 : running ? .66 : .43)
    const schedule=()=>{
      const now=this.ctx.currentTime
      if(next<now)next=now+.018
      while(next<now+.3){
        this.beat(tick++,step,next-now,running)
        next+=step
      }
      if(!preview)this.resumeBeat=Math.max(0,tick-Math.floor((next-now)/step))
    }
    schedule()
    this.timer=setInterval(schedule,90)
  }
  stopMusic(immediate=false){
    this.previewing=false
    clearInterval(this.timer)
    this.timer=null
    this.cut(true,immediate)
  }
  beat(tick,step,delay,running){beat(this,tick,step,delay,running)}
  tune(notes){
    notes.forEach((f,i)=>this.play('bell',f,.44,.066,i*.117))
  }
  phrase(kind,notes,pace,len,level,delay=0){
    notes.forEach((n,i)=>this.play(kind,this.hz(n),len,level,delay+i*pace))
  }
  fanfare(won){
    if(won){
      this.phrase('horn',[1,3,5,8],.145,.38,.12,.1)
      this.phrase('bell',[8,10,12,15],.084,.72,.061,.55)
      this.phrase('bass',[-6,-2,-6],.33,.81,.13,.1)
    }else{
      this.phrase('horn',[5,4,2,1],.226,.46,.097,.14)
      this.play('bass',this.hz(1)*.5,1.3,.12,.76)
    }
  }
  // En pulje på tre hurtige angreb fyldes op med ti i sekundet, selv ved 3×.
  shot(p){
    const now=this.ctx.currentTime,type=p.tower.type
    this.credit=Math.min(3,this.credit+(now-this.lastShot)*10)
    this.lastShot=now
    if(this.credit<1||now<(this.until.get(type)||0))return
    this.credit--
    this.until.set(type,now+(type===0 ? .12 : .2))
    const pan=panAt(p)
    const pitch=.955+Math.random()*.09
    const fx=(kind,f,d,v,end=f,delay=0)=>this.play(kind,f*pitch,d,.79*v,delay,end*pitch,pan)
    switch(type){
      case 0: // Garder
        fx('air',2900,.066,.076,820)
        if(!this.sample('pop',.072,0,pan,pitch*.68))fx('wood',295,.145,.077,126)
        break
      case 1: // Kanon
        fx('drum',155,.39,.135,47)
        if(!this.sample('thud',.118,0,pan,pitch*1.12))fx('air',1090,.32,.12,115)
        break
      case 2: // Frosttårn
        fx('air',2300,.38,.046,5900)
        if(!this.sample('crystal',.058,0,pan,pitch*.75))fx('bell',967,.35,.031,1120)
        fx('bell',1463,.31,.019,1630,.045)
        break
      case 3: // Lynspir
        fx('air',4600,.17,.059,950)
        fx('reed',910,.108,.042,95)
        break
      case 6:{ // Solspejlet stiger i tone, mens det varmer op.
        const f=413*(1+.085*(p.tower.heat||0))
        fx('sine',f,.21,.045,1.48*f)
        fx('sine',f*2,.14,.02,f*3,.022)
        break
      }
      case 7: // Runesten
        fx('wood',419,.23,.076,372)
        fx('bell',568,.34,.037,560,.052)
        break
      case 8: // Vindmølle
        fx('wind',365,.37,.092,2200)
        fx('wind',1420,.31,.072,315,.084)
        break
      case 9: // Dobbelt blink fra fyret
        fx('flute',517,.23,.041,525)
        fx('sine',781,.17,.028,813,.09)
        break
      case 10: // Lugen klapper op og klokken kalder
        fx('wood',274,.103,.057,192)
        fx('bell',888,.208,.032,893,.067)
        break
      case 11: // En kringle lander på bakken
        fx('pluck',360,.114,.046,538)
        fx('wood',647,.057,.024,425,.031)
        break
    }
  }
  power(id){
    switch(id){
      case 0: // Holgers tunge skridt
        for(const t of [0,.34]){
          this.play('drum',161,.54,.185,t,49)
          if(!this.sample(t?'stepB':'stepA',.28,t,t ? .16:-.16,.63))this.play('air',1170,.31,.14,t,186)
        }
        break
      case 1: // Kvantespring
        this.play('sine',188,.38,.09,0,1820)
        this.phrase('bell',[5,9,12,16,19],.06,.34,.055,.11)
        break
      case 2: // Ællinger
        [385,475,407].forEach((f,i)=>this.play('reed',f,.161,.108,i*.173,f*.62,(i-1)*.38))
        break
      case 3: // Stjernekort
        this.phrase('bell',[8,12,17,10,15,19],.089,.78,.051)
        break
      case 4: // Plovfure
        for(let i=0;i<5;i++){
          this.play('air',764-i*78,.26,.18,i*.11,108)
          this.play('wood',221-i*25,.2,.097,i*.114,97)
        }
        break
      case 5: // To ens bronzeklange
        for(const t of [0,.245]){
          this.play('bell',440,.94,.11,t,436,t ? .4 : -.4)
          this.play('bell',1193,.41,.04,t,1186,t ? .4 : -.4)
        }
        break
      case 6: // Blyant mod papir, derefter to streger under
        this.play('air',2250,.31,.088,0,5400)
        this.play('air',4600,.19,.073,.15,1800)
        this.phrase('wood',[5,8],.107,.34,.11,.28)
        break
      case 7: // Dagmars åbne kvinter
        this.phrase('flute',[1,5,8],.106,.85,.047)
        this.play('bell',this.hz(12),.9,.043,.22)
        break
      case 8: // Solstrejf
        this.phrase('pluck',[1,3,5,8,10,12,15],.064,.51,.088)
        break
      case 9: // Ekko i undergrunden
        for(let i=0;i<4;i++)this.play('bass',211,.54,.2*.61**i,i*.195,84,i%2 ? .54 : -.54)
        break
      case 10: // Tre riger
        this.phrase('horn',[1,5,8],.169,.59,.076)
        break
      case 11: // En svingende nål, der falder til ro
        [0,.05,.121,.22,.36,.549].forEach((t,i)=>this.play('wood',850-i*58,.102,.088,t,490,i%2?-.4:.4))
        this.play('bell',this.hz(8),.54,.085,.56)
        break
      case 12: // To sæt pauker
        [0,.19,.285,.48,.58,.67].forEach((t,i)=>{
          const f=i%2?117:175
          this.play('drum',f*1.2,i===5 ? .73 : .32,.13+i*.016,t,f,i%2 ? .46 : -.46)
        })
        break
    }
  }
  call({hero,p,rank},event){
    const [kind,low,high,pace]=calls[hero]
    const pulse=event==='pulse'
    const pan=panAt(p),soft=!!attacks[kind]||kind==='sine'
    const level=(pulse ? .034 : .069)*(soft ? .64 : 1)
    const hz=this.hz(high)
    this.play(kind,this.hz(low),.19,level,0,this.hz(low),pan)
    this.play(kind,hz,.26,level*.83,pace,hz,pan)
    if(event==='placeHero')this.phrase('pluck',[1,5,8],.088,.35,.064,.076)
    if(event==='trainHero'){
      this.phrase('pluck',[1,5,8,10,12].slice(0,rank+2),.081,.46,.074,.09)
      if(rank===3)this.play('bell',this.hz(15),.75,.063,.49)
    }
  }
  // Områdemagi på tredje trin, med en anden rytme end heltens øverste evne.
  burst({hero,repeat}){
    switch(hero){
      case 0: // Kæmpebrøl
        this.play('drum',191,.64,.19,0,66)
        this.play('horn',183,.56,.084,.08,78)
        this.play('wind',716,.58,.087,.04,229)
        break
      case 1: // Spektret spaltes i to retninger.
        this.play('sine',524,.43,.075,0,2113,-.56)
        this.play('sine',523,.57,.07,0,143,.56)
        this.phrase('bell',[8,12,15],.098,.55,.051,.15)
        break
      case 2: // Siden vender i eventyrbogen.
        this.play('wind',2890,.33,.06,0,840)
        this.phrase('pluck',[12,10,8,5,8,12],.073,.45,.092,.084)
        break
      case 3: // Stjerneskud
        this.play('sine',1947,.61,.058,0,298)
        this.phrase('bell',[15,12,10,5],.083,.6,.07,.07)
        this.play('drum',172,.42,.13,.42,98)
        break
      case 4: // Plovsporet
        this.play('wind',172,.62,.12,0,951)
        this.phrase('wood',[3,1,-2,-4,-6],.118,.29,.12)
        break
      case 5: // Resonans fra to bronzestatuer
        for(const at of [0,.28]){
          this.play('bell',322,.85,.105,at,318,at ? .42 : -.42)
          this.play('bell',786,.59,.056,at,731)
          this.play('wood',187,.31,.11,at,104)
        }
        break
      case 6: // Åben plads
        this.phrase('wood',[1,8,5,12],.084,.3,.1)
        this.phrase('bow',[3,8],.12,.51,.051,.23)
        break
      case 7: // Fripassage
        this.phrase('flute',[8,5,10,8],.151,.39,.044)
        this.phrase('bell',[12,15],.18,.68,.054,.21)
        break
      case 8: // Lysstribe
        this.play('sine',331,.51,.074,0,1416)
        this.phrase('pluck',[5,8,10,12,15,17,19],.047,.62,.082,.053)
        break
      case 9: // Efterstødene høres svagere end første jordbølge.
        this.play('bass',149,.66,repeat ? .12 : .19,0,53)
        this.play('wind',253,.53,repeat ? .053 : .092,0,511)
        if(!repeat)this.phrase('drum',[-2,-6],.185,.41,.109,.21)
        break
      case 10: // Forbundet
        this.phrase('horn',[-2,1,3,5],.114,.43,.068)
        this.phrase('bell',[8,12],.08,.56,.061,.32)
        break
      case 11: // To poler
        for(const side of [-1,1]){
          this.play('sine',side===1?242:1498,.52,.082,0,624,side*.62)
          this.play('wood',648,.31,.087,.39,641,-side*.44)
        }
        this.play('bell',this.hz(12),.66,.08,.42)
        break
      case 12: // Crescendo med accelererende anslag
        [0,.179,.318,.43,.521,.587].forEach((t,i)=>{
          this.play('drum',i%2?175:114,.28,.044+.022*i,t,i%2?147:89,i%2 ? .4 : -.4)
        })
        this.phrase('horn',[1,5],.043,.42,.066,.619)
        break
    }
  }
  cast(type,pan=0){
    switch(type){
      case 0: // Vagtskifte
        this.phrase('drum',[-2,-2,-6,-2],.109,.26,.13)
        this.phrase('horn',[5,8,8],.123,.24,.084,.23)
        break
      case 1: // Konfetti
        this.play('air',3334,.24,.15,0,358)
        this.play('drum',161,.54,.146,0,69)
        this.phrase('wood',[12,5,10,8,15],.074,.211,.085,.081)
        break
      case 2: // Vintertid
        this.sample('glass',.138,0,pan,.67)
        this.sample('crystal',.101,.084,pan,.86)
        this.play('wind',824,.63,.064,0,3716)
        this.phrase('bell',[15,10,12,8],.123,.73,.058,.066)
        break
      case 3: // Nordlys
        this.play('sine',149,.66,.097,0,1216,-.38)
        this.play('sine',311,.63,.057,.118,1748,.38)
        this.phrase('bell',[12,15,17],.073,.42,.043,.31)
        break
      case 4: // Kimning
        this.phrase('bell',[1,5,8,3],.205,1.08,.084)
        this.phrase('bell',[8,12,15,10],.205,.65,.043)
        break
      case 5: // Guldregn
        this.sample('coins',.29,0,-.28,.97)
        this.sample('coins',.19,.25,.28,1.13)
        this.phrase('bell',[19,17,15,12,10,8,12],.072,.42,.052)
        break
      case 6: // Vingeslag og ravdragens kald
        if(!this.sample('wings',.254,0,pan,1.15)){
          this.play('wind',441,.43,.101,0,1741,-.38)
          this.play('wind',1227,.49,.087,.31,391,.38)
        }
        if(!this.sample('roar',.178,.082,pan,1.37))this.play('reed',159,.48,.073,.064,428)
        this.play('horn',421,.41,.051,.429,204)
        this.play('bell',this.hz(12),.53,.042,.52)
        break
      case 7: // Runekreds
        this.phrase('bow',[1,5,3],.125,.49,.059)
        this.phrase('wood',[5,8,12],.1,.37,.075,.176)
        break
      case 8: // Stormstød
        this.play('wind',326,.61,.126,0,1860,-.55)
        this.play('wind',1881,.57,.098,.207,273,.55)
        this.play('flute',471,.51,.036,.14,207)
        break
      case 9: // Fjordlys
        this.play('horn',204,.57,.047,.03,208,pan)
        this.phrase('flute',[5,12,17],.16,.33,.045,.066)
        break
      case 10: // Med det hele
        this.phrase('wood',[8,8,12,15],.083,.16,.069)
        this.play('bell',886,.43,.048,.314,892,pan)
        break
      case 11: // Søndagsåbent
        this.phrase('pluck',[1,5,8,12,8],.087,.24,.059)
        this.play('bell',1090,.39,.031,.436,996,pan)
        break
    }
  }
  emit(type,data){
    if(!this.audible)return
    if(type==='shot')return this.shot(data.p)
    const now=this.ctx.currentTime
    if(now<(this.until.get(type)||0))return
    this.until.set(type,now+(cooldown[type]||.034))
    if(type==='burst'||type==='cast'||type==='buff'||type==='trainHero')this.accent()
    if(this.speech&&['quip','placeHero','buff','burst'].includes(type)){
      this.speech.emit(type,data)
      if(type==='quip')return
    }
    switch(type){
      case 'select':this.sample('choose',.116,0,0,data===undefined?1:1+data*.027);break
      case 'menu':this.sample('tick',.153);break
      case 'book':this.sample('openBook',.257);this.sample('page',.19,.077,-.09,.95);break
      case 'page':this.sample(data%2?'page':'pageAlt',.245,0,.08,.92);break
      case 'closeBook':this.sample('closeBook',.188);break
      case 'stamp':this.sample('setDown',.218,0,0,.8);break
      case 'prize':this.sample('cheer',.105,.62,.06,1.07);break
      case 'placeHero':
        this.sample('stepA',.24,0,panAt(data.p),.93)
        this.sample('stepB',.18,.135,panAt(data.p),1.04)
        this.call(data,type);break
      case 'trainHero':
        this.sample('latch',.22,.02,panAt(data.p),.80)
        this.call(data,type);break
      case 'pulse':this.call(data,type);break
      case 'burst':this.burst(data);break
      case 'cast':this.cast(data.type,panAt(data.p));break
      case 'dragon':{
        const pan=panAt(data.p)
        this.play('wind',628,.24,.037,0,2113,pan)
        this.play('bell',942,.27,.029,.036,483,pan)
        break
      }
      case 'coin':
        if(data.type==='b')this.sample('coins',.183,0,panAt(data),1.17)
        this.play('bell',this.hz(data.type==='b'?15:12),.15,.027,0,this.hz(15),panAt(data))
        break
      case 'income':
        this.sample('coins',.141,0,panAt(data),1.13)
        this.phrase('bell',[10,12,15],.06,.28,.032)
        break
      case 'build':{
        const {rank,type}=data.tower
        const pan=panAt(data)
        if(!this.sample('setDown',.235,0,pan,.81+rank*.09))this.play('wood',205,.17,.092,0,123)
        if(rank>1)this.sample('latch',.215,.063,pan,.74)
        if(rank===3)this.sample('glass',.111,.264,pan,this.hz(12)/1911)
        this.phrase(type===4?'bell':'pluck',[1,5,8,10].slice(0,rank+1),.093,.44,.089,.034)
        if(data.tower.path===1)this.play('bell',this.hz(12),.58,.061,.361)
        break
      }
      case 'sell':
        this.sample('coins',.27,0,panAt(data),.90)
        this.phrase('pluck',[8,5,1],.083,.36,.069);break
      case 'dissolve':this.play('bell',709,.52,.064,0,132);break
      case 'leak':
        if(data.loss===0)this.phrase('flute',[5,8],.105,.47,.077)
        else this.play('horn',245,.39,.123,0,92)
        break
      case 'fika':this.phrase('bell',[8,5,8],.18,.32,.14);break
      case 'start':this.phrase('horn',[1,1,5],.121,.22,.094);break
      case 'clear':this.phrase('bell',[5,8,10,12],.099,.58,.067);break
      case 'buff':this.power(data.hero);break
      case 'quip':{
        const f={s:229,r:323,h:288,v:177,b:132}[data.actor.type]||229
        const pan=panAt(data.actor)
        if(data.reply){
          this.play('reed',f*1.52,.092,.058,.06,f*1.2,pan)
          this.play('reed',f*1.12,.154,.059,.18,f*.78,pan)
        }else{
          this.play('reed',f,.114,.065,.37,f*1.37,pan)
          this.play('reed',f*1.43,.144,.069,.48,f*.87,pan)
        }
        break
      }
      case 'end':this.stopMusic();break // Appen vælger fanfare ud fra resultatet.
    }
  }
}
