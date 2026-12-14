import {footprint} from './placement.js'
import {towerArt} from './abilities.js'
import {portrait} from './collection.js'

// The same ground-plane transform projects the buildable mask and maps
// pointer coordinates back to the game, including after zoom, pan or orbit.
export function plane(view){
  const origin=view.project(0,0,0),x=view.project(1,0,0),z=view.project(0,0,1)
  const a=x.x-origin.x,b=x.y-origin.y,c=z.x-origin.x,d=z.y-origin.y
  const det=a*d-b*c
  return {
    project(ctx,ratio){ctx.setTransform(a*ratio,b*ratio,c*ratio,d*ratio,origin.x*ratio,origin.y*ratio)},
    ground(sx,sy){
      const u=sx-origin.x,v=sy-origin.y
      return {x:(u*d-v*c)/det,z:(v*a-u*b)/det}
    }
  }
}

export class Field{
  constructor(hud){
    this.h=hud
    this.canvas=document.getElementById('field')
    this.pin=document.getElementById('ghost')
  }
  get active(){return !this.h.g.practice&&(this.h.placing||this.h.picked>=0)}
  get type(){return this.h.placing?-1:this.h.picked}
  layout(){
    const h=this.h,v=h.app.view
    // Floating tower panels follow map coordinates. Clamp only these panels,
    // leaving the placement canvas aligned to the full-bleed WebGL surface.
    const tools=document.getElementById('tools')
    if(!tools.hidden&&!h.g.practice){
      const s=v.safe
      if(s.left||s.right)tools.style.left=Math.max(s.left+8,Math.min(tools.offsetLeft,v.w-s.right-tools.offsetWidth-8))+'px'
      if(s.top||s.bottom||v.h<innerHeight)tools.style.top=Math.max(s.top+8,Math.min(tools.offsetTop,v.h-s.bottom-tools.offsetHeight-8))+'px'
    }
    this.plane=plane(v)
    this.visible=h.g.terrain.sight(v.angle,v.pitch)
    this.canvas.hidden=!this.active
    if(!this.active){this.cursor=this.pointer=null;return}
    const ratio=Math.min(2,devicePixelRatio)
    const canvas=this.canvas,ctx=canvas.getContext('2d')
    const w=Math.round(v.w*ratio),height=Math.round(v.h*ratio)
    if(canvas.width!==w||canvas.height!==height){canvas.width=w;canvas.height=height}
    else {ctx.resetTransform();ctx.clearRect(0,0,w,height)}
    this.plane.project(ctx,ratio)
    // Each square marks possible centres, with clearance for the entire base.
    // Group adjacent cells into a single path so zoomed-out views stay clean.
    const areas=new Path2D(),dots=new Path2D(),type=this.type
    for(let z=-30.5;z<=30.5;z+=.5){
      let start=null
      for(let x=-30.5;x<=31;x+=.5){
        if(x<31&&h.g.site(x,z,type).ok&&this.visible(x,z)){
          start??=x
          if(Number.isInteger(x)&&Number.isInteger(z))dots.rect(x-.045,z-.045,.09,.09)
        }else if(start!==null){
          areas.rect(start-.25,z-.25,x-start,.5)
          start=null
        }
      }
    }
    ctx.fillStyle='rgba(12,245,190,.33)';ctx.fill(areas)
    ctx.fillStyle='rgba(235,255,225,.72)';ctx.fill(dots)
    if(this.pointer)this.cursor=this.sample(...this.pointer,type)
  }
  sample(sx,sy,type){
    const {x,z}=this.plane.ground(sx,sy),p=this.h.g.site(x,z,type)
    if(p.ok&&!this.visible(p.x,p.z)){
      p.ok=false;p.reason='Vælg en synlig flade.'
    }
    return p
  }
  move(x,y){
    if(!this.active)return
    this.pointer=[x,y]
    const p=this.sample(x,y,this.type)
    if(p.x===this.cursor?.x&&p.z===this.cursor?.z)return
    this.cursor=p
    this.h.range()
  }
  leave(){
    if(!this.cursor)return
    this.cursor=this.pointer=null
    this.h.range()
  }
  click(x,y){
    const h=this.h
    if(this.active){
      const p=this.sample(x,y,this.type)
      if(!p.ok){this.move(x,y);h.toast(p.reason,1350);return}
      h.commit(p,this.type)
      return
    }
    if(h.g.practice||h.deckOpen||h.spot>=0){h.cancel();return}
    const p=this.sample(x,y,0)
    if(!p.ok)return
    h.toggleMenu(p)
  }
  preview(){
    const h=this.h,el=this.pin,v=h.app.view
    const type=this.active?this.type:h.cardHover
    const p=h.pending?(type<0?h.pending:h.g.site(h.pending.x,h.pending.z,type)):this.cursor
    el.hidden=!p||h.hover!==-1
    if(el.hidden)return null
    const c=v.project(p.x,.07,p.z),size=footprint(type)*v.unit*2
    el.style.cssText=`left:${c.x}px;top:${c.y}px;width:${size}px;height:${size*Math.sin(v.pitch)}px;--piece:${Math.max(31,Math.min(96,size*.9))}px`
    el.classList.toggle('blocked',!p.ok)
    const label=!p.ok?p.reason:''
    const id=[type,h.g.hero,!!h.pending,label].join()
    if(this.id!==id){
      const face=type>=0?towerArt(type):h.pending?'':portrait(h.g.hero)
      el.innerHTML=label?'<b>'+label+'</b>':face
      this.id=id
    }
    if(label){
      const b=el.firstElementChild,half=b.offsetWidth/2+6
      b.style.marginLeft=(Math.max(half,Math.min(v.w-half,c.x))-c.x)+'px'
    }
    return p.ok?p:null
  }
}
