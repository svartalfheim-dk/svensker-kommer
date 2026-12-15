import {marchPosition} from './formation.js'
import {towers,powers} from './game.js'

function projectTarget(view,target,y){
  const pos=marchPosition(target)
  return view.project(pos.x,y,pos.z)
}

const muzzle=[1.8,1.86,2.38,3.23,0,0,2.4,1.88,2.1,2.94,1.62,1.75]
const shotLife=[.23,.43,.42,.29,0,0,.32,.54,.52,.34,.57,.29]
const spellLife={placeHero:.93,trainHero:1.04,pulse:.56,burst:1.04,cast:1.08,dragon:.46}
const tau=Math.PI*2
const clamp=n=>Math.min(1,Math.max(0,n))

export class Effects{
  constructor(view){
    this.view=view;this.items=[];this.tail=[]
    const c=document.createElement('canvas')
    c.id='effects';this.ctx=c.getContext('2d')
    view.el.after(c)
  }
  get idle(){return !this.items.length&&!this.tail.length&&!this.view.game?.dragon}
  clear(){
    this.items=[];this.tail=[]
    this.ctx.clearRect(0,0,this.ctx.canvas.width,this.ctx.canvas.height)
  }
  emit(name,d){
    const puff=(o,life=.46)=>this.items.push({...o,life,t:0})
    if(spellLife[name]){
      const {p,hero,rank,repeat}=d
      const tower=name==='cast'||name==='dragon'
      const color=d.color||(tower?towers[d.type]:powers[hero]).color
      const from={x:p.x,y:p.y||0,z:p.z}
      // Gem startstedet. Målene følger vi undervejs, også ved dobbelt spiltempo.
      // Dragen kan nå hele banen, men angriber først fra luften.
      const takeoff=name==='cast'&&d.type===6
      const spots=takeoff?[]:(d.affected||[]).slice(0,12)
      const radius=takeoff?2:d.radius||0
      puff({name,spell:true,from,spots,hero,rank,type:tower?d.type:null,color,radius,repeat},spellLife[name])
      return
    }
    if(name==='income')puff({name,x:d.x,y:d.y+2.6,z:d.z,text:'+'+d.value},1.6)
    if(name==='buff'){
      const spots=d.affected
      puff({name,hero:d.hero,spots:spots.map(o=>({...marchPosition(o),y:(o.y||0)+1.2}))},.91)
    }
    if(name==='start'||name==='end')this.items=this.items.filter(q=>q.name!=='quip')
    if(name==='quip')puff({name,actor:d.actor,text:d.text},d.life)
    if(name==='coin'||name==='build'||name==='sell')puff({name,...marchPosition(d),y:d.y||.25,text:name==='coin'?'+'+d.stats.bounty:''},.74)
    if(name==='shot'){
      if(this.items.length>=36)return
      let {p,hit,first}=d
      const type=p.tower.type
      const from={x:p.x,y:p.y+muzzle[type],z:p.z}
      if(type===2)puff({name:'freeze',...from,r:p.tower.stats.range},.6)
      else{
        const to=(type===3||type===8||type===9||type===10?hit:[first]).map(e=>({...marchPosition(e),y:.82}))
        // Start med fjerneste træf, så lyset kun skal tegnes én gang.
        if(type===9){
          const d=e=>(e.x-p.x)**2+(e.z-p.z)**2
          to.sort((a,b)=>d(b)-d(a))
        }
        puff({name:'shot',from,to,type},shotLife[type])
      }
    }
  }
  render(dt,street=false){
    if(street){
      // StreetEffects already drew this frame in perspective.
      this.items=this.items.filter(q=>(q.t+=dt)<q.life)
      this.tail.length=0
      return
    }
    const ctx=this.ctx,v=this.view,u=v.unit
    if(this.idle)return
    if(ctx.canvas.width!==v.w||ctx.canvas.height!==v.h){ctx.canvas.width=v.w;ctx.canvas.height=v.h}
    ctx.clearRect(0,0,v.w,v.h)
    if(v.game.dragon||this.tail.length)dragonTrail(ctx,v,this.tail,dt)
    const at=p=>v.project(p.x,p.y,p.z)
    const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=c;ctx.fill()}
    const path=(pts,c,w)=>{ctx.beginPath();pts.forEach(({x,y},i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin='round';ctx.stroke()}
    let bubble
    this.items=this.items.filter(q=>{
      const t=q.t/q.life
      if(t>=1)return false
      q.t+=dt
      if(q.name==='quip'){
        // Vis resten af replikken ved den sidste position, hvis figuren forsvinder.
        bubble=q
        return true
      }
      ctx.save()
      ctx.globalAlpha=Math.min(1,(1-t)*2.8)*(v.game.enemies.length>=14&&!q.spell ? .52 : 1)
      if(q.spell){
        ctx.lineCap=ctx.lineJoin='round'
        if(q.name==='dragon')dragonLight(ctx,v,q,t)
        else spell(ctx,v,q,t)
      }else if(q.name==='buff'){
        const col=powers[q.hero].color
        const pts=q.spots.map(at)
        ctx.shadowBlur=12;ctx.shadowColor=col;ctx.globalAlpha=(1-t)**.7
        if([1,10,11].includes(q.hero)&&pts.length>1){
          path(pts,col,6);path(pts,'#ffffff',2.2)
          const s=t*(pts.length-1),a=pts[Math.floor(s)],b=pts[Math.ceil(s)],f=s%1
          dot(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,u*.36,'#fff')
        }
        pts.forEach(({x,y},i)=>{
          const r=u*(.28+1.18*t)
          ctx.lineWidth=3.1*(1-t)+.3;ctx.strokeStyle=col
          ctx.beginPath();ctx.ellipse(x,y,r,r*.75,0,0,tau);ctx.stroke()
          if(q.hero===7){
            const D=(dx,dy)=>({x:x+r*dx,y:y+r*dy})
            path([D(-.6,-.6),D(.6,-.6),D(.6,0),D(0,.8),D(-.6,0),D(-.6,-.6)],'#fff0df',4)
          }
          if(q.hero===9||q.hero===12){
            ctx.beginPath();ctx.ellipse(x,y,r*1.6,r*.57,0,0,tau);ctx.stroke()
          }
          if(q.hero===0||q.hero===4){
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
          if(q.type===9){
            if(pt===q.to[0]){
              const w=Math.max(1.6,u*(.22-.12*t))
              ctx.lineCap='round'
              path([a,b],'#ffe6798c',w*2)
              path([a,b],'#fffde8',w*.6)
              sparkle(ctx,a.x,a.y,w*2.7,c)
            }
            sparkle(ctx,b.x,b.y,u*.42*(1-t),'#fffaaf')
          }else if(q.type===10||q.type===11){
            const cart=q.type===10,f=clamp(t*(cart?2.45:1.55))
            const x=a.x+(b.x-a.x)*f
            const y=a.y+(b.y-a.y)*f-u*(cart?.6:1.25)*Math.sin(f*Math.PI)
            if(cart&&f===1){
              // En dampende bestilling ved hver gæst.
              for(const i of [-1,0,1]){
                const x0=x+u*.16*i,y0=y-u*t
                ctx.beginPath();ctx.moveTo(x0,y0)
                ctx.bezierCurveTo(x0-u*.24,y0-u*.17,x0+u*.21,y0-u*.27,x0,y0-u*.48)
                stroke(ctx,'#fff3d4',Math.max(1.3,u*.103))
              }
            }else{
              ctx.save()
              ctx.translate(x,y)
              ctx.rotate(cart?-.45:tau*t)
              emblem(ctx,towerSigns[q.type],c,0,0,Math.max(6,u*.46))
              ctx.restore()
            }
          }else if(q.type===6){
            ctx.shadowColor='#ffbf1e';ctx.shadowBlur=u*.3
            path([a,b],'#ff8b03',u*.22*(1-t))
            path([a,b],'#fff9aa',u*.09*(1-t))
            for(const p of [a,b])dot(p.x,p.y,u*(.22-.12*t),'#fffbb0')
          }else if(q.type===7){
            const f=Math.min(1,t*3),x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f-u*Math.sin(f*Math.PI)
            const s=u*(.15+.62*t)
            ctx.shadowColor=c;ctx.shadowBlur=9
            const pts=[{x,y:y-s},{x:x+s*.68,y},{x,y:y+s},{x:x-s*.68,y},{x,y:y-s}]
            path(pts,c,.17*u*(1-t));path(pts,'#feeeff',.05*u*(1-t))
            dot(x,y,.13*u,c)
          }else if(q.type===8){
            for(const j of [-1,0,1]){
              const f=t+Math.abs(j)*.12,pts=[]
              for(let i=0;i<10;i++){
                const w=Math.min(1,Math.max(0,f*1.6-.42+i*.045))
                pts.push({x:a.x+(b.x-a.x)*w,y:a.y+(b.y-a.y)*w+Math.sin(w*5+j*.7)*.4*u+j*.24*u})
              }
              path(pts,j?'#8cffdd':'#efffff',Math.max(1,.132*u*(1-t)))
            }
            if(t>.36){
              const r=u*(1.1*t-.3)
              ctx.beginPath();ctx.ellipse(b.x,b.y,r,.59*r,0,t*6,t*6+5.25)
              ctx.strokeStyle=c;ctx.lineWidth=2;ctx.stroke()
            }
          }else if(q.type===3){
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
          if(q.type===3)a=b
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
    if(bubble)drawBubble(ctx,v,bubble)
  }
}

function drawBubble(ctx,v,{actor,text,t,life}){
  const pos=projectTarget(v,actor,4.52)
  const x=Math.round(pos.x),y=Math.round(pos.y)
  if(x<0||x>v.w||y<0||y>v.h)return
  ctx.save()
  ctx.globalAlpha=clamp((life-t)/.32)
  ctx.font='16px Lilita';ctx.textAlign='center'
  const right=v.w-(v.w>565&&Math.abs(y-.45*v.h)<145?68:9)
  const w=Math.min(right-9,Math.ceil(ctx.measureText(text).width)+26)
  const left=Math.round(Math.max(9,Math.min(right-w,x-w*.45)))
  const toe=Math.max(left+15,Math.min(left+w-15,x))
  ctx.fillStyle='#fff9dc';ctx.strokeStyle='#59411f';ctx.lineWidth=2.1;ctx.lineJoin='round'
  ctx.beginPath();ctx.roundRect(left,y-37,w,32,12);ctx.stroke();ctx.fill()
  ctx.beginPath();ctx.moveTo(toe-6,y-7);ctx.lineTo(toe,y+4);ctx.lineTo(toe+6,y-7);ctx.stroke();ctx.fill()
  ctx.fillStyle='#182a42';ctx.fillText(text,left+w*.5,y-15,w-20)
  ctx.restore()
}

// Små emblemer til de 13 helte og 12 forsvar. De tegnes én gang og kan også
// bruges som små partikler, f.eks. noder, snefnug, hjerter og runer.
const heroSigns=[
  'M0-10 9-7V0Q9 6 0 11Q-9 6-9 0V-7Z M-5-3 0 0 5-3V0L0 4-5 0Z',
  'M-8-8C-1-12 12 1 8 8C1 12-12-1-8-8Z M8-8C12-1-1 12-8 8C-12 1 1-12 8-8Z M3 0A3 3 0 1 0-3 0A3 3 0 1 0 3 0Z',
  'M0-6Q5-10 10-8V7Q5 5 0 9Q-5 5-10 7V-8Q-4-10 0-6Z M-1-3H1V5H-1Z',
  'M0-11 3-4 10-3 5 2 6 10 0 6-6 10-5 2-10-3-3-4Z',
  'M-10-6Q0-6 0 1Q1-8 10-9Q10 1 2 3L1 10H-1L-2 2Q-10 3-10-6Z',
  'M0-10 9-5V5L0 10-9 5V-5Z M-5-4 0-7 5-4 0-1Z M2 1 6-1V3L2 6Z',
  'M-10 9-10-10 10 9H5V7H3V9H-1V7H-3V9H-7V7H-9V9Z M-6 4-6-2 0 4Z',
  'M0 10C-4 7-10 3-10-3C-10-10-3-11 0-6C3-11 10-10 10-3Q10 3 0 10Z',
  'M0-11 3-6 8-8 6-3 11 0 6 3 8 8 3 6 0 11-3 6-8 8-6 3-11 0-6-3-8-8-3-6Z M4 0A4 4 0 1 0-4 0A4 4 0 1 0 4 0',
  'M-11-1H-7L-4-7 0 3 4-10 7-1H11V2H5L4-1 0 10-4 0-5 2H-11Z',
  'M-10-6-4-2 0-9 4-2 10-6 8 5H-8Z M-8 7H8V9H-8Z',
  'M8-9 3 3-8 9-3-3Z M0-2 2 0 0 2-2 0Z M-9-1Q-9-9-1-9L-4-6Q-6-6-6-4Z M9 1Q9 9 1 9L4 6Q6 6 6 4Z',
  'M-6-7 8-10V3A4 4 0 1 1 5-1V-5L-3-3V6A4 4 0 1 1-6 2Z'
]
const towerSigns=[
  'M-8 10V-10H-5V-8Q0-11 9-7L5-2 9 3Q4 1-5 3V10Z',
  'M-10 10-5-5 5 5Z M-2-9 1-10 0-5-2-4Z M5-4 7-9 10-6 7-3Z M5 1 9 0 10 3 6 3Z',
  'M-1-11H1V-6L4-8 5-6 1-3V-2L9-6 10-4 4 0 10 4 9 6 1 2V3L5 6 4 8 1 6V11H-1V6L-4 8-5 6-1 3V2L-9 6-10 4-4 0-10-4-9-6-1-2V-3L-5-6-4-8-1-6Z',
  'M2-10 9-10 3-2H8L-4 11-2 2H-8Z',
  'M-9 6Q-6 3-6-3Q-6-7-2-8L0-10 2-8Q6-7 6-3Q6 3 9 6Z M-3 8H3Q0 13-3 8Z',
  'M10 0A10 10 0 1 0-10 0A10 10 0 1 0 10 0 M0-6 4 0 0 6-4 0Z',
  'M0 10Q-4 1-10 1L-8-2-11-7Q-4-8 0-2Q4-8 11-7L8-2 10 1Q4 1 0 10Z M0-5-2-8 0-11 2-8Z',
  'M0-11 9 0 0 11-9 0Z M0-6 5 0 0 6-5 0Z',
  'M-10-5H3Q7-6 3-8Q9-11 10-6Q10-2 5-2H-10Z M-7 1H5Q10 2 7 8Q5 11 2 8Q6 5 2 4H-7Z',
  'M-5 10-3-3H3L5 10Z M-4-4V-7L0-10 4-7V-4Z M-6-4-11-2V-8L-6-6Z M6-4 11-2V-8L6-6Z',
  'M-8-4H8Q12-4 10 0Q12 4 8 4H-8Q-12 4-10 0Q-12-4-8-4Z M-7 0-5-2-2 0 1-2 4 0 7-2 7 0 4 2 1 0-2 2-5 0-7 2Z',
  'M0-2C-9-16-16 7-4 6L0 3 4 6C16 7 9-16 0-2ZM-2 0Q-11-9-7 2Q-6 5-2 0ZM2 0Q11-9 7 2Q6 5 2 0Z'
]
const emblems=new Map()
function emblem(ctx,shape,color,x,y,r){
  const key=shape+color
  let tile=emblems.get(key)
  if(!tile){
    tile=document.createElement('canvas')
    tile.width=tile.height=108
    const c=tile.getContext('2d'),mark=new Path2D(shape)
    c.translate(54,54);c.scale(4,4);c.lineJoin='round'
    c.lineWidth=4;c.strokeStyle='#352341';c.stroke(mark)
    c.lineWidth=1.55;c.strokeStyle='#fff9dc';c.stroke(mark)
    const fill=c.createLinearGradient(0,-10,0,9)
    fill.addColorStop(0,'#fff6bb');fill.addColorStop(.46,color);fill.addColorStop(1,color)
    c.fillStyle=fill;c.fill(mark,'evenodd')
    emblems.set(key,tile)
  }
  ctx.drawImage(tile,x-r,y-r,2*r,2*r)
}

function sparkle(ctx,x,y,r,color){
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.moveTo(x,y-r)
  ctx.quadraticCurveTo(x+.09*r,y-.12*r,x+r*.82,y)
  ctx.quadraticCurveTo(x+.09*r,y+.12*r,x,y+r)
  ctx.quadraticCurveTo(x-.09*r,y+.12*r,x-r*.82,y)
  ctx.quadraticCurveTo(x-.09*r,y-.12*r,x,y-r)
  ctx.fill()
}
function stroke(ctx,color,width){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
}
function oval(ctx,o,r,ky,color,width,a=0,b=tau){
  ctx.beginPath()
  ctx.ellipse(o.x,o.y,r,r*ky,0,a,b)
  stroke(ctx,color,width)
}
// Den yderste bølge ligger i samme plan som banen. Midten holdes fri til figurerne.
function ripple(ctx,v,o,radius,t,color,soft=false){
  if(t>=1||t<0||!radius)return
  const r=v.unit*radius*(1-(1-t)**2),k=Math.sin(v.pitch)
  const w=Math.min(4,Math.max(1.3,v.unit*.138))*(soft ? .61 : 1)
  ctx.save()
  ctx.globalAlpha*=(1-t**2)*(soft ? .66 : .88)
  oval(ctx,o,r,k,color,w*1.95)
  oval(ctx,o,r,k,'#fffadb',w*.73)
  const n=soft?4:8
  for(let j=0;j<n;j++){
    const a=tau*j/n+t*.84
    const size=w*(soft?2.45:3.25)
    const x=o.x+r*Math.cos(a),y=o.y+k*r*Math.sin(a)
    if(!soft)oval(ctx,o,r*.94,k,color,w,a+.13,a+.49)
    sparkle(ctx,x,y,size,color)
    sparkle(ctx,x,y,size*.58,'#fffef1')
  }
  ctx.restore()
}
// En bue med en bevægelig lyskerne. Højden er i skærmpixel.
function arcLight(ctx,a,b,height,color,w,t){
  const dx=b.x-a.x,dy=b.y-a.y
  ctx.beginPath();ctx.moveTo(a.x,a.y)
  ctx.quadraticCurveTo(a.x+dx*.5,a.y+dy*.5-height,b.x,b.y)
  stroke(ctx,color,w)
  stroke(ctx,'#fffde4',w*.34)
  sparkle(ctx,a.x+dx*t,a.y+dy*t-2*height*t*(1-t),w*1.5,'white')
}

function spell(ctx,v,q,t){
  const {name,from:p,hero,type,color,rank,spots}=q
  const u=v.unit,k=Math.sin(v.pitch)
  const placing=name==='placeHero'||name==='trainHero'
  const pulse=name==='pulse'
  const cast=name==='cast'
  const mark=cast?towerSigns[type]:heroSigns[hero]
  const foot=v.project(p.x,p.y+.36,p.z)
  const origin=p.y&&!placing?v.project(p.x,.17,p.z):foot
  const focus=v.project(p.x,p.y+(cast?(type>=9?muzzle[type]:3.7):2),p.z)
  const w=Math.max(1.4,Math.min(4.5,u*.15))
  const radius=placing?1.95:q.radius
  const move=clamp(t*1.33)
  const wave=cast?(type===4||type===8):(hero===0||hero===9)
  if(!pulse&&!placing&&wave)ripple(ctx,v,origin,radius,t*1.51-.41,color,true)
  if(radius)ripple(ctx,v,origin,radius,t*1.08,color,pulse||q.repeat)
  if(placing){
    // Gnistregn og ét lyspunkt for hvert trin.
    const r=Math.max(u*1.13,18)
    for(let i=0;i<16;i++){
      const a=i*2.4+t
      const x=foot.x+r*Math.cos(a)*(1-t*.27)
      const y=foot.y+r*k*.42*Math.sin(a)-t*u*(2.5+i%5*.69)
      sparkle(ctx,x,y,w*(1.9+.8*Math.cos(a+t*8)),i%2?'#ffeb79':'white')
    }
    for(let i=0;i<rank;i++){
      const x=foot.x+(i-(rank-1)/2)*w*5
      const y=foot.y+u*.88
      sparkle(ctx,x,y,w*3.1,'#b56320')
      sparkle(ctx,x,y,w*2.4,'#ffec62')
      sparkle(ctx,x,y,w*1.5,'#fff')
    }
  }else if(pulse){
    // Den automatiske puls er meget hyppig. Kun en kort gnist pr. mål.
    const f=clamp(t*2.3)
    const start=v.project(p.x,p.y+1,p.z)
    for(const s of spots){
      const b=projectTarget(v,s,(s.y||0)+.69)
      const x=start.x+(b.x-start.x)*f
      const y=start.y+(b.y-start.y)*f-Math.sin(Math.PI*f)*u*.6
      const size=w*(2.6-Math.abs(t-.45)*2)
      sparkle(ctx,x,y,size*1.42,color)
      sparkle(ctx,x,y,size*.75,'white')
    }
    return
  }else{
    const points=spots.map(s=>projectTarget(v,s,(s.y||0)+(s.tower?1.95:.68)))
    if(cast)towerMagic(ctx,v,q,points,origin,focus,t,w)
    else heroMagic(ctx,v,q,points,origin,focus,t,w)
    for(let i=0;i<points.length;i++){
      const hit=clamp((t-.12-(i%3)*.047)*1.61)
      if(!hit||hit===1)continue
      const b=points[i],r=(.3+hit*.75)*u
      ctx.save()
      ctx.globalAlpha*=1-hit*hit
      oval(ctx,b,r,k,color,w*.87)
      const a=tau*hit+i*1.22
      sparkle(ctx,b.x+Math.cos(a)*r,b.y+Math.sin(a)*r*k,w*2.2,'#fffde9')
      ctx.restore()
    }
  }
  if(q.repeat)return
  const r=Math.min(27,Math.max(u*.85,14))*(.8+.28*Math.sin(Math.PI*move))
  const clearance=cast?u*.58:Math.min(28,Math.max(u,17))
  let x=focus.x,y=focus.y-clearance-r-u*move*.42
  if(y<r+70){x+=clearance+r;y=focus.y}
  emblem(ctx,mark,color,x,y,r)
  for(const side of [-1,1]){
    const a=side*(r+5)
    sparkle(ctx,x+a,y+side*r*Math.sin(t*7)*.51,r*.38,'#fff4af')
  }
}

function heroMagic(ctx,v,q,pts,origin,focus,t,w){
  const {hero,color}=q,u=v.unit
  const f=clamp(t*1.75)
  const rise=Math.sin(t*Math.PI)
  if(hero===12){
    for(let i=0;i<5;i++){
      const a=tau*i/5+f
      emblem(ctx,heroSigns[12],color,origin.x+Math.cos(a)*u*(1+3*t),origin.y+u*Math.sin(a)*1.62-u*t*2,w*3.25)
    }
  }
  if(hero===11&&pts.length>1){
    for(const side of [-1,1])arcLight(ctx,pts[0],pts[1],side*u*1.35,side===1?color:'#ff6a8f',w*1.42,f)
  }
  for(let i=0;i<pts.length;i++){
    const b=pts[i],a=pts[i-1]
    const g=clamp((t-(i%4)*.058)*1.86)
    if(hero===1&&i<6){
      arcLight(ctx,focus,b,u*(.87+.28*(i%3)),['#8af9ff','#ffc7fe','#ffdb62'][i%3],w*1.27,g)
    }else if(hero===3||hero===8){
      const x=b.x+(hero===3?1:-1)*u*2.9*(1-g)
      const y=b.y-u*5*(1-g)
      const trail=u*clamp((1-f)*2)
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(hero===3?trail:-trail),y-trail*1.8)
      stroke(ctx,color,w*1.6);stroke(ctx,'#fff6d2',w*.59)
      if(hero===3)emblem(ctx,heroSigns[3],color,x,y,w*(i?2.8:4.7))
      else sparkle(ctx,x,y,w*3.8,'#fffda5')
    }else if(hero===0||hero===4){
      const y=b.y-u*1.36*(1-g)
      ctx.beginPath()
      ctx.moveTo(b.x-u*.52,y-u*.49);ctx.lineTo(b.x,y);ctx.lineTo(b.x+u*.52,y-u*.49)
      stroke(ctx,color,w*1.65);stroke(ctx,'#fff6c1',w*.52)
    }else if(hero===2||hero===7){
      const x=b.x+Math.sin(i+t*6)*u*.43,y=b.y-u*(.42+t*1.61)
      if(hero===7)emblem(ctx,heroSigns[7],color,x,y,w*2.95)
      else{
        ctx.beginPath();ctx.moveTo(x,y)
        ctx.quadraticCurveTo(x-.49*u,y-u,x-.2*u,y-u*.83)
        ctx.quadraticCurveTo(x+.57*u,y-u*.31,x,y)
        ctx.fillStyle='#fffce3';ctx.fill();stroke(ctx,color,w*.6)
      }
    }else if(hero===5||hero===6){
      emblem(ctx,heroSigns[hero],color,b.x,b.y-u*rise*.9,w*(2.9+rise))
    }else if(hero===10&&a){
      arcLight(ctx,a,b,u*.7,color,w*1.41,f)
    }
  }
}

function towerMagic(ctx,v,q,pts,o,focus,t,w){
  const {type,color}=q,u=v.unit
  const rise=Math.sin(Math.PI*t)
  if(type===1){
    // Papirstykkerne stiger, vender i luften og daler mellem figurerne.
    const colors=['#ff5757','#ffdb4b','#73ffec','#ad80ff','#fff']
    for(let i=0;i<32;i++){
      const b=pts[i%pts.length]||o
      const x=b.x+u*(.87+i%5*.35)*Math.sin(i*2.41)*t
      const y=b.y+u*(4.9*t*t-(4+i%6*.81)*t)
      ctx.save();ctx.translate(x,y);ctx.rotate(i+(i%2?7:-9)*t)
      ctx.fillStyle=colors[i%colors.length]
      ctx.fillRect(-w,-w*.5,2*w,w*(.45+Math.abs(Math.cos(i+t*9))))
      ctx.restore()
    }
  }else if(type===6){
    for(const side of [-1,1]){
      const b={x:focus.x+u*2.2*side*rise,y:focus.y-u*(.42+t*2.7)}
      arcLight(ctx,focus,b,u*rise,'#ff9337',w*1.56,t)
      sparkle(ctx,b.x,b.y,w*3.64,'#fff6ba')
    }
  }else if(type===8){
    for(let i=0;i<4;i++){
      const a=(i%2)*Math.PI+t*7
      const r=u*(1.31+2.55*t+i*.34)
      oval(ctx,{x:o.x,y:o.y-u*i*.58},r,.33,color,w*1.6,a,a+3.45)
      oval(ctx,{x:o.x,y:o.y-u*i*.58},r,.33,'#f1ffff',w*.58,a,a+3.45)
    }
  }
  for(let i=0;i<pts.length;i++){
    const b=pts[i],f=clamp((t-.046*(i%6))*1.84)
    switch(type){
      case 0:
      case 4:
        arcLight(ctx,focus,b,u*(type===4?1.13:.4),color,w,f)
        break
      case 2:
      case 7:
        emblem(ctx,towerSigns[type],color,b.x,b.y-u*(1-.5*f),w*(2.82+rise))
        break
      case 3:{
        const a=pts[i-1]||focus
        const bend=u*(.85+.36*Math.sin(i+6*t))
        arcLight(ctx,a,b,bend,color,w*1.42,f)
        arcLight(ctx,a,b,bend+u*.68,'#58ffd6',w,f)
        break
      }
      case 9:
        arcLight(ctx,focus,b,0,color,w*1.6,f)
        break
      case 10:
      case 11:{
        const x=focus.x+(b.x-focus.x)*f,y=focus.y+(b.y-focus.y)*f-u*2.2*Math.sin(f*Math.PI)
        emblem(ctx,towerSigns[type],color,x,y-u*f*.48,w*(3.25+rise))
        break
      }
      case 5:{
        const x=b.x+u*Math.sin(i+t*3)*.4,y=b.y-u*(.4+3.61*(1-f))
        ctx.save();ctx.translate(x,y);ctx.scale(.27+.73*Math.abs(Math.cos(9*t+i)),1)
        emblem(ctx,towerSigns[5],color,0,0,w*3.72)
        ctx.restore()
        break
      }
    }
  }
}

function amber(ctx,x,y,r){
  const light=ctx.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,'#ffffe8');light.addColorStop(.18,'#ffef7a')
  light.addColorStop(.46,'#ffac1fa6');light.addColorStop(1,'#fa702200')
  ctx.fillStyle=light
  ctx.fillRect(x-r,y-r,r*2,r*2)
}
function dragonTrail(ctx,v,tail,dt){
  const d=v.pieces?.dragon,u=v.unit
  const tip=v.game.dragon&&d?.visible&&d.tailWorld
  for(const p of tail)p.age+=dt
  while(tail.length&&tail[0].age>.34)tail.shift()
  if(tip){
    const prev=tail.at(-1)
    if(prev&&Math.hypot(prev.x-tip.x,prev.z-tip.z)>5)tail.length=0
    if(!tail.length||prev.age>=.019){
      tail.push({x:tip.x,y:tip.y,z:tip.z,age:0})
    }
  }
  ctx.save()
  ctx.lineCap='round'
  let a
  for(const p of tail){
    const b=v.project(p.x,p.y,p.z)
    const age=p.age/.34
    ctx.globalAlpha=1-age
    if(a){
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y)
      stroke(ctx,'#ff822d',u*.226*(1-age))
      stroke(ctx,'#ffef90',u*.101*(1-age))
    }
    const sign=Math.sin(p.x*3.18+p.z*1.17)
    if(age>.08)sparkle(ctx,b.x+sign*u*age*.7,b.y+u*age*age,u*(.12+.09*Math.abs(sign))*(1-age),'#fff4a8')
    a=b
  }
  ctx.restore()
  if(tip){
    const b=v.project(tip.x,tip.y,tip.z)
    amber(ctx,b.x,b.y,u*.68)
    sparkle(ctx,b.x,b.y,u*.34,'#fffcd6')
  }
}
function dragonLight(ctx,v,q,t){
  if(!q.spots.length)return
  const u=v.unit,d=v.pieces?.dragon
  // Både snude og hale følger den animerede 3D-model. Lysglimtet slipper
  // snuden efter 0,13 s, så det ikke trækkes gennem hele billedet ved 3×.
  if(t<.28&&v.game.dragon&&d?.visible){
    const {x,y,z}=d.snoutWorld
    q.from={x,y,z}
  }
  const a=v.project(q.from.x,q.from.y,q.from.z)
  const aim=q.spots[0],b=projectTarget(v,aim,.77)
  const end=clamp(.19+t*3.69),start=clamp((t-.28)*1.8)
  const dx=b.x-a.x,dy=b.y-a.y
  const x=a.x+dx*end,y=a.y+dy*end
  const w=Math.max(1.7,u*.16)
  if(start<end){
    ctx.beginPath()
    ctx.moveTo(a.x+dx*start,a.y+dy*start)
    ctx.lineTo(x,y)
    stroke(ctx,'#f86a12ba',w*3.4)
    stroke(ctx,'#ffbe26',w*1.83)
    stroke(ctx,'#fffee0',w*.86)
    amber(ctx,x,y,u*.71)
    for(let i=0;i<7;i++){
      const s=start+(end-start)*i/7
      sparkle(ctx,a.x+dx*s+Math.sin(i*2.43+t*8)*w*1.55,a.y+dy*s,w*.98,'#ffed97')
    }
  }
  if(t>.18){
    const age=(t-.18)/.82
    ripple(ctx,v,projectTarget(v,aim,.2),q.radius||1.7,age,'#ff982d')
    for(let i=0;i<9;i++){
      const x=b.x+u*Math.cos(i*2.4)*age*1.4
      const y=b.y+u*age*(2.4*age-1.6-(i%3)*.87)
      sparkle(ctx,x,y,w*1.74,i%2?'#ff9b20':'#fffca4')
    }
  }
}
