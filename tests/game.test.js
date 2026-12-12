import test from 'node:test'
import assert from 'node:assert/strict'
import {Game, maps, towers, specs, total} from '../src/game.js'
import {trial} from '../tools/balance.mjs'

test('Byg, opgradér og sælg uden at kunne bruge samme guld to gange',()=>{
  let g=new Game()
  assert.equal(g.coins,350)
  assert.ok(g.build(0,0))
  assert.equal(g.build(0,1),false)
  assert.equal(g.coins,275)
  assert.ok(g.upgrade(0));assert.ok(g.upgrade(0))
  assert.ok(!g.upgrade(0));assert.equal(g.coins,50)
  assert.ok(!g.build(1,1))
  assert.equal(g.refund(0),225)
  assert.ok(g.sell(0));assert.ok(!g.sell(0));assert.equal(g.coins,275)
  assert.ok(g.build(7,3))
  assert.equal(g.pads[7].tower.stats.range,towers[3].range*1.25)
})
test('Kongens kald udløber efter seks sekunder og kan ikke gentages i samme bølge',()=>{
  const g=new Game()
  assert.ok(!g.rally())
  g.start()
  assert.ok(g.rally());assert.ok(!g.rally())
  for(let i=0;i<361;i++)g.tick(1/60)
  assert.equal(g.buff,0)
  assert.ok(!g.rally())
  while(g.state==='running')g.tick(1/60)
  assert.equal(g.lives,10);g.start()
  assert.ok(g.rally())
})
test('De fire forsvar har forskellige effekter på en samlet gruppe',()=>{
  for(let type=0;type<4;type++){
    const g=new Game(),p=g.pads[0]
    g.build(p.i,type);g.start()
    g.enemies.forEach((e,i)=>{e.x=p.x+.34*i;e.z=p.z})
    g.strike(p)
    assert.equal(g.enemies.filter(e=>e.hp<e.max).length,[1,5,5,3][type])
    assert.equal(g.enemies.every(e=>e.slow>0),type===2)
    assert.ok(specs(type,3).hit>specs(type,1).hit)
  }
})
const strategies=[[2,3,5,0,4,7,8,1,6],[3,6,2,1,5,0,4,8,7],[1,6,0,3,7,2,5,8,9,4]]
for(let i=0;i<maps.length;i++){
  const name=maps[i].name
  test(name+' har tilgængelige byggepladser og en sammenhængende rute',()=>{
    const g=new Game(i)
    for(const p of g.pads){
      let nearest=Infinity,last=null
      for(let d=0;d<g.route.length;d+=.05){
        const q=g.route.at(d)
        if(last)assert.ok(Math.hypot(last.x-q.x,last.z-q.z)<.051)
        last=q;nearest=Math.min(nearest,Math.hypot(q.x-p.x,q.z-p.z))
      }
      assert.ok(nearest>1.75&&nearest<5.2,'Felt '+p.i+' ved '+nearest)
    }
  })
  test(name+' kan vindes med en blandet styrke og normale indtægter',()=>{
    assert.ok(trial(i,[1,0,2,3],strategies[i],'upgrade',8)>0)
  })
  test(name+' tabes uden forsvar, og spillet stopper ved nul liv',()=>{
    const g=new Game(i)
    for(let n=0;n<8000&&!g.done;n++){
      if(g.state==='ready')g.start()
      g.tick(1/60)
    }
    assert.equal(g.state,'lost');assert.equal(g.lives,0)
    assert.ok(g.wave<total)
    g.start();assert.ok(!g.build(1,0));assert.equal(g.state,'lost')
  })
}
