import {Pieces} from './pieces.js'
import {framing} from './framing.js'
import {safeArea} from './touch.js'
import {Still} from './light.js'
import {slotsholmen,royalSquare,ramparts,outskirts,landscape} from './city.js'
import {drawVest} from './vest.js'
import {drawOest} from './oest.js'
import * as T from 'three'
import {kit,cos,sin,disposeScene} from './kit.js'
import {pavement} from './ground.js'
import {christiansborg,amalienborg,kastellet} from './buildings.js'

export class View{
  constructor(el,spire){
    this.el=el;this.spire=spire
    const r=this.renderer=new T.WebGLRenderer({antialias:!ANDROID_APP,alpha:false,powerPreference:'high-performance'})
    el.appendChild(r.domElement)
    r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false
    this.still=new Still(r);this.cam=new T.OrthographicCamera(-1,1,1,-1,.1,170)
    this.sun=new T.DirectionalLight('#ffe7c0',2.5)
    this.sun.position.set(-32,37,8);this.sun.castShadow=true
    const shadow=this.sun.shadow
    const shadowSize=ANDROID_APP?2048:3072
    shadow.mapSize.set(shadowSize,shadowSize)
    Object.assign(shadow.camera,{left:-33,right:33,bottom:-33,top:33,near:.1,far:90})
    shadow.normalBias=.026;shadow.bias=-.00015;shadow.radius=2
    this.sky=new T.HemisphereLight('#e7f2ff','#d4c6cf',1.61)
  }
  load(game){
    if(this.map){this.k.cleanMap.dispose();this.map.remove(this.sun,this.sky);disposeScene(this.map);disposeScene(this.k.base.scene);this.pieces.dispose()}
    this.game=game
    const scene=this.map=new T.Scene()
    scene.background=new T.Color('#bfe8ec')
    scene.fog=new T.Fog('#bddbe6',64,99)
    scene.add(this.sky,this.sun)
    const k=this.k=kit(scene)
    k.base=supports(game)
    pavement(k,game)
    const buildings=[christiansborg,amalienborg,kastellet],parks=[slotsholmen,royalSquare,ramparts]
    if(game.index<3){
      buildings[game.index](k,this.spire)
      parks[game.index](k)
      outskirts(k)
    }else{
      const draw=game.map.terrain==='vest'?drawVest:drawOest
      draw(k,game.index)
      landscape(k,game.index)
    }
    k.finish();k.base.finish()
    this.live=new T.Scene()
    const light=this.sun.clone();light.castShadow=false
    this.live.add(this.sky.clone(),light,k.base.scene)
    this.pieces=new Pieces(this.live,k,game)
    this.renderer.shadowMap.needsUpdate=true
    this.reset()
  }
  reset(){
    this.framing=null
    this.zoom=1
    this.resize()
  }
  resize(){
    this.w=this.el.clientWidth;this.h=this.el.clientHeight
    this.safe=safeArea()
    const r=this.renderer
    const ratio=Math.min(2,Math.max(1.25,devicePixelRatio),Math.sqrt(4.5e6/this.w/this.h))
    r.setPixelRatio(ratio);r.setSize(this.w,this.h)
    if(!this.focus){
      const old=this.framing
      this.framing=framing(this.game,this.w,this.h,this.safe)
      for(const field of ['angle','pitch','panX','panY']){
        this[field]=this.framing[field]+(old?this[field]-old[field]:0)
      }
      this.pitch=Math.max(.48,Math.min(1.25,this.pitch))
    }
    this.place()
  }
  place(){
    const focus=this.focus&&this.bookView()
    this.unit=focus?.unit??this.framing.unit*this.zoom
    const width=this.w/this.unit,height=this.h/this.unit
    const c=this.cam, rot=this.angle, pitch=this.pitch
    Object.assign(c,{left:-width/2,right:width/2,top:height/2,bottom:-height/2})
    c.updateProjectionMatrix()
    c.position.set(sin(rot)*cos(pitch),sin(pitch),cos(rot)*cos(pitch)).multiplyScalar(59)
    c.lookAt(0,0,0)
    c.translateX(this.panX);c.translateY(-this.panY)
    c.updateMatrixWorld()
    if(focus){
      const f=focus,p=this.project(f.x,f.y,f.z)
      c.translateX((p.x-f.left)/this.unit);c.translateY((f.top-p.y)/this.unit)
      c.updateMatrixWorld()
    }
    const gameMode=!this.focus
    if(this.k.base.scene.visible!==gameMode){
      this.k.base.scene.visible=gameMode
      this.k.surface.map=gameMode?this.k.routeMap:this.k.cleanMap
      this.renderer.shadowMap.needsUpdate=true
    }
    this.still.bake(this.map,this.cam);this.draw()
  }
  bookView(){
    const {left,right,top,bottom}=this.safe,f=this.focus
    const w=2*f.left,h=2*f.top
    const width=Math.max(1,w-left-right),height=Math.max(1,h-top-bottom+this.h-innerHeight)
    return {...f,left:left+width/2,top:top+height/2,unit:f.unit*Math.min(width,height)/Math.min(w,h)}
  }
  project(x,y,z){
    const p=new T.Vector3(x,y,z).project(this.cam)
    return {x:(1+p.x)*this.w/2,y:(1-p.y)*this.h/2}
  }
  draw(t=0){
    this.k.base.update()
    this.pieces.draw(t,this.cam,this.unit);this.still.show()
    if(!this.focus){this.renderer.render(this.live,this.cam);return}
    const saved=[]
    for(const obj of this.live.children){
      if(obj.isLight||this.pieces.mills.some(m=>m.parent===obj)||this.pieces.flags.includes(obj)&&obj!==this.pieces.swedish)continue
      if(obj.visible){saved.push(obj);obj.visible=false}
    }
    this.renderer.render(this.live,this.cam)
    for(const obj of saved)obj.visible=true
  }
}

// The unoccupied building should look the same as it does in Bybogen.
// Group the existing supports by roof and show each with its occupant.
// Keep them in the moving layer so they never mask free ground at map load.
function supports(game){
  const scene=new T.Group()
  const roofs=game.pads.filter(p=>p.y>0).map(p=>{
    const group=new T.Group()
    scene.add(group)
    return {p,parts:kit(group)}
  })
  function nearest(x,z){
    const dist=({p})=>(p.x-x)**2+(p.z-z)**2
    return roofs.reduce((a,b)=>dist(a)<dist(b)?a:b).parts
  }
  return {
    scene,
    tube:(color,x,y,z,...args)=>nearest(x,z).tube(color,x,y,z,...args),
    beam:(color,a,b,r)=>nearest(a[0],a[2]).beam(color,a,b,r),
    finish(){for(const {parts} of roofs)parts.finish()},
    update(){for(const {parts,p} of roofs)parts.scene.visible=!!(p.hero||p.tower)}
  }
}
