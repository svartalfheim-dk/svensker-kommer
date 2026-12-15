import * as T from 'three'
import {towers} from './game.js'
import {marchPosition} from './formation.js'

// Reuse the battle's effect timeline. World-space sparks share the depth
// buffer with the street, so a wall can hide a hit behind it.
export class StreetEffects{
  constructor(){
    const geometry=new T.BufferGeometry()
    const attr=(name,size)=>{
      const a=new T.BufferAttribute(new Float32Array(4096*size),size)
      geometry.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
      return a
    }
    this.pos=attr('position',3)
    this.tint=attr('tint',3)
    this.size=attr('diameter',1)
    this.scale={value:1}
    const material=new T.ShaderMaterial({
      uniforms:{scale:this.scale},transparent:true,depthWrite:false,
      vertexShader:`
        uniform float scale;
        attribute float diameter;
        attribute vec3 tint;
        varying vec3 hue;
        void main(){
          hue=tint;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          gl_PointSize=clamp(scale*diameter/max(.1,gl_Position.w),1.,96.);
        }`,
      fragmentShader:`
        varying vec3 hue;
        void main(){
          float r=length(gl_PointCoord-.5);
          gl_FragColor=vec4(mix(vec3(1.),hue,smoothstep(.04,.22,r)),1.-smoothstep(.24,.5,r));
          #include <colorspace_fragment>
        }`
    })
    this.points=new T.Points(geometry,material)
    this.points.frustumCulled=false
    this.color=new T.Color()
  }
  draw(renderer,cam,items){
    let n=0
    const dot=(x,y,z,size)=>{
      if(n>=this.pos.count||size<=0)return
      this.pos.setXYZ(n,x,y,z)
      this.tint.setXYZ(n,this.color.r,this.color.g,this.color.b)
      this.size.setX(n++,size)
    }
    const burst=(p,t)=>{
      for(let i=0;i<14;i++){
        const angle=i*2.4,r=t*(.6+i%4*.19)
        dot(p.x+r*Math.cos(angle),.84+t*(i%5*.57-1.1*t),p.z+r*Math.sin(angle),.19*(1-t))
      }
    }
    for(const q of items){
      const t=q.t/q.life
      if(t>=1)continue
      if(q.name==='shot'){
        this.color.set(towers[q.type].color)
        let a=q.from
        for(const b of q.to){
          if(q.type===10){
            // Damp over gæsterne ved pølsevognen.
            for(let i=0;i<9;i++){
              const rise=i/9+t
              dot(b.x+.14*Math.sin(i+5*t),b.y+rise,b.z+.13*Math.cos(i),.24*(1-t))
            }
            continue
          }
          if(q.type===9&&b!==q.to[0]){burst(b,t);continue}
          const beam=q.type===3||q.type===6||q.type===9
          const f=Math.min(1,t*1.65)
          const steps=beam?72:12
          for(let i=0;i<=steps;i++){
            const u=beam?i/steps:Math.max(0,f-.016*i)
            const rise=q.type===11?1.25*Math.sin(u*Math.PI):q.type===1?1.52*Math.sin(u*Math.PI):q.type===3?.09*Math.sin(i*.65):0
            dot(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u+rise,a.z+(b.z-a.z)*u,
              (1-t)*(beam?.14:.29*(1-i/13)))
          }
          if(q.type===11&&f<1){
            const x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f+1.25*Math.sin(f*Math.PI),z=a.z+(b.z-a.z)*f
            for(let i=0;i<24;i++){
              const angle=i*Math.PI/12
              dot(x+.21*Math.sin(angle),y+.11*Math.sin(2*angle),z+.14*Math.sin(angle),.1)
            }
          }
          if(beam||f===1)burst(b,beam?t:(t-.606)/.394)
          if(q.type===3)a=b
        }
      }else if(q.name==='coin'){
        this.color.set('#ffba23')
        burst(q,t)
      }else if(q.name==='freeze'||q.spell){
        this.color.set(q.color||'#66daff')
        if(q.spots)for(const e of q.spots)burst(marchPosition(e),t)
        const p=q.from||q,r=t*(q.r||q.radius||0)
        if(r)for(let i=0;i<96;i++){
          const a=i*Math.PI/48
          dot(p.x+r*Math.cos(a),.22,p.z+r*Math.sin(a),.23*(1-t))
        }
      }
    }
    if(!n)return
    this.scale.value=renderer.domElement.height*.5*cam.projectionMatrix.elements[5]
    for(const a of [this.pos,this.tint,this.size])a.needsUpdate=true
    this.points.geometry.setDrawRange(0,n)
    renderer.render(this.points,cam)
  }
}
