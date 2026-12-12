import {towers,powers} from './game.js'

export class AudioFX{
  constructor(){
    this.muted=false;this.last=0
    try{this.muted=localStorage.getItem('kbh-sound')==='0'}catch{}
  }
  unlock(){
    if(!this.ctx&&window.AudioContext)this.ctx=new AudioContext()
    if(this.ctx?.state==='suspended')this.ctx.resume()
  }
  toggle(){
    this.muted=!this.muted
    try{localStorage.setItem('kbh-sound',this.muted?'0':'1')}catch{}
    this.note(494,756,.14,'sine',.09)
  }
  note(start,end,duration,kind='sine',volume=.053,delay=0){
    if(!this.ctx||this.muted)return
    const a=this.ctx,t=a.currentTime+delay,osc=a.createOscillator(),gain=a.createGain()
    osc.type=kind
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.01)
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
    osc.frequency.setValueAtTime(start,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
    osc.connect(gain);gain.connect(a.destination)
    osc.start(t);osc.stop(t+duration+.01)
  }
  tune(notes){notes.forEach((f,i)=>this.note(f,f,.44,'triangle',.11,i*.125))}
  fanfare(won){this.tune(won?[392,494,587,784,784,988,1175]:[392,349,330,294,196])}
  emit(type,data){
    if(type==='coin')this.note(1108,1370,.18,'sine',.024)
    if(type==='leak')this.note(228,84,.34,'triangle',.12)
    if(type==='build')this.tune([523,784])
    if(type==='sell')this.tune([659,494])
    if(type==='start')this.tune([330,330,494])
    if(type==='clear')this.tune([523,659,784,1047])
    if(type==='buff')this.tune([392,494,587,784])
    if(type==='shot'&&performance.now()-this.last>68){
      this.last=performance.now()
      const a=data.p.tower.type
      this.note(...[[280,88,.162,'triangle',.069],[116,31,.49,'sine',.18],[1350,832,.26,'sine',.027],[732,42,.225,'sawtooth',.015]][a])
    }
  }
}
export class Effects{
  constructor(view){
    this.view=view;this.items=[]
    const c=document.createElement('canvas')
    c.id='effects';this.ctx=c.getContext('2d')
    view.el.after(c)
  }
  get idle(){return this.items.length===0}
  clear(){this.items=[];this.ctx.clearRect(0,0,this.ctx.canvas.width,this.ctx.canvas.height)}
  emit(name,d){
    const puff=(o,life=.46)=>this.items.push({...o,life,t:0})
    if(name==='income')puff({name,x:d.x,y:d.y+2.6,z:d.z,text:'+'+d.value},1.6)
    if(name==='buff'){
      const spots=d.hero===3?this.view.game.pads.filter(p=>p.tower?.type<4):d.affected
      puff({name,hero:d.hero,spots:spots.map(o=>({x:o.x,z:o.z,y:(o.y||0)+1.2}))},.91)
    }
    if(name==='quip')puff({name,actor:d},1.95)
    if(name==='coin'||name==='build'||name==='sell')puff({name,x:d.x,y:d.y||.25,z:d.z,text:name==='coin'?'+'+d.stats.bounty:''},.74)
    if(name==='shot'){
      let {p,hit,first}=d
      const type=p.tower.type
      const from={x:p.x,y:p.y+[1.8,1.86,2.38,3.23][type],z:p.z}
      if(type===2)puff({name:'freeze',...from,r:p.tower.stats.range},.6)
      else puff({name:'shot',from,to:(type===3?hit:[first]).map(e=>({x:e.x,y:.82,z:e.z})),type},[.23,.43,.42,.29][type])
    }
  }
  render(dt){
    const ctx=this.ctx,v=this.view,u=v.unit,tau=2*Math.PI
    if(this.idle)return
    if(ctx.canvas.width!==v.w||ctx.canvas.height!==v.h){ctx.canvas.width=v.w;ctx.canvas.height=v.h}
    ctx.clearRect(0,0,v.w,v.h)
    const at=p=>v.project(p.x,p.y,p.z)
    const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=c;ctx.fill()}
    const path=(pts,c,w)=>{ctx.beginPath();pts.forEach(({x,y},i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin='round';ctx.stroke()}
    this.items=this.items.filter(q=>{
      const t=q.t/q.life
      if(t>=1)return false
      if(q.name==='quip'&&!v.game.enemies.includes(q.actor))return false
      q.t+=dt
      ctx.save()
      ctx.globalAlpha=Math.min(1,(1-t)*2.8)
      if(q.name==='quip'){
        const {x,y}=v.project(q.actor.x,4.52,q.actor.z)
        const str=q.actor.stats.quip
        ctx.font='16px Lilita';ctx.textAlign='center'
        const w=ctx.measureText(str).width+26
        const left=Math.max(9,Math.min(v.w-w-9,x-w*.45))
        ctx.fillStyle='#fff9dc';ctx.strokeStyle='#59411f';ctx.lineWidth=2.1
        ctx.beginPath();ctx.roundRect(left,y-37,w,32,12);ctx.stroke();ctx.fill()
        const toe=Math.max(left+12,Math.min(left+w-12,x))
        ctx.beginPath();ctx.moveTo(toe-6,y-7);ctx.lineTo(toe,y+4);ctx.lineTo(toe+6,y-7);ctx.stroke();ctx.fill()
        ctx.fillStyle='#182a42';ctx.fillText(str,left+w*.5,y-15)
      }else if(q.name==='buff'){
        const col=powers[q.hero].color
        const pts=q.spots.map(at)
        ctx.shadowBlur=12;ctx.shadowColor=col;ctx.globalAlpha=(1-t)**.7
        if(q.hero===1&&pts.length>1){
          path(pts,col,6);path(pts,'#ffffff',2.2)
          const s=t*(pts.length-1),a=pts[Math.floor(s)],b=pts[Math.ceil(s)],f=s%1
          dot(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,u*.36,'#fff')
        }
        pts.forEach(({x,y},i)=>{
          const r=u*(.28+1.18*t)
          ctx.lineWidth=3.1*(1-t)+.3;ctx.strokeStyle=col
          ctx.beginPath();ctx.ellipse(x,y,r,r*.75,0,0,tau);ctx.stroke()
          if(q.hero===0){
            path([{x:x-u*.52,y:y-u*.24},{x,y:y+u*.44},{x:x+u*.52,y:y-u*.24}],col,5)
          }
          for(let j=0;j<7;j++){
            const a=j*tau/7+i*.034+t
            dot(x+r*Math.cos(a),y+r*Math.sin(a)-t*.64*u,u*(1-t)*.116,j%2?col:'#fff')
          }
        })
      }else if(q.name==='shot'){
        let a=at(q.from)
        for(let pt of q.to){
          const b=at(pt),c=towers[q.type].color
          if(q.type===3){
            let ps=[a]
            for(let i=1;i<11;i++)ps.push({x:a.x+(b.x-a.x)*i/11+(Math.random()-.5)*.49*u,y:a.y+(b.y-a.y)*i/11+(Math.random()-.5)*.49*u})
            ps.push(b)
            ctx.shadowColor=c;ctx.shadowBlur=10
            path(ps,c,6);path(ps,'white',2)
            dot(b.x,b.y,.21*u,'#fdedff')
          }else{
            const r=Math.min(t*1.65,1),x=a.x+(b.x-a.x)*r,y=a.y+(b.y-a.y)*r-u*q.type*1.52*Math.sin(r*Math.PI)
            if(r<1){
              path([{x:a.x*.26+x*.74,y:a.y*.26+y*.74},{x,y}],'#ffe098a1',3)
              dot(x,y,u*(q.type?.2:.107),q.type?'#243043':'#ffe292')
            }else{
              dot(b.x,b.y,u*(q.type?.68:.33)*t,'#ffb32da8')
              dot(b.x,b.y,u*(q.type?.39:.18),'#fffce2')
              for(let i=0;i<8;i++)dot(b.x+Math.sin(i*9.3)*u*t,b.y+Math.cos(i*9.3)*u*t,.081*u,'#ffd978')
            }
          }
          a=b
        }
      }else if(q.name==='freeze'){
        const {x,y}=v.project(q.x,.25,q.z)
        ctx.beginPath();ctx.ellipse(x,y,t*q.r*u,t*q.r*u*Math.sin(v.pitch),0,0,tau)
        ctx.fillStyle='#57cfff3d';ctx.fill();ctx.strokeStyle='#c1ffff';ctx.lineWidth=2;ctx.stroke()
      }else{
        const {x,y}=at(q)
        for(let i=0;i<10;i++)dot(x+Math.sin(i*8)*u*t*1.29,y+u*t*(Math.cos(i*8)*.7-2+t),(.031+.074*(1-t))*u,i%2?'#fff5b4':'#ffb925')
        if(q.text){
          ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#55331a';ctx.font='19px Lilita';ctx.fillStyle='#ffe372'
          ctx.strokeText(q.text,x,y-u*(1.72+t));ctx.fillText(q.text,x,y-u*(1.72+t))
        }
      }
      ctx.restore()
      return true
    })
  }
}
