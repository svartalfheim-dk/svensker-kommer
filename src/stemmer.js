import {heroClip} from './helteregler.js'
// Små, selvstændige mp3-klip i én pakke. Højst 12 af dem ligger udpakket
// ad gangen. Kun taleboblernes tekst og heltenes nummer bruges som nøgle.
export class Speech{
  constructor(audio,bytes,index){
    this.audio=audio
    this.bytes=bytes
    this.index=index
    this.cache=new Map()
    this.alternate=[]
    this.stop()
  }
  duration(id){return (this.index[id]?.[1]||0)/6000}
  get heroSpeaking(){return this.heroVoice&&this.next>this.audio.ctx?.currentTime}
  clip(id){
    if(!this.cache.has(id)){
      const [start,n]=this.index[id]
      const decoded=this.audio.ctx.decodeAudioData(this.bytes.slice(start,start+n).buffer)
      this.cache.set(id,decoded)
      if(this.cache.size>12)this.cache.delete(this.cache.keys().next().value)
    }
    return this.cache.get(id)
  }
  stop(){
    this.token={}
    this.heroVoice=false
    this.next=0
    this.current?.stop()
    this.current=null
  }
  emit(type,data){
    if(type==='quip')return this.say(data.text,false,data.actor.x,data.reply)
    if(data?.repeat)return
    const h=data?.hero
    if(type==='placeHero')this.say(heroClip(h,0),true)
    if(type==='burst')this.say(heroClip(h,3),true)
    if(type==='buff'){
      this.alternate[h]=!this.alternate[h]
      this.say(heroClip(h,this.alternate[h]?1:2),true)
    }
  }
  async say(id,hero,x=0,reply=false){
    const a=this.audio,c=a.ctx
    if(!a.audible||!a.levels.speech||!this.index[id])return
    const now=c.currentTime
    // En helts evne får forrang. Drop en forsinket vittighed, så stemmen
    // aldrig kommer en hel taleboble bagefter, heller ikke ved tredobbelt fart.
    if(!hero&&this.next-now>(reply ? .36 : 0))return
    const token=this.token={}
    try{
      const buffer=await this.clip(id)
      if(token!==this.token||!a.audible||!a.levels.speech||(!hero&&c.currentTime-now>.45))return
      const t=c.currentTime
      if(hero&&this.next>t&&this.current){
        this.level.gain.setTargetAtTime(0,t,.016)
        this.current.stop(t+.075)
        this.next=t+.065
      }
      const start=Math.max(this.next,t+.005),source=c.createBufferSource(),level=c.createGain()
      source.buffer=buffer
      level.gain.value=hero ? .96 : .81
      source.connect(level)
      if(x&&c.createStereoPanner){
        const pan=c.createStereoPanner()
        pan.pan.value=Math.max(-.34,Math.min(.34,x/48))
        level.connect(pan).connect(a.tracks.speech)
      }else level.connect(a.tracks.speech)
      this.current=source
      this.heroVoice=hero
      this.level=level
      this.next=start+buffer.duration+.04
      source.start(start)
    }catch{this.cache.delete(id)}
  }
}
