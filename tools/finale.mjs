import {Game,maps,troops} from '../src/game.js'
import {strategies} from './plans.mjs'
import assert from 'node:assert/strict'

// Samme sidste bølge, samme 2.299 guld inkl. startkapital, højst 20 liv.
// Uden fase ligger de sidste fire løbere i den almindelige kø.
function final(i,shift,health,phase){
  const g=new Game(i)
  const slots=[...strategies[i]]
  g.placeHero(slots.pop())
  slots.push(...slots.splice(0,shift))
  g.wave=10;g.heroXP=9;g.coins=2299
  for(const type of [1,6,2,3,0]){
    const p=slots.shift()
    assert.ok(g.build(p,type))
    g.upgrade(p);g.upgrade(p)
  }
  const spawn=g.spawn.bind(g)
  g.spawn=d=>{
    spawn(d)
    const b=g.enemies.at(-1)
    if(b.type==='b')b.max=b.hp=Math.round(troops.b.hp*health*g.map.factor*(1+.102*9+.0065*81))
  }
  g.start()
  if(!phase){g.reserve=0;g.queue.push('r','r','r','r')}
  while(g.state==='running'){
    if(g.spent>=8&&!g.used)g.rally()
    if(g.spent>=11&&!g.burstUsed)g.burst()
    g.tick(1/60)
    assert.ok(g.spent<180)
  }
  return g.lives
}
for(const [hp,phase] of [[1,false],[1.35,false],[2,false],[1.35,true]]){
  const lives=maps.flatMap((_,i)=>[0,1,2,3].map(shift=>final(i,shift,hp,phase)))
  console.log(hp,phase,lives.filter(n=>n>0).length,lives.filter(n=>n===20).length,lives.reduce((a,b)=>a+b))
}
// Samme position og alle tilladte aktiveringer i to isolerede situationer.
for(const kind of ['konge','optog'])for(const path of [0,1]){
  const g=new Game()
  g.coins=800;g.wave=kind==='konge'?10:7
  g.build(0,6);g.upgrade(0);g.upgrade(0,path)
  g.start()
  if(kind==='konge'){
    g.enemies=[g.boss];g.queue=[];g.reserve=0
    Object.assign(g.boss,{d:0,...g.route.at(0)})
  }
  let loss=0
  g.event=(event,e)=>{if(event==='leak')loss+=e.hp}
  g.lives=100
  while(g.state==='running'){
    if(path&&g.spent>=(kind==='konge'?0:10)&&g.canCast(0))g.castTower(0)
    g.tick(1/60)
  }
  console.log(kind,path,'Restliv hos passerede fjender',Math.round(loss),'passager',g.leaks.length)
}
