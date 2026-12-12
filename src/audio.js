// Egne melodier i 6/8. Hver takt består af bastrin og seks ottendedele.
// Et punkt forlænger tonen, en streg giver luft. Hver landsdel har to svar.
const tunes=[
  { // København · Slotstrappen
    root:293.665,mode:[0,2,4,5,7,9,10],pace:87,lead:['horn','flute'],
    bars:[
      [1,'3.51.2'],[4,'4.326.'],[5,'5.7827'],[1,'3..1.-'],
      [4,'6.548.'],[1,'5.3213'],[7,'4.327.'],[1,'8..5.-']
    ]
  },
  { // Jylland · Lyng over heden
    root:261.626,mode:[0,2,3,5,7,9,10],pace:78,lead:['bow','flute'],
    bars:[
      [1,'1.53.2'],[4,'4..654'],[7,'2.47.6'],[1,'5..3.-'],
      [1,'8.756.'],[4,'4.6432'],[7,'2..432'],[1,'1...--']
    ]
  },
  { // Fyn og Storebælt · Færgemandens hopsa
    root:329.628,mode:[0,2,4,5,7,9,11],pace:93,lead:['flute','pluck'],
    bars:[
      [1,'-355.3'],[6,'6.35.6'],[2,'-42432'],[5,'5..2.-'],
      [1,'-358.7'],[4,'6.84.3'],[5,'2.5723'],[1,'1..3.-']
    ]
  },
  { // Sjælland og øerne · Lanterner i sundet
    root:246.942,mode:[0,2,3,5,7,8,10],pace:82,lead:['flute','bow'],
    bars:[
      [1,'5..321'],[6,'6.54.3'],[7,'2.47.5'],[1,'3...-2'],
      [4,'4..864'],[3,'5.37.5'],[7,'4.232.'],[1,'1...--']
    ]
  }
]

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
function enabled(key){
  try{return localStorage.getItem(key)!=='0'}catch{return true}
}
function save(key,on){
  try{localStorage.setItem(key,on?'1':'0')}catch{}
}

