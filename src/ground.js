import * as T from 'three'
import {PI,TAU,sin,cos,random,canvas,texture,shapeOf,stone,gold,ink} from './kit.js'

export const star=[]
for(let j=0;j<5;j++)for(let [da,r] of [[-.50,14.7],[-.30,16.3],[-.28,19.5],[0,23.3],[.28,19.5],[.30,16.3],[.50,14.7]]){
  const a=TAU*j/5+da
  star.push([sin(a)*r,-cos(a)*r*.77])
}
const quay=[[-17.85,-23.15],[-17.85,-4.88],[-16.4,2.78],[-16.4,6.62],[-16.4,8.35],[-13.65,11.85],[-9.5,13.8],[13.2,13.8],[17.75,10.65],[18.4,7],[18.4,-1],[24,-1],[24,-23.2]]
// Interrupt the raised grass and the stone lip where the two bridges meet the island.
function cutAtGates(x,z,u,v){
  if(Math.abs(x)<12||Math.abs(u)<12)return [[x,z,u,v]]
  const out=[], at=t=>x+(u-x)*(t-z)/(v-z)
  if(z>v)return cutAtGates(u,v,x,z).map(([a,b,c,d])=>[c,d,a,b])
  if(v<=-1.11||z>=1.97)return [[x,z,u,v]]
  if(z< -1.11)out.push([x,z,at(-1.11),-1.11])
  if(v>1.97)out.push([at(1.97),1.97,u,v])
  return out
}
function trace(ctx,pts,close=true){
  ctx.beginPath()
  pts.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z))
  if(close)ctx.closePath()
}
function pattern(ctx,seed,col,size,height,noise){
  let r=random(seed),a=canvas(512),s=512/size,h=512/height
  a.fillStyle=col[0];a.fillRect(0,0,512,512)
  for(let j=0;j<height;j++)for(let i=-1;i<size;i++){
    const x=(i+j%2*.5)*s,z=j*h
    a.fillStyle=col[1+Math.floor(r()*(col.length-1))]
    a.beginPath();a.roundRect(x+1,z+1,s-1.6,h-1.6,Math.min(3,s*.2));a.fill()
    a.fillStyle='#fffbda47';a.fillRect(x+2,z+1,s-3,1.3)
  }
  const pixels=a.getImageData(0,0,512,512)
  for(let i=0;i<pixels.data.length;i+=4){
    let n=(r()-.5)*noise
    for(let j=0;j<3;j++)pixels.data[i+j]+=n
  }
  a.putImageData(pixels,0,0)
  const p=ctx.createPattern(a.canvas,'repeat')
  p.setTransform(new DOMMatrix().scale(1/72))
  return p
}
function grass(ctx){
  const a=canvas(512),r=random(16)
  a.fillStyle='#85b649';a.fillRect(0,0,512,512)
  for(let i=0;i<27000;i++){
    let x=r()*512,y=r()*512
    a.fillStyle=r()<.5?'#43883b26':'#d6ec592d'
    a.beginPath();a.ellipse(x,y,1+r()*3,1+r()*4,1,0,TAU);a.fill()
  }
  for(let i=0;i<350;i++){
    a.fillStyle=r()<.5?'#3454270e':'#ffe46114'
    a.beginPath();a.ellipse(r()*512,r()*512,r()*35,r()*35,1,0,TAU);a.fill()
  }
  const pat=ctx.createPattern(a.canvas,'repeat')
  pat.setTransform(new DOMMatrix().scale(1/55))
  return pat
}
function surface(k,points,hue,top=.0,base=-1.24){
  const geo=new T.ExtrudeGeometry(shapeOf(points),{depth:top-base,bevelEnabled:false})
  geo.rotateX(-PI/2);geo.translate(0,base,0)
  const obj=new T.Mesh(geo,new T.MeshLambertMaterial({color:hue}))
  obj.receiveShadow=obj.castShadow=true;k.add(obj)
}
export function shadow(k,x,z,w,d,opacity=.56){
  const ctx=k.ground
  ctx.save();ctx.translate(x,z);ctx.scale(w,d)
  const g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(49,31,18,'+opacity+')');g.addColorStop(.5,'rgba(39,26,17,'+opacity*.67+')')
  g.addColorStop(1,'#111a1600')
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
export function pavement(k,game){
  const ctx=k.ground=canvas(3072),{index:id,route}=game
  ctx.scale(48,48);ctx.translate(32,32)
  k.water=canvas(1536);const sea=k.water
  sea.scale(24,24);sea.translate(32,32)
  const r=random(71)
  const cobble=pattern(ctx,14,['#90877b','#b8b2a1','#c4b8a4','#cfc4b0','#cbc1ae','#beb5a4','#c9bea9'],24,32,14)
  const road=pattern(ctx,15,['#b89c73','#f2d89e','#e8c994','#e8c38b','#e6c690','#f5d9a2','#f4d59e'],17,22,12)
  const lawn=grass(ctx)
  ctx.fillStyle=cobble;ctx.fillRect(-32,-32,64,64)
  const area=(x,z,w,d,rad=1.1)=>{
    ctx.beginPath();ctx.roundRect(x,z,w,d,rad)
    ctx.lineWidth=.01;ctx.strokeStyle='#8d7965';ctx.stroke()
    ctx.lineWidth=.01;ctx.strokeStyle='#f8e4bc';ctx.stroke()
    ctx.fillStyle=lawn;ctx.fill()
  }
  let outline
  if(id===0){
    outline=quay
    area(-16,-4.55,18,16.17,2.38)
    area(-10.6,1.8,27.6,11.53,2.3)
    area(3.2,-4.3,14.6,15,1.85)
    area(-8,-3.9,14,10.7)
    ctx.fillStyle=cobble;ctx.fillRect(-2.77,-7,5.54,8.3)
    ctx.beginPath();ctx.arc(1.03,4.05,2.31,0,TAU)
    ctx.fill();ctx.strokeStyle='#fcdfab';ctx.lineWidth=.21;ctx.stroke()
    for(let [x,z,w,d] of [[0,-4,19,1.95],[-14,-3.7,4,1.2],[15,-4,5,1.7]])shadow(k,x,z,w,d)
    surface(k,outline,'#847861',-.05)
    surface(k,[[-44,-38],[-22.4,-38],[-22.4,34],[-44,34]],'#ab9780',-.045)
    surface(k,[[-29,19.65],[45,19.65],[45,34],[-29,34]],'#938473',-.045)
    surface(k,[[24,-3],[40,-3],[40,29],[24,29]],'#b2a18c',-.05)
    k.box('#ad9b78',-19.4,-.54,4.7,6.11,.98,3.87)
    k.box('#b5a689',18,-.55,15,3.9,1,12,-.21)
  }else if(id===1){
    for(let s of [-1,1])for(let t of [-1,1])area(s*17-6,t*17-6,12,12)
    for(let i=0;i<=6;i++){
      const radius=1.5+1.9*i
      trace(ctx,Array.from({length:8},(_,j)=>[cos(PI*(j+.5)/4)*radius,sin(PI*(j+.5)/4)*radius]))
      ctx.strokeStyle='#897769';ctx.lineWidth=.15;ctx.stroke();ctx.strokeStyle='#f2e4c9';ctx.lineWidth=.065;ctx.stroke()
    }
    ctx.lineWidth=.09
    for(let i=0;i<16;i++){
      trace(ctx,[[0,0],[cos(i*PI/8)*16,sin(i*PI/8)*16]],false);ctx.stroke()
    }
    k.box('#c1b19b',0,-.55,0,96,.98,96)
  }else if(id>=3){
    ctx.fillStyle=lawn;ctx.fillRect(-32,-32,64,64)
    ctx.save()
    game.map.paint(ctx,cobble,lawn,road)
    ctx.restore()
    k.box('#677054',0,-.55,0,63.96,1,63.96)
  }else{
    outline=star
    ctx.fillStyle=lawn;ctx.fillRect(-32,-32,64,64)
    ctx.fillStyle=cobble;ctx.fillRect(-8.1,-7.42,16.2,14.71)
    ctx.fillRect(11.45,-.78,4.14,2.36)
    surface(k,outline,'#739737',-.07)
    berm(k,.927,.965,.02,.51,'#85b545')
    berm(k,.965,.977,.51,.51,'#abb960')
    berm(k,.977,1,.51,.01,'#517e31')
    berm(k,1.255,1.31,-.82,-.006,'#548330')
    k.box('#7e6a51',-19.3,-.54,.4,12.5,.98,3.56)
  }
  // Keep the square and the grass before applying the gameplay route.
  const clean=canvas(1536)
  clean.drawImage(ctx.canvas,0,0,1536,1536)
  const a=ctx
  a.lineJoin=a.lineCap='round'
  trace(a,route.line,false)
  for(let [color,line] of [['#46382238',3.24],['#776a55',2.92],['#f5e1b5',2.77],['#baa17d',2.43],[road,2.28]]){
    a.strokeStyle=color;a.lineWidth=line;a.stroke()
  }
  for(let d=0;d<route.length-.39;d+=.42){
    const {x,z,rot}=route.at(d)
    a.save();a.translate(x,z);a.rotate(-rot);a.fillStyle='#8a78589e'
    for(let s of [-1,1])a.fillRect(s*1.29-.085,0,.18,.035)
    a.restore()
  }
  for(let d=1.2;d<route.length-.77;d+=.9){
    const {x,z,rot}=route.at(d)
    a.save();a.translate(x,z);a.rotate(-rot)
    a.beginPath();a.roundRect(-.06,-.21,.12,.42,.056)
    a.fillStyle='#ad742b91';a.fill();a.restore()
  }
  for(let d=7.21;d<route.length-.6;d+=6.3){
    const {x,z,rot}=route.at(d)
    a.save();a.translate(x,z);a.rotate(-rot)
    for(let t=0;t<2;t++){
      trace(a,[[-.47,-.25],[0,.05],[.47,-.25],[.47,.05],[0,.4],[-.47,.05]])
      a.strokeStyle='#aa640e';a.lineWidth=.095;a.stroke()
      a.fillStyle='#fff5bf';a.fill()
      a.translate(0,.43)
    }
    a.restore()
  }
  if(outline){
    const reg=new Path2D()
    function polygon(points){points.forEach(([x,z],j)=>j?reg.lineTo(x,z):reg.moveTo(x,z));reg.closePath()}
    polygon(outline)
    if(!id){reg.rect(-32,-32,9.6,64);reg.rect(-32,19.65,64,12.35);reg.rect(24,-32,8,64);reg.rect(-22.5,2.78,6.2,3.84)}
    else{
      reg.rect(-32,-32,64,64);polygon(star.map(([x,z])=>[x*1.29,z*1.29]).reverse())
      reg.rect(-25.5,-1.35,13,3.5)
    }
    if(!id)reg.rect(-32,-32,64,8.85)
    ctx.save();ctx.globalCompositeOperation='destination-in';ctx.fillStyle='#fff';ctx.fill(reg);ctx.restore()
    // Limit subsequent baked contact shadows to the island surface.
    ctx.clip(reg)
    const waterGradient=sea.createLinearGradient(-22,-7,3,22)
    waterGradient.addColorStop(0,'#30889b');waterGradient.addColorStop(.56,'#31a4b7');waterGradient.addColorStop(1,'#16899d')
    sea.fillStyle=waterGradient;sea.fillRect(-32,-32,64,64)
    sea.lineJoin='round'
    for(let [w,c] of [[6,'#17496533'],[3.4,'#0e455944'],[2,'#11335244'],[.46,'#91e4df99']]){
      sea.lineWidth=w;sea.strokeStyle=c;sea.stroke(reg)
    }
    for(let j=0;j<8500;j++){
      sea.fillStyle=r()<.6?'#95f6e535':'#00466622'
      const x=r()*64-32,z=r()*64-32
      sea.beginPath();sea.ellipse(x,z,.11+r()*.48,.018+r()*.072,.23,0,TAU);sea.fill()
    }
    for(let i=0;i<outline.length;i++){
      const [x,z]=outline[i], [u,v]=outline[(i+1)%outline.length]
      const len=Math.hypot(u-x,v-z)
      if(!id&&i===2)continue
      for(const [a,b,c,d] of id?cutAtGates(x,z,u,v):[[x,z,u,v]])
        k.box(id?'#526f32':'#ebd4aa',(a+c)/2,.01,(b+d)/2,.28,.22,Math.hypot(a-c,b-d)+.1,Math.atan2(c-a,d-b))
      if(!id)for(let j=.1;j<len;j+=1.65){
        const X=x+(u-x)*j/len,Z=z+(v-z)*j/len
        if(X<-15.8&&Math.abs(Z-4.7)<2.1)continue
        k.tube(ink,X,.21,Z,.084,.44,.066);k.oval('#353c33',X,.45,Z,.096)
        k.tube('#664d37',X,-.54,Z,.175,.94,.175)
      }
    }
    k.panel(new T.MeshLambertMaterial({map:texture(sea)}),0,-.83,0,64,64,0,-PI/2)
  }
  clean.globalCompositeOperation='destination-in'
  clean.drawImage(ctx.canvas,0,0,1536,1536)
  k.cleanMap=texture(clean)
  k.routeMap=texture(ctx)
  k.surface=new T.MeshLambertMaterial({map:k.routeMap,alphaTest:.5})
  // Continue the coastline to the horizon on maps without a cutout mesh.
  const extent=id>=3?160:64
  if(extent>64)for(const tex of [k.routeMap,k.cleanMap]){
    tex.repeat.setScalar(extent/64)
    tex.offset.setScalar((1-extent/64)/2)
  }
  k.panel(k.surface,0,0,0,extent,extent,0,-PI/2)
  k.box(id===1?'#ccbfb1':'#62a039',0,-1.76,0,150,1,150)
}

// Strip of grass between two contour lines on the ramparts.
function berm(k,inner,outer,low,high,tint){
  const vertices=[]
  for(let i=0;i<star.length;i++){
    const edge=[...star[i],...star[(i+1)%star.length]]
    for(const [x,z,a,b] of inner>1?[edge]:cutAtGates(...edge)){
      const points=[[x*inner,low,z*inner],[x*outer,high,z*outer],[a*outer,high,b*outer],[a*inner,low,b*inner]]
      for(const j of [0,2,1,0,3,2])vertices.push(...points[j])
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:tint,side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true;k.add(mesh)
}
