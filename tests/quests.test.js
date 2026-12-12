import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game,maps} from '../src/game.js'
import {mission,trackMission} from '../src/quests.js'
import {strategies} from '../tools/plans.mjs'
import {tour} from '../src/tour.js'
import {checkpoint,loadRound} from '../src/progress.js'

// Replay from the normal budget and keep each local objective intact in the final wave.
const roster=[0,0,0,6,0,0,0,0,0,0,2,0,0,0,3,0,0]
const extra=[
  [[7,0,1],[8,0,1]],[[0,0,2],[4,0,2],[5,0,2]],[[2,8,2],[5,8,2]],[[7,0,1],[8,0,1]],
  [[1,4,1],[3,4,1]],[],[[7,0,3],[8,0,3]],[[1,6,3],[6,8,3]],[[7,6,1],[8,6,1]],
  [[3,7,2],[4,7,2]],[],[[0,0,1],[1,0,1],[2,0,1],[3,0,1]],[],[[1,3,3],[6,3,3]],
  [[4,6,3]],[[6,2,1],[7,2,1]],[[8,1,3]]
]
test('Danmark rundt besøger alle steder præcis én gang',()=>{
  assert.deepEqual(tour.slice().sort((a,b)=>a-b),maps.map((_,i)=>i))
})
for(const i of tour)test(maps[i].name+' kan vindes med kanelbolle',()=>{
  let g
  const onEvent=event=>trackMission(g,event)
  g=new Game(i,onEvent)
  g.chooseHero(roster[i])
  const jobs=extra[i].map(entry=>entry.slice())
  const limit=({5:6,10:5,16:5})[i]||g.pads.length
  const reserve=new Set(jobs.map(([p])=>p))
  const deck=i===15?[3,0,2,3]:[1,0,2,3]
  const order=strategies[i].filter(p=>!reserve.has(p))
  assert.ok(g.placeHero(order.pop()))
  const core=order.slice(0,Math.min(limit-jobs.length,i===13?1:jobs.length?2:4)).map((p,j)=>[p,deck[j],3])
  const plans=[...core,...jobs,...order.slice(core.length,limit-jobs.length).map((p,j)=>[p,deck[j%4],3])]
  let turns=0
  while(!g.done&&turns++<10){
    for(const [p,t,rank] of plans){
      if(!g.pads[p].tower)g.build(p,t)
      while(g.pads[p].tower&&g.pads[p].tower.rank<rank&&g.upgrade(p)){}
    }
    if(g.wave===6){
      const state=checkpoint(g)
      g=loadRound(i,JSON.parse(JSON.stringify(state)),onEvent)
      assert.deepEqual(checkpoint(g),state)
    }
    g.start()
    let limit=8000
    while(g.state==='running'&&limit--){
      if(!g.used&&g.spent>=8)g.rally()
      g.tick(1/60)
    }
  }
  assert.equal(g.state,'won','Tabt i bølge '+g.wave)
  assert.ok(g.challenge,mission(g).goal)
})