export class AudioFX{
  constructor(district=()=>0){
    this.district=district
    this.song=tunes[0]
    this.muted=!enabled('kbh-sound')
    this.music=enabled('kbh-music')
    this.voices=new Set()
    this.until=new Map()
    this.variation=0
    this.credit=3
    this.lastShot=0
    globalThis.document?.addEventListener('visibilitychange',()=>{
      if(!this.ctx)return
      if(document.hidden)this.silence()
      else if(!this.muted)this.unlock()
    })
  }
  unlock(){
    if(this.muted||globalThis.document?.hidden)return
    if(!this.ctx){
      const Context=globalThis.AudioContext||globalThis.webkitAudioContext
      if(!Context)return
      try{this.ctx=new Context()}catch{return}
      const c=this.ctx
      const mix=c.createDynamicsCompressor()
      mix.threshold.value=-14
      mix.knee.value=9
      mix.ratio.value=7
      mix.attack.value=.003
      mix.release.value=.16
      mix.connect(c.destination)
      this.mix=mix
      this.waves={}
      for(const [name,partials] of Object.entries(colours)){
        this.waves[name]=c.createPeriodicWave(new Float32Array(partials.length+1),new Float32Array([0,...partials]))
      }
      this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate)
      const samples=this.noise.getChannelData(0)
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
    }
    if(this.sleeping||this.ctx.state!=='running')this.ctx.resume().catch(()=>{})
    this.sleeping=false
    this.startMusic()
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
    if(pan&&c.createStereoPanner){
      const node=c.createStereoPanner()
      node.pan.value=pan
      env.connect(node).connect(this.mix)
    }else env.connect(this.mix)
    const voice={source,gain,score}
    this.voices.add(voice)
    source.onended=()=>this.voices.delete(voice)
    if(noise)source.start(t,Math.random()*(1-duration))
    else source.start(t)
    source.stop(t+duration+.01)
  }
  hz(degree){
    const n=degree-1
    return this.song.root*2**(Math.floor(n/7)+this.song.mode[(n%7+7)%7]/12)
  }
  scene(mapId,state,paused=false){
    if(this.mapId===mapId&&this.state===state&&this.paused===paused)return
    this.stopMusic()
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
  startMusic(){
    if(!this.audible||this.timer||!this.music||this.paused||!['ready','running'].includes(this.state))return
    const running=this.state==='running'
    const step=20/(this.song.pace*(running?1:.74))
    // Planlæg 300 ms ad gangen på lydkortets ur, uafhængigt af spiltempoet.
    let next=this.ctx.currentTime+(running ? .66 : .43),tick=0
    this.timer=setInterval(()=>{
      const now=this.ctx.currentTime
      if(next<now)next=now+.018
      while(next<now+.3){
        this.beat(tick++,step,next-now,running)
        next+=step
      }
    },100)
  }
  stopMusic(immediate=false){
    clearInterval(this.timer)
    this.timer=null
    this.cut(true,immediate)
  }
  beat(tick,step,delay,running){
    const bar=Math.floor(tick/6),i=tick%6
    const cycle=running?10:12,part=bar%cycle
    if(part>=8)return // To eller fire takters ro mellem versene.
    const flip=(this.variation+Math.floor(bar/cycle))%2
    const [base,line]=this.song.bars[(part+4*flip)%8]
    const note=(kind,hz,len,level,pan)=>this.play(kind,hz,len,level,delay,hz,pan,true)
    const low=this.hz(base)*(base>=5 ? .25 : .5)
    if(!i){
      note('bass',low,step*4,.055,-.12)
      if(running){
        this.play('drum',117,.2,.043,delay,73,0,true)
        if(part%2)note('bow',low*1.5,step*5,.013,.21)
      }
    }
    if(i===1||i===4)delay+=step*.067
    if(i===3||running&&i===5&&part%2===0)
      note('pluck',low*(i===5?2:1.5),step*2.7,.029,.28)
    const degree=Number(line[i])
    if(!degree)return
    let length=1
    while(line[i+length]==='.')length++
    const lead=running?this.song.lead[Math.floor(part/4)]:(part<4?'pluck':'flute')
    const pluck=lead==='pluck'
    if(running&&!pluck&&length>1&&i===0&&part%2===1){
      note(lead,this.hz(degree+1),.072,.022,-.21)
      delay+=.043
    }
    const duration=step*(pluck?length+1:length*1.07)
    const level=(i%3 ? .031 : .039)*(running?1:.86)*(pluck?1.32:1)
    note(lead,this.hz(degree),duration,level,-.21)
  }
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
    const pan=Math.max(-.55,Math.min(.55,(p.x||0)/30))
    const pitch=.959+Math.random()*.082
    const fx=(kind,f,d,v,end=f,delay=0)=>this.play(kind,f*pitch,d,v,delay,end*pitch,pan)
    switch(type){
      case 0: // Garder
        fx('air',2900,.071,.13,820)
        fx('wood',295,.145,.104,126)
        break
      case 1: // Kanon
        fx('drum',155,.45,.17,47)
        fx('air',1090,.32,.15,115)
        break
      case 2: // Frosttårn
        fx('air',2300,.38,.054,5900)
        fx('bell',967,.35,.041,1120)
        fx('bell',1463,.31,.019,1630,.045)
        break
      case 3: // Lynspir
        fx('air',4600,.17,.073,950)
        fx('reed',910,.108,.053,95)
        break
      case 6:{ // Solspejlet stiger i tone, mens det varmer op.
        const f=413*(1+.085*(p.tower.heat||0))
        fx('sine',f,.21,.065,1.48*f)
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
    }
  }
  power(id){
    switch(id){
      case 0: // Holgers tunge skridt
        for(const t of [0,.34]){
          this.play('drum',161,.54,.24,t,49)
          this.play('air',1170,.31,.17,t,186)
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
  emit(type,data){
    if(!this.audible)return
    if(type==='shot')return this.shot(data.p)
    const now=this.ctx.currentTime
    if(now<(this.until.get(type)||0))return
    this.until.set(type,now+({coin:.16,income:.16,leak:.12}[type]||.034))
    switch(type){
      case 'coin':
        this.play('bell',this.hz(data.type==='b'?15:12),.19,.046,0,this.hz(15))
        break
      case 'income':
        this.phrase('bell',[10,12,15],.06,.28,.043)
        break
      case 'build':{
        const {rank,type}=data.tower
        this.play('wood',205,.17,.092,0,123)
        this.phrase(type===4?'bell':'pluck',[1,5,8,10].slice(0,rank+1),.093,.44,.089,.034)
        break
      }
      case 'sell':this.phrase('pluck',[8,5,1],.083,.36,.078);break
      case 'dissolve':this.play('bell',709,.52,.064,0,132);break
      case 'leak':
        if(data.loss===0)this.phrase('flute',[5,8],.105,.47,.077)
        else this.play('horn',245,.39,.123,0,92)
        break
      case 'start':this.phrase('horn',[1,1,5],.121,.22,.094);break
      case 'clear':this.phrase('bell',[5,8,10,12],.099,.58,.067);break
      case 'buff':this.power(data.hero);break
      case 'quip':{
        const f={s:229,r:323,h:288,v:177,b:132}[data.type]||229
        this.play('reed',f,.114,.065,.37,f*1.37)
        this.play('reed',f*1.43,.144,.069,.48,f*.87)
        break
      }
      case 'end':this.stopMusic();break // Appen vælger fanfare ud fra resultatet.
    }
  }
}
