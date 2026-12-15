import {marchPosition} from './formation.js'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {kit,PI,TAU,sin,cos,ink,red,milk,gold,stone,canvas,texture} from './kit.js'

import {paintedModel} from './kit.js'
import bell from '../assets/klokke.glb'
import mint from '../assets/moent.glb'
import duck from '../assets/aelling.glb'
import sun from '../assets/solspejl.glb'
import rune from '../assets/runesten.glb'
import mill from '../assets/vindmoelle.glb'
import wings from '../assets/vinger.glb'
import body from '../assets/ravdrage.glb'
import head from '../assets/ravhoved.glb'
import arm from '../assets/ravarm.glb'
import wing from '../assets/ravvinge.glb'
import tail from '../assets/ravhale.glb'
import tip from '../assets/ravblad.glb'
import dais from '../assets/ravpodium.glb'
import rankGem from '../assets/ravstjerne.glb'
import crown from '../assets/ravkrone.glb'
import beacon from '../assets/grisetaaodde.glb'
import cart from '../assets/poelsevogn.glb'
import bakery from '../assets/kronkringle.glb'
import bun from '../assets/bagvaerk.glb'
import bread from '../assets/knaekbroed.glb'
import crayfish from '../assets/krebs.glb'
import flowers from '../assets/midsommer.glb'
import skier from '../assets/vasalob.glb'
import candles from '../assets/lucia.glb'
import parcel from '../assets/fladpakke.glb'

