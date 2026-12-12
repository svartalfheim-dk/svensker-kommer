import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,specs} from '../src/game.js'
import {checkpoint,readProgress,loadRound} from '../src/progress.js'

function stored(t,save){
  const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const value={getItem:key=>key==='sk-kampagne-1-0'?JSON.stringify(save):null}
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value})
  t.after(()=>{if(before)Object.defineProperty(globalThis,'localStorage',before);else delete globalThis.localStorage})
  return readProgress()[0]
}

test('En gemt helt og tårnets aktive vej genskabes uden lyde eller gentaget betaling',()=>{
  const g=new Game(0)
  assert.ok(g.chooseHero(3)&&g.placeHero(8)&&g.trainHero())
  g.coins=600
  assert.ok(g.build(2,6)&&g.upgrade(2)&&g.upgrade(2,1))
  const save=checkpoint(g)
  const restored=loadRound(0,structuredClone(save),()=>assert.fail('uventet hændelse'))
  assert.deepEqual(checkpoint(restored),save)
  assert.equal(restored.heroPad,8)
  assert.equal(restored.heroRank,2)
  assert.equal(restored.heroRadius,g.heroRadius)
  assert.equal(restored.heroXP,3)
  assert.equal(restored.trainCost,220)
  assert.equal(restored.build(8,0),false)
  assert.equal(restored.pads[2].tower.path,1)
  assert.equal(restored.pads[2].tower.stats.tier,2)
  assert.equal(restored.range(restored.pads[2].tower),g.range(g.pads[2].tower))
})

test('Gemte spil fra før heltepladser bevarer erfaring og de gamle topopgraderinger',t=>{
  const g=new Game(0)
  g.chooseHero(1);g.wave=8
  assert.ok(g.build(2,0)&&g.upgrade(2)&&g.upgrade(2))
  const old=checkpoint(g)
  delete old.heroXP;delete old.heroPad;delete old.pads[2].path
  const restored=loadRound(0,stored(t,old))
  assert.equal(restored.heroPad,-1)
  assert.equal(restored.hero,1)
  assert.equal(restored.heroXP,7)
  assert.deepEqual(restored.pads[2].tower.stats,specs(0,3,false,0))
  assert.equal(restored.pads[2].tower.path,0)
  assert.ok(!restored.placeHero(2)&&restored.placeHero(1))
  assert.equal(restored.coins,50)
})
test('En gemt helt kan ikke optage en tårnplads eller låse en ugyldig gren op',t=>{
  const g=new Game(0)
  g.placeHero(0);g.build(2,0)
  const data=checkpoint(g)
  assert.deepEqual(stored(t,data),data)
  for(const heroPad of [2,-2,null,3.2,999]){
    data.heroPad=heroPad
    assert.equal(readProgress()[0],null)
  }
  data.heroPad=0;data.heroXP=-1
  assert.equal(readProgress()[0],null)
  data.heroXP=3;data.pads[2].path=1
  assert.equal(readProgress()[0],null)
  data.pads[2].path=2;data.pads[2].rank=3
  assert.equal(readProgress()[0],null)
})
