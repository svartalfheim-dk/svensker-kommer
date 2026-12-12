import {towers,powers} from './game.js'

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
      const spots=d.affected
      puff({name,hero:d.hero,spots:spots.map(o=>({x:o.x,z:o.z,y:(o.y||0)+1.2}))},.91)
    }
    if(name==='quip')puff({name,actor:d},1.95)
    if(name==='coin'||name==='build'||name==='sell')puff({name,x:d.x,y:d.y||.25,z:d.z,text:name==='coin'?'+'+d.stats.bounty:''},.74)
    if(name==='shot'){
      let {p,hit,first}=d
      const type=p.tower.type
      const from={x:p.x,y:p.y+[1.8,1.86,2.38,3.23,0,0,2.4,1.88,2.1][type],z:p.z}
      if(type===2)puff({name:'freeze',...from,r:p.tower.stats.range},.6)
      else puff({name:'shot',from,to:(type===3||type===8?hit:[first]).map(e=>({x:e.x,y:.82,z:e.z})),type},[.23,.43,.42,.29,0,0,.32,.54,.52][type])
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
          if(q.type===6){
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
  }
}
