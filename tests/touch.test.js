import test from 'node:test'
import assert from 'node:assert/strict'
import {pinchCamera} from '../src/touch.js'
import {framing,gameWindow} from '../src/framing.js'
import {Game,maps} from '../src/game.js'

function camera(){
  return {w:390,h:844,panX:1.75,panY:-1.22,zoom:1,angle:-1.19,pitch:1.07,framing:{unit:14.5,angle:-1.19}}
}
function ground(v,u,y){
  const c=Math.cos(v.angle),s=Math.sin(v.angle),unit=v.zoom*v.framing.unit
  const side=(u-v.w/2)/unit+v.panX,depth=((y-v.h/2)/unit+v.panY)/Math.sin(v.pitch)
  return [side*c+depth*s,depth*c-side*s]
}
test('Zoom, træk og drej med to fingre følger punktet midt imellem dem',()=>{
  const v=camera(),start=ground(v,140,230)
  pinchCamera(v,[{x:100,y:230},{x:180,y:230}],[{x:80,y:280},{x:240,y:320}])
  const end=ground(v,160,300)
  assert.ok(Math.hypot(start[0]-end[0],start[1]-end[1])<1e-10)
  assert.ok(v.zoom>2&&v.angle>v.framing.angle)
})
test('Zoom og rotation har samme grænser som musen, også når fingrene krydser',()=>{
  const v=camera(),a=[{x:0,y:0},{x:10,y:0}],b=[{x:0,y:0},{x:0,y:250}]
  pinchCamera(v,a,b)
  assert.equal(v.zoom,3.1)
  assert.equal(v.angle,v.framing.angle+.6)
  pinchCamera(v,b,a)
  assert.equal(v.zoom,.82)
  assert.equal(v.angle,v.framing.angle-.6)
  const before={...v}
  pinchCamera(v,a,[a[0],a[0]])
  assert.deepEqual(v,before)
})
test('Skærmhak og bundbjælke holdes fri ved alle 17 baner',()=>{
  const inset={left:0,right:0,top:59,bottom:34}
  for(const id of maps.keys()){
    const g=new Game(id)
    assert.deepEqual(framing(g,390,844),framing(g,390,844,{left:0,right:0,top:0,bottom:0}))
    for(const [w,h,safe] of [[390,844,inset],[844,390,{top:0,left:59,right:59,bottom:21}],[768,1024,{top:24,left:0,right:0,bottom:20}]]){
      const f=framing(g,w,h,safe)
      const r=gameWindow(w,h,false,safe)
      assert.ok(r.left>=safe.left&&r.right<=w-safe.right&&r.top>=safe.top&&r.bottom<=h-safe.bottom)
      const c=Math.cos(f.angle),s=Math.sin(f.angle)
      for(const [x,z,y=0] of [...g.route.line,...g.map.pads]){
        const u=(x*c-z*s-f.panX)*f.unit+w/2
        const v=((x*s+z*c)*Math.sin(f.pitch)-y*Math.cos(f.pitch)-f.panY)*f.unit+h/2
        assert.ok(u>r.left&&u<r.right&&v>r.top&&v<r.bottom)
      }
    }
  }
})
