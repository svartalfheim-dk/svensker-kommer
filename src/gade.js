import * as T from 'three'
import {plane} from './field.js'
import './gade.css'
import {StreetEffects} from './gade-fx.js'
import {marchPosition} from './formation.js'

const guard=`<svg viewBox="0 0 36 52" aria-hidden="true" fill="#192638" stroke="#111a2a" stroke-width="2" stroke-linejoin="round">
<path d="M10 34h16l2 15H20l-2-9-2 9H8z"/>
<path fill="#ed3442" d="M10 21h16l7 12-5 3-4-7 1 9H11l1-9-4 7-5-3z"/>
<path stroke="ivory" stroke-width="3" d="m12 23 12 11M24 23 12 34m-1 0h14"/>
<rect fill="#ffca91" x="10" y="12" width="16" height="13" rx="6"/>
<path d="M15 18v2m6-2v2M8 16Q4 1 18 2q14-1 10 14Z"/>
<path stroke="#ffda75" d="M9 14h18m-9-6v5"/></svg>`

export class Gade{
  constructor(app){
    this.app=app
    this.effects=new StreetEffects()
    this.fog=new T.Fog('#f7ecd5',18,58)
    this.sky=new T.Color('#a3dbfb')
    this.cam=new T.PerspectiveCamera(70,1,.04,110)
    const button=this.button=document.createElement('button')
    button.id='guard'
    button.className='square plate'
    button.title='Gadeblik · Træk garderen ud på banen'
    button.setAttribute('aria-label',button.title)
    button.innerHTML=guard
    document.querySelector('#camera').append(button)
    const layer=this.layer=document.createElement('section')
    layer.id='street'
    layer.hidden=true
    layer.innerHTML=`<div id="visitor" hidden>${guard}</div>
      <div class="plate street-title"><strong></strong><span></span></div>
      <div class="street-actions"><button class="plate" id="relocate">Nyt sted</button>
      <button class="plate" id="return-map">Tilbage til banen</button></div>`
    document.querySelector('#spil').append(layer)
    this.marker=layer.querySelector('#visitor')
    this.back=layer.querySelector('#return-map')
    this.again=layer.querySelector('#relocate')
    this.back.onclick=()=>this.exit()
    this.again.onclick=()=>this.pick()
    button.onclick=()=>{if(!this.active)this.pick()}
    button.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      e.preventDefault()
      this.pick()
      this.start(e,true)
    }
    layer.onpointerdown=e=>{
      if(e.isPrimary&&e.button===0&&!e.target.closest('button'))this.start(e,false)
    }
    layer.onpointermove=e=>this.move(e)
    layer.onpointerup=e=>{
      if(e.pointerId!==this.drag?.id)return
      const {fromButton,moved}=this.drag
      this.drag=null
      this.marker.hidden=true
      if(!this.looking&&(!fromButton||moved))this.drop(e.clientX,e.clientY)
    }
    layer.onlostpointercapture=e=>{
      if(e.pointerId!==this.drag?.id)return
      const cancel=this.drag.fromButton
      this.drag=null
      this.marker.hidden=true
      if(cancel)this.exit()
    }
    layer.oncontextmenu=e=>e.preventDefault()
  }
  pick(){
    const {app,layer}=this
    if(this.looking)app.view.draw(app.clock)
    if(app.hud.inspecting)app.hud.cancel()
    this.active=true
    this.looking=false
    app.soundScene()
    document.querySelector('#hud').inert=true
    document.querySelector('#points').inert=true
    layer.hidden=false
    layer.classList.remove('looking')
    layer.querySelector('strong').textContent=app.game.map.name
    this.hint('Vælg et sted på banen')
    this.again.hidden=true
    this.back.textContent='Annullér'
    this.back.focus({preventScroll:true})
  }
  hint(text){this.layer.querySelector('span').textContent=text}
  start(e,fromButton){
    this.layer.setPointerCapture(e.pointerId)
    this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,fromButton}
  }
  move(e){
    const d=this.drag
    if(e.pointerId!==d?.id)return
    const x=e.clientX,y=e.clientY
    if(this.looking){
      const scale=1.8/Math.min(this.app.view.w,this.app.view.h)
      this.turn((x-d.x)*scale,(y-d.y)*scale)
      d.x=x;d.y=y
    }else if(d.moved||Math.hypot(x-d.x,y-d.y)>5){
      d.moved=true
      this.marker.hidden=false
      this.marker.style.transform=`translate(${x}px,${y}px)`
    }
  }
  drop(sx,sy){
    const {view:v,game:g}=this.app
    const {x,z}=plane(v).ground(sx,sy)
    const p=g.terrain.landing(x,z,v.angle,v.pitch)
    if(!p){this.hint('Vælg et sted tættere på byen');return}
    const [tx,,tz]=g.map.focus?.[0]??[[0,4,-7.76],[0,2,0],[0,3,-13.1]][g.index]
    this.cam.position.set(p.x,p.y+1.36,p.z)
    this.cam.rotation.set(p.y>2?-.32:.24,Math.atan2(p.x-tx,p.z-tz),0,'YXZ')
    // Face the nearest opponent outside the camera once. The player owns the
    // direction after landing, even when that opponent disappears.
    let nearest=Infinity
    for(const e of g.enemies){
      const m=marchPosition(e),d=Math.hypot(m.x-p.x,m.z-p.z)
      if(d<1.1||d>=nearest)continue
      nearest=d
      this.cam.lookAt(m.x,.98,m.z)
    }
    this.app.fx.ctx.clearRect(0,0,v.w,v.h)
    this.lives=null
    this.looking=true
    this.layer.classList.add('looking')
    this.again.hidden=false
    this.back.textContent='Tilbage til banen'
    this.hint('Træk for at kigge rundt')
    this.draw()
  }
  turn(dx,dy){
    const r=this.cam.rotation
    r.y+=dx
    r.x=T.MathUtils.clamp(r.x+dy,-1.52,1.52)
    if(this.app.stopped&&!this.frame)this.frame=requestAnimationFrame(()=>{this.frame=0;this.draw()})
  }
  key(e){
    if(e.key==='Escape'){e.preventDefault();this.exit();return}
    if(!this.looking||!e.key.startsWith('Arrow'))return
    e.preventDefault()
    this.turn(({ArrowLeft:1,ArrowRight:-1}[e.key]||0)*.12,({ArrowUp:1,ArrowDown:-1}[e.key]||0)*.1)
  }
  draw(){
    if(!this.looking)return
    const {view:v}=this.app,c=this.cam,r=v.renderer
    c.aspect=v.w/v.h
    c.fov=T.MathUtils.clamp(82-12*c.aspect,56,78)
    c.updateProjectionMatrix()
    const g=this.app.game
    if(g.state==='running'&&this.lives!==g.lives){
      this.lives=g.lives
      this.hint('Bølge '+g.wave+' · '+g.lives+' liv · Træk for at kigge rundt')
    }
    c.updateMatrixWorld()
    v.k.base.update()
    v.pieces.draw(this.app.clock,c,v.unit)
    // The cached city and its depth buffer belong to the overhead camera.
    // Draw both layers directly while looking around, leaving that cache intact.
    const {fog,background}=v.map
    v.map.fog=this.fog
    v.map.background=this.sky
    r.autoClear=true
    r.render(v.map,c)
    v.map.fog=fog
    v.map.background=background
    r.autoClear=false
    r.render(v.live,c)
    this.effects.draw(r,c,this.app.fx.items)
  }
  exit(){
    this.active=this.looking=false
    this.drag=null
    this.marker.hidden=this.layer.hidden=true
    this.app.view.draw(this.app.clock)
    this.app.soundScene()
    document.querySelector('#hud').inert=false
    document.querySelector('#points').inert=false
    this.button.focus({preventScroll:true})
  }
}
