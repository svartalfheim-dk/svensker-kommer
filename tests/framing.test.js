import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,maps} from '../src/game.js'
import {framing,gameWindow} from '../src/framing.js'
import {OrthographicCamera,Vector3} from 'three'

const sizes=[[320,568],[390,844],[430,932],[640,360],[844,390],[768,1024],[900,900],[1024,768],[1440,900],[1920,1080],[2560,1080]]
test('Alle ruter og tagpladser kan ses mellem de faste kontroller',()=>{
  for(const id of maps.keys()){
    const g=new Game(id)
    for(const [w,h] of sizes){
      const {angle,pitch,unit,panX,panY}=framing(g,w,h)
      const rect=gameWindow(w,h)
      const c=new OrthographicCamera(-w/2/unit,w/2/unit,h/2/unit,-h/2/unit,.1,170)
      c.position.set(Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),Math.cos(angle)*Math.cos(pitch)).multiplyScalar(59)
      c.lookAt(0,0,0)
      c.translateX(panX);c.translateY(-panY)
      c.updateMatrixWorld()
      for(const [x,z,y=0] of [...g.route.line,...g.map.pads]){
        for(const height of [0,2.4]){
          const p=new Vector3(x,y+height,z).project(c)
          const u=(1+p.x)*w/2,v=(1-p.y)*h/2
          assert.ok(u>rect.left+unit&&u<rect.right-unit&&v>rect.top+unit&&v<rect.bottom-unit,
            g.map.name+' '+w+'×'+h+' ('+x+','+z+')')
        }
      }
    }
  }
})
test('Aarhus drejer i højformat og udnytter den lange skærm',()=>{
  const g=new Game(3)
  const desktop=framing(g,1440,900),mobile=framing(g,390,844)
  assert.ok(Math.abs(mobile.angle-desktop.angle)>.75)
  assert.ok(mobile.unit>14)
  assert.ok(desktop.unit>29)
})
