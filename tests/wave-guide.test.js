import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,maps,troops} from '../src/game.js'
import {waveGuide,advice} from '../src/wave-guide.js'
import {marchPosition} from '../src/formation.js'

test('Alle baner forklarer startkravet og varsler hver ny type én gang',()=>{
  assert.deepEqual(Object.keys(advice).sort(),Object.keys(troops).sort())
  for(const i of maps.keys()){
    const g=new Game(i)
    assert.match(waveGuide(g)[1],/Placér helt/)
    g.placeHero(0)
    assert.match(waveGuide(g)[0],/Klar/)
    for(const [j,id] of [...'rvhb'].entries()){
      g.wave=j+2
      assert.equal(g.newTroop,id)
      assert.equal(waveGuide(g)[1],advice[id])
    }
    for(g.wave=6;g.wave<=g.waveCount;g.wave++)assert.equal(g.newTroop,undefined)
    g.wave=1
    g.start()
    assert.equal(waveGuide(g),undefined)
  }
})

test('Forskudte rækker følger vejen uden at flytte målene i spilmodellen',()=>{
  const e=Object.freeze({x:1,z:2,rot:0,id:1})
  assert.deepEqual(marchPosition(e),{x:.54,z:2})
  assert.deepEqual(marchPosition({...e,id:2}),{x:1.46,z:2})
  assert.deepEqual(marchPosition({...e,rot:Math.PI/2}),{x:1,z:2.46})
  const pad={x:1,z:3}
  assert.equal(marchPosition(pad),pad)
})
