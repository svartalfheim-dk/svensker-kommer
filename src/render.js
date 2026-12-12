import {Pieces} from './pieces.js'
import {Still} from './light.js'
import {slotsholmen,royalSquare,ramparts,outskirts} from './city.js'
import * as T from 'three'
import {kit,cos,sin,disposeScene} from './kit.js'
import {pavement} from './ground.js'
import {christiansborg,amalienborg,kastellet} from './buildings.js'

export class View{
  constructor(el,spire){
    this.el=el;this.spire=spire
    const r=this.renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
    el.appendChild(r.domElement)
    r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false
    this.still=new Still(r);this.cam=new T.OrthographicCamera(-1,1,1,-1,.1,170)
    this.sun=new T.DirectionalLight('#ffe7c0',2.5)
    this.sun.position.set(-32,37,8);this.sun.castShadow=true
    const shadow=this.sun.shadow
    shadow.mapSize.set(3072,3072)
    Object.assign(shadow.camera,{left:-33,right:33,bottom:-33,top:33,near:.1,far:90})
    shadow.normalBias=.026;shadow.bias=-.00015;shadow.radius=2
    this.sky=new T.HemisphereLight('#e7f2ff','#d4c6cf',1.61)
  }
  load(game){
    if(this.map){this.map.remove(this.sun,this.sky);disposeScene(this.map);this.pieces.dispose()}
    this.game=game
    const scene=this.map=new T.Scene()
    scene.background=new T.Color('#bfe8ec')
    scene.fog=new T.Fog('#bddbe6',64,99)
    scene.add(this.sky,this.sun)
    const k=this.k=kit(scene)
    pavement(k,game)
    const buildings=[christiansborg,amalienborg,kastellet],parks=[slotsholmen,royalSquare,ramparts]
    buildings[game.index](k,this.spire)
    parks[game.index](k)
    outskirts(k)
    k.finish()
    this.live=new T.Scene()
    const light=this.sun.clone();light.castShadow=false
    this.live.add(this.sky.clone(),light)
    this.pieces=new Pieces(this.live,k,game)
    this.renderer.shadowMap.needsUpdate=true
    this.reset()
  }
  reset(){
    this.zoom=1;this.panX=0;this.panY=this.game.index===1?-1.83:this.game.index===0?-1.34:0;this.angle=this.game.map.angle;this.pitch=this.game.map.pitch
    this.resize()
  }
  resize(){
    this.w=this.el.clientWidth;this.h=this.el.clientHeight
    const r=this.renderer
    const ratio=Math.min(2,Math.max(1.25,devicePixelRatio),Math.sqrt(4.5e6/this.w/this.h))
    r.setPixelRatio(ratio);r.setSize(this.w,this.h)
    this.place()
  }
  place(){
    const map=this.game.map
    this.unit=Math.min(this.h/map.view,this.w/(map.width-(this.w<this.h?(this.game.index===0?7:2):0)))*this.zoom
    const width=this.w/this.unit,height=this.h/this.unit
    const c=this.cam, rot=this.angle, pitch=this.pitch
    Object.assign(c,{left:-width/2,right:width/2,top:height/2,bottom:-height/2})
    c.updateProjectionMatrix()
    c.position.set(sin(rot)*cos(pitch),sin(pitch),cos(rot)*cos(pitch)).multiplyScalar(59)
    c.lookAt(0,0,0)
    const mobile=this.w<this.h*.86
    c.translateX(this.panX-(mobile?1:0));c.translateY(-this.panY-(mobile?this.h*.02/this.unit:0))
    c.updateMatrixWorld()
    this.still.bake(this.map,this.cam);this.draw()
  }
  project(x,y,z){
    const p=new T.Vector3(x,y,z).project(this.cam)
    return {x:(1+p.x)*this.w/2,y:(1-p.y)*this.h/2}
  }
  draw(t=0){this.pieces.draw(t,this.cam,this.unit);this.still.show();this.renderer.render(this.live,this.cam)}
}