const navy='#12213c',yellow='#ffcf21',blue='#0863e9',skin='#ffb075',dark='#201b23'
const painted=new T.MeshLambertMaterial({vertexColors:true})
const gilded=new T.MeshPhongMaterial({vertexColors:true,shininess:27,specular:'#7b5428'})
const enchanted=new T.MeshBasicMaterial({vertexColors:true})
const spentCrown=new T.MeshLambertMaterial({color:'#a58cce',emissive:'#351b5c'})
const assets=new Map()
const towerModels=['bell','mint','sun','rune','mill','beacon','cart','bakery']
const accessories={k:'bread',c:'crayfish',m:'flowers',i:'skier',l:'candles',f:'parcel'}
// Reuse each coloured SolidCraft export as one drawable mesh, including the flock.
export async function loadPieces(){
  const files={bell,mint,sun,rune,mill,wings,duck,body,head,arm,wing,tail,tip,dais,rankGem,crown,
    beacon,cart,bakery,bun,bread,crayfish,flowers,skier,candles,parcel}
  await Promise.all(Object.entries(files).map(async ([name,bytes])=>assets.set(name,await paintedModel(bytes))))
}
function piece(name,material=gilded){return new T.Mesh(assets.get(name),material)}
function figure(key,draw,accessory) {
  if(!assets.has(key)){
    const o=new T.Group(),k=kit(o)
    draw(k);k.finish()
    const components=[],m=new T.Matrix4(),c=new T.Color()
    for(let child of o.children){
      for(let j=0;j<child.count;j++){
        child.getMatrixAt(j,m);child.getColorAt(j,c)
        const g=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone()
        g.applyMatrix4(m)
        g.deleteAttribute('uv')
        const count=g.attributes.position.count,cols=new Float32Array(count*3)
        for(let i=0;i<count;i++)c.toArray(cols,i*3)
        g.setAttribute('color',new T.BufferAttribute(cols,3))
        components.push(g)
      }
    }
    // Merge the outfit with the same body once, including for large crowds.
    if(accessory)components.push(assets.get(accessory))
    const geo=mergeGeometries(components)
    assets.set(key,geo)
  }
  return new T.Mesh(assets.get(key),painted)
}
function soldier(k,type){
  const guard=type==='g',big=type==='b',heavy=type==='v',swift=type==='r'
  const {oval,tube,box,beam,leaf}=k
  const coat=guard?red:blue,trim=guard?milk:yellow
  tube(coat,0,.62,0,.357,.63,.24,10)
  tube(navy,0,.46,0,.351,.097,.341)
  box(gold,0,.46,.344,.14,.106,.057)
  for(const s of [-1,1]){
    box(trim,s*.046,.704,.263,.083,.46,.074,0,0,s*.65)
    oval(trim,s*.308,.82,0,.14,.087,.19)
    oval(coat,s*.344,.657,.065,.127,.188,.139,0,-.55)
    oval(guard?milk:skin,s*.356,.525,.186,.115)
  }
  oval(skin,0,1.169,0,.399,.381,.36)
  oval(guard?dark:'#ffac1d',0,1.24,-.12,.409,.361,.333)
  for(const s of [-1,1]){
    oval(dark,.137*s,1.167,.333,.04,.063,.029)
    oval(skin,s*.38,1.113,0,.076,.107,.079)
    oval(guard?'#51251d':type==='i'?'#723574':'#db7721',s*.095,1.032,.349,.115,.049,.048,0,0,s*.25)
  }
  oval('#ff975a',0,1.089,.36,.069,.056,.069)
  if(accessories[type])return
  if(guard){
    tube(ink,0,1.367,0,.426,.15,.447)
    oval('#201c26',0,1.67,-.013,.468,.553,.442)
    for(let j=0;j<12;j++)leaf('#22212d',.347*cos(j*2.39),1.497+j*.033,.34*sin(j*2.39),.144,.2,.125)
    oval(gold,0,1.592,.443,.11,.14,.057)
    box(milk,0,1.201,-.393,.49,.371,.12)
  }else if(big){
    oval('#bb241c',0,1.482,0,.414,.313,.423)
    tube(gold,0,1.404,0,.47,.165,.49)
    for(let j=0;j<7;j++){
      tube(yellow,cos(j*TAU/7)*.432,1.615,sin(j*TAU/7)*.432,.139,.375,.026,5)
      oval('#ffe798',cos(j*TAU/7)*.432,1.821,sin(j*TAU/7)*.432,.061)
    }
    oval('#bc4e14',0,.981,.156,.332,.218,.221)
    box('#e42b24',0,.616,-.34,.73,.695,.13,0,-.33)
  }else if(heavy){
    oval(navy,0,1.397,0,.463,.352,.451)
    tube('#b3c2d0',0,1.331,0,.48,.12,.48)
    for(let s of [-1,1]){beam(milk,[s*.39,1.51,0],[s*.57,1.62,0],.109);tube(milk,.585*s,1.73,0,.11,.3,.01)}
    tube(gold,0,.597,.373,.45,.135,.45,16,0,PI/2)
    tube('#1551a1',0,.597,.46,.384,.08,.384,16,0,PI/2)
    box(yellow,0,.597,.508,.72,.084,.021);box(yellow,0,.597,.508,.084,.72,.021)
  }else if(swift){
    oval(yellow,0,1.414,0,.435,.301,.422)
    tube(blue,0,1.31,0,.462,.119,.463)
    oval('#b85a19',0,1.773,0,.3,.172,.3)
    for(let i=0;i<8;i++)oval('#ffe3a2',cos(i)*.178,1.909,sin(i)*.167,.041)
    box(yellow,.09,.931,-.449,.29,.145,.69,0,.27)
  }else{
    oval(blue,0,1.476,-.046,.443,.319,.425)
    tube(yellow,0,1.35,0,.502,.087,.502,10)
    // Upturned blue and gold tricorn
    for(let i=0;i<3;i++)k.place(0,0,0,i*TAU/3,()=>{
      box(blue,0,1.491,-.328,.99,.31,.087,0,.32)
      box(yellow,0,1.648,-.276,1.03,.062,.105,0,.32)
    })
    oval(yellow,.259,1.695,.16,.152,.175,.14)
  }
  if(type==='h'){
    oval('#dc3d23',0,.254,.05,.342,.305,.778)
    oval('#fa4c28',0,.59,.63,.234,.473,.226,0,.38)
    oval('#f05c1d',0,.889,.879,.229,.198,.328)
    for(let s of [-1,1]){
      tube(yellow,s*.108,1.118,.816,.091,.249,.018)
      oval(dark,s*.212,.94,.913,.04)
      oval(blue,s*.322,.287,.081,.05,.171,.392)
    }
    box(yellow,0,.87,1.064,.48,.392,.07)
  }
}
function tower(k,type,level){
  const {tube,oval,box,beam,leaf}=k
  if(type===0){
    k.place(0,.026,0,0,()=>soldier(k,'g'),1.21)
  }else if(type===1){
    box('#832b28',0,.536,0,1.15,.42,1.54)
    for(let s of [-1,1]){
      tube('#602221',.637*s,.53,0,.572,.21,.572,16,0,0,PI/2)
      tube(red,.763*s,.53,0,.473,.099,.473,16,0,0,PI/2)
      tube(gold,.84*s,.53,0,.191,.144,.191,10,0,0,PI/2)
    }
    k.place(0,.97,.11,0,()=>{
      oval(navy,0,-.154,-.481,.462)
      for(let [z,r,a,h,c] of [[.224,.473,.366,1.52,ink],[.88,.432,.452,.25,gold],[1.028,.324,.328,.074,'#110f20'],[-.29,.523,.507,.123,gold]]){
        tube(c,0,z*.29,z,r,h,a,16,0,PI/2-.28)
      }
    })
  }else{
    const ice=type===2,c=ice?'#62c6ed':'#7423b8'
    tube('#435577',0,.461,0,.827,.919,.632,10)
    tube('#344161',0,.185,0,.931,.346,.872,10)
    tube('#8394ad',0,.334,0,.879,.114,.831,10)
    for(let j=0;j<7;j++)k.place(0,0,0,TAU*j/7,()=>{
      box(c,0,.72,.692,.153,.42,.074)
      if(ice)box('#acb9d1',0,1,.684,.417,.444,.287)
    })
    tube(ice?'#b3e1ff':gold,0,.96,0,.788,.235,.758,12)
    if(ice){
      for(let j=0;j<6;j++){
        const s=j===5?.04:.41
        const x=s*cos(j*TAU/5),z=s*sin(j*TAU/5)
        tube(j===5?'#61eaff':'#1eb3fa',x,1.306,z,.17,.59,.305,5)
        tube(j===5?'#87fbff':'#76eeff',x,1.917,z,.307,j===5?1.31:.737,0,5)
      }
    }else{
      tube('#c144fe',0,1.294,0,.445,.712,.346)
      for(let i=0;i<3;i++)tube(gold,0,1.196+i*.24,0,.606-i*.086,.12,.6-i*.085)
      beam(yellow,[-.28,1.65,0],[.202,2.25,0],.155)
      beam(yellow,[.202,2.25,0],[-.26,2.25,0],.131)
      beam(yellow,[-.26,2.25,0],[.22,2.925,0],.155)
    }
  }
  if(level>1)for(let s of [-1,1])tube(gold,.77*s,.254,0,.135,.51,.1)
}
function platform(k,lv){
  const {tube,box}=k
  for(const [y,r,h,c] of [[.079,1.177,.153,'#6a5341'],[.189,1.143,.163,'#eed699'],[.271,1.042,.057,'#695041'],[.322,1.002,.073,red],[.377,.913,.062,'#425069']])tube(c,0,y,0,r,h,r,24)
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    box('#ad8a5c',cos(a)*1.092,.271,sin(a)*1.092,.114,.027,.063,-a)
  }
  for(let i=0;i<lv;i++)k.oval('#ffdb42',.318*(i-(lv-1)/2),.31,1.004,.112)
}
function cloth(k,swede){
  const ctx=canvas(256,168)
  ctx.fillStyle=swede?'#0068ca':'#f20a25';ctx.fillRect(0,0,256,168)
  ctx.fillStyle=swede?'#ffdd00':'#ffffff';ctx.fillRect(77,0,31,168);ctx.fillRect(0,68,256,31)
  const tex=texture(ctx)
  const geo=new T.PlaneGeometry(1,.66,16,3);geo.translate(.5,-.33,0)
  const m=new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,emissive:0x151010})
  const mesh=new T.Mesh(geo,m)
  k.scene.add(mesh)
  return mesh
}
function shade(){
  const ctx=canvas(96)
  const g=ctx.createRadialGradient(48,48,1,48,48,48)
  g.addColorStop(0,'#1b140cbb');g.addColorStop(.58,'#291b1188');g.addColorStop(1,'#291b1100')
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
  return new T.MeshBasicMaterial({map:texture(ctx),transparent:true,depthWrite:false})
}
function radiance(color){
  const ctx=canvas(96)
  const g=ctx.createRadialGradient(48,48,0,48,48,48)
  g.addColorStop(0,'#fffffff2');g.addColorStop(.21,'#ffffff8e');g.addColorStop(.55,'#ffffff33');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
  return new T.SpriteMaterial({map:texture(ctx),transparent:true,blending:T.AdditiveBlending,color,depthWrite:false})
}
function podium(rank){
  const base=piece('dais')
  for(let i=0;i<rank;i++){
    const gem=piece('rankGem',enchanted)
    const a=.35*(i-(rank-1)/2)
    gem.position.set(1.1*sin(a),.405,1.1*cos(a))
    gem.rotation.set(-.48,a,0,'YXZ')
    base.add(gem)
  }
  return base
}
// All hinges belong to the SolidCraft parts. The outer wing trails the shoulder,
// and movement passes from the hips down the three tapering tail sections.
function makeDragon(scene,shadowMat,glowMat){
  const rig=piece('body'),head=piece('head'),flare=new T.Sprite(glowMat)
  head.position.set(0,.19,.96)
  flare.position.set(0,.93,.025)
  const wings=[-1,1].map(side=>{
    const arm=piece('arm'),wing=piece('wing')
    arm.scale.x=side
    arm.position.set(side*.41,.16,.28)
    wing.position.x=1.28
    arm.add(wing);rig.add(arm)
    return {side,arm,wing}
  })
  const tail=[]
  for(let i=0;i<4;i++){
    const link=piece(i===3?'tip':'tail')
    if(!i){rig.add(link);link.position.set(0,.018,-1.37)}
    else {
      tail[i-1].add(link)
      link.position.z=-.96
      link.scale.setScalar(i===3?1.87:.78)
    }
    tail.push(link)
  }
  const shadow=new T.Mesh(disk,shadowMat)
  rig.add(head,flare)
  scene.add(rig,shadow)
  return {rig,shadow,tail,wings,head,flare,tailWorld:new T.Vector3(),snoutWorld:new T.Vector3(),bank:0}
}
function fly(d,flight,t){
  const {rig,shadow,head,wings,tail,flare}=d
  rig.visible=shadow.visible=d.visible=!!flight
  if(!flight){d.lastTurn=null;return}
  const {x,y,z,angle,left}=flight
  const elapsed=t-d.lastTime
  if(d.lastTurn!=null&&elapsed>0&&elapsed<.4){
    const yaw=angle-d.lastTurn
    const lean=T.MathUtils.clamp(-.17*Math.atan2(sin(yaw),cos(yaw))/elapsed,-.55,.55)
    d.bank+=(lean-d.bank)*(1-Math.exp(-elapsed*5))
  }else if(d.lastTurn==null)d.bank=0
  d.lastTurn=angle;d.lastTime=t
  const beat=9.6*t+.49*sin(2.87*t),pulse=sin(beat),sway=4.4*t
  const scale=T.MathUtils.smoothstep(left,0,.39)*T.MathUtils.smoothstep(7-left,-.08,.38)
  rig.position.set(x,y+.164*cos(beat+.35)+.12*sin(sway),z)
  rig.rotation.set(.053*sin(beat-.35),angle,d.bank+.048*sin(sway),'YXZ')
  rig.scale.setScalar(scale)
  head.rotation.set(.127+.079*cos(beat-.68),.091*sin(sway-.9),-.75*d.bank,'YXZ')
  for(const {side,arm,wing} of wings){
    arm.rotation.z=side*(.21+.53*pulse)
    arm.rotation.y=side*(.073+.115*cos(beat))
    arm.rotation.x=.114*cos(beat-.82)
    wing.rotation.z=-.17+.49*sin(beat-1.11)
  }
  for(let i=0;i<tail.length;i++){
    tail[i].rotation.y=.26*sin(sway-i*.91)-.36*d.bank
    tail[i].rotation.x=.095*sin(beat-1.3-i*.73)+(i===0?-.11:.066)
  }
  flare.scale.setScalar(1.86+.25*sin(sway))
  shadow.position.set(x,.058,z)
  shadow.rotation.y=angle
  shadow.scale.set((6.82-.67*pulse)*scale,6.42*scale,1)
  // Shared anchors keep the projected sparks and breath attached to the model.
  head.localToWorld(d.snoutWorld.set(0,-.08,1.5))
  tail[3].localToWorld(d.tailWorld.set(0,0,-1.05))
}
const bodyScale={s:.94,r:.87,v:1.13,b:1.37,h:.94,k:1.06,c:.96,m:.99,i:.91,l:.99,f:1.04}
const disk=new T.PlaneGeometry().rotateX(-PI/2)
const bronze=new T.MeshStandardMaterial({color:'#e6924d',metalness:.22,roughness:.5})
const bar=new T.PlaneGeometry(1,.119)
export class Pieces{
  constructor(scene,k,game){
    this.scene=scene;this.game=game;this.items=new Map();this.shade=shade()
    this.magic=radiance('#56e1ff');this.magic.opacity=.53
    this.heart=radiance('#ffb122')
    this.post=figure('flagstaff',k=>{k.tube('#7e4514',0,1.65,0,.056,3.3);k.oval(gold,0,3.32,0,.111)})
    this.swedish=cloth(this,true);this.flags=k.flags.map(f=>{
      const mesh=cloth(this,false)
      mesh.position.set(f.x,f.y,f.z)
      mesh.scale.setScalar(f.w);return mesh
    })
    this.flags.push(this.swedish);this.swedish.scale.setScalar(2.07)
    this.scene.add(this.post)
    this.mats=['#282234','#9bf237','#54eaff','#fc5039','#ff72b5','#ffe35b','#ce8746','#44f7dd'].map(color=>new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false,transparent:true}))
    this.pads=[]
    this.idle=[0,1,2,3,4].map((n)=>({id:-n-1,type:game.preview[n],...game.route.at(5.6-n*1.4),d:5.6-n*1.4}))
    this.mills=k.mills
    for(const m of this.mills)this.scene.add(m.parent)
  }
  dispose(){
    for(const p of this.pads)p?.tray?.dispose()
    for(const m of this.mills){m.dispose();m.geometry.dispose();m.material.dispose()}
    for(const f of this.flags){f.geometry.dispose();f.material.map.dispose();f.material.dispose()}
    this.shade.map.dispose();this.shade.dispose()
    for(let m of [this.magic,this.heart]){m.map.dispose();m.dispose()}
    this.mats.forEach(m=>m.dispose())
  }
  unit(e){
    const type=e.type,group=new T.Group(), rider=type==='h'
    const body=figure('unit-'+type,k=>soldier(k,type),accessories[type])
    const boots=[-1,1].map(s=>{
      const m=figure(rider?'hoof':'boot',k=>{
        if(!rider)k.oval(dark,0,.156,.061,.14,.179,.223)
        else for(let j of [-1,1])k.tube('#da4021',0,.245,j*.47,.091,.511,.117,6)
      })
      m.position.x=s*.161;group.add(m);return m
    })
    const shadow=new T.Mesh(disk,this.shade);shadow.scale.setScalar(1.48);shadow.position.y=.018
    group.add(body,shadow)
    group.scale.setScalar(e===this.game.boss?2*bodyScale.s:bodyScale[type])
    const bars=[0,1].map(i=>{const b=new T.Mesh(bar,this.mats[i]);this.scene.add(b);b.renderOrder=10+i;return b})
    this.scene.add(group)
    return {group,body,boots,bars,rider}
  }
  draw(t,cam,unit){
    const g=this.game,players=g.state==='ready'?this.idle:g.enemies
    if(g.dragon&&!this.dragon)this.dragon=makeDragon(this.scene,this.shade,this.heart)
    if(this.dragon)fly(this.dragon,g.dragon,t)
    for(const p of g.pads){
      let o=this.pads[p.i]
      if(!p.hero&&!p.tower){
        if(o){
          o.tray?.dispose()
          this.scene.remove(o.mesh,o.shadow)
          if(o.t)this.scene.remove(o.t)
          this.pads[p.i]=null
        }
        continue
      }
      if(!o){
        const shadow=new T.Mesh(disk,this.shade)
        shadow.scale.setScalar(3.55)
        this.scene.add(shadow)
        o=this.pads[p.i]={shadow,lv:-1}
      }
      const hero=p.hero,a=p.tower,lv=hero?g.heroRank:a.rank
      const magic=lv===3&&a?.path===1
      if(o.x!==p.x||o.z!==p.z||o.lv!==lv||o.type!==a?.type||o.copy!==a?.copy||o.hero!==hero||o.magic!==magic){
        o.tray?.dispose();o.tray=null
        o.x=p.x;o.z=p.z
        o.shadow.position.set(p.x,p.y+.062,p.z+.05)
        if(o.mesh)this.scene.remove(o.mesh)
        if(o.t)this.scene.remove(o.t)
        const mesh=hero?podium(lv):figure('platform'+lv,k=>platform(k,lv))
        mesh.position.set(p.x,p.y+.044,p.z);mesh.rotation.y=g.map.angle
        this.scene.add(mesh)
        o.mesh=mesh;o.lv=lv;o.type=a?.type;o.copy=a?.copy;o.wings=null
        o.hero=hero;o.magic=magic;o.halo=null;o.glow=null
        if(a){
          const m=a.type>=4?piece(towerModels[a.type-4],painted):figure('tower'+a.type+'-'+lv,k=>tower(k,a.type,lv))
          if(a.type===8){
            o.wings=piece('wings',painted);o.wings.position.set(0,1.63,.98);m.add(o.wings)
          }
          if(a.type===11){
            // Den synlige beholdning i Kronkringlens vindue er ét tegningskald.
            const tray=new T.InstancedMesh(assets.get('bun'),painted,6)
            for(let i=0;i<6;i++)tray.setMatrixAt(i,new T.Matrix4().makeTranslation((i%3-1)*.47,i<3?.55:.81,.815))
            tray.frustumCulled=false
            o.tray=tray
            m.add(tray)
          }
          if(a.copy)m.traverse(obj=>{if(obj.isMesh)obj.material=bronze})
          if(magic){
            o.halo=piece('crown',enchanted)
            o.glow=new T.Sprite(this.magic)
            o.glow.scale.setScalar(2.18)
            o.halo.add(o.glow)
            o.haloY=[2.92,1.96,2.77,3.18,2.94,2.86,3.38,2.9,3.32,3.63,2.64,3.24][a.type]
            m.add(o.halo)
          }
          m.position.set(p.x,p.y+.47,p.z);m.scale.setScalar(1+(lv-1)*.067);this.scene.add(m);o.t=m
        }else o.t=null
      }
      if(hero)o.mesh.rotation.y=Math.atan2(cam.matrixWorld.elements[8],cam.matrixWorld.elements[10])
      if(a){
        o.t.rotation.y=a.type<2||a.type===9?a.angle:a.type>=6?Math.atan2(cam.matrixWorld.elements[8],cam.matrixWorld.elements[10]):0
        if(o.tray)o.tray.count=g.state==='running'?a.pastries:2
        if(o.wings)o.wings.rotation.z=.67+t*(g.state==='running'?1.47:.47)
        if(o.halo){
          const used=g.state==='running'&&g.casts.has(a.type)
          o.glow.visible=!used
          o.halo.material=used?spentCrown:enchanted
          o.halo.rotation.y=(used?PI/4:.85*t)-o.t.rotation.y
          o.halo.position.y=o.haloY+(used?-.105:.089*sin(2.87*t+p.i))
        }
        if(!a.type)o.t.position.y=p.y+.47+.035*cos(t*4)
      }
    }
    if(this.game.wave!==this.lastWave){
      this.lastWave=this.game.wave
      for(let i=0;i<5;i++)this.idle[i].type=g.preview[i]
      for(let [id,m] of this.items)if(id<0){this.scene.remove(m.group,...m.bars);this.items.delete(id)}
    }
    for(const [id,m] of this.items)if(!players.some(e=>e.id===id)){this.scene.remove(m.group,...m.bars);this.items.delete(id)}
    for(let i=0;i<players.length;i++){
      const e=players[i]
      let m=this.items.get(e.id)
      if(!m){m=this.unit(e);this.items.set(e.id,m)}
      const transformed=e.duck>0
      if(transformed&&!m.duck){
        m.duck=piece('duck',painted)
        m.duck.scale.setScalar(1.16/m.group.scale.x)
        m.group.add(m.duck)
      }
      if(m.duck)m.duck.visible=transformed
      m.body.visible=!transformed
      if(transformed){m.duck.rotation.z=.12*sin(t*9);m.duck.position.y=.044+.055*Math.abs(sin(t*9))}
      const walk=g.state==='running',phase=(walk?e.d*5.6:t*3.1)+e.id*1.5
      const step=e.stop>0||e.type==='i'?0:sin(phase), pos=marchPosition(e)
      m.group.position.set(pos.x,.025,pos.z)
      m.group.rotation.y=e.rot
      m.body.position.y=(m.rider?.55:0)+Math.abs(step)*(walk?.105:.045)
      m.body.rotation.z=step*(walk?.085:.04)
      m.body.rotation.x=e.flash>0?-.19:0
      for(let j=0;j<2;j++){
        m.boots[j].visible=!transformed
        m.boots[j].position.z=step*(j?1:-1)*(walk?.17:0)
        const b=m.bars[j],ratio=j?Math.max(.001,e.hp/e.max):1
        b.visible=walk&&e.hp<e.max
        if(!b.visible)continue
        if(j)b.material=this.mats[e.mark>0?4:e.echo>0||e.magnet>0?7:e.furrow>0?6:e.sun>0?5:e.slow>0?2:ratio<.25?3:1]
        b.quaternion.copy(cam.quaternion)
        b.position.copy(m.group.position);b.position.y+=transformed?1.82:(m.rider?2.54:accessories[e.type]?2.42:2.08)*m.group.scale.x
        b.translateX((ratio-1)*.55);b.scale.set(1.1*ratio+.07*(1-j),j?1:1.56,1)
      }
    }
    const lead=players[0]
    this.swedish.visible=this.post.visible=!!lead
    if(lead){
      this.post.position.set(lead.x+.25,.055,lead.z-.49)
      this.swedish.position.copy(this.post.position);this.swedish.position.y=3.29
    }
    for(let j=0;j<this.flags.length;j++){
      const m=this.flags[j],v=m.geometry.attributes.position
      for(let i=0;i<v.count;i++){
        const u=(i%17)/16
        v.setXYZ(i,u*.95,-Math.floor(i/17)*.22+u*(.074*cos(u*6-t*3+j)-.039),u*.182*sin(u*8-t*5+j))
      }
      v.needsUpdate=true;m.geometry.computeVertexNormals()
      m.rotation.y=(m===this.swedish||m.position.x<0?PI:0)+.16
    }
    for(let m of this.mills)m.rotation.z=.492+t*.31
  }
}
