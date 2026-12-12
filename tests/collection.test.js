import test from 'node:test'
import assert from 'node:assert/strict'
import {Game, maps, powers} from '../src/game.js'
import {steder,udflugter} from '../src/steder.js'
import {helte} from '../src/helte.js'

function run(g,seconds){
  for(let i=0;i<seconds*60;i++)g.tick(1/60)
}
test('Historiekort og quizzer har en navngiven kilde og ét korrekt svar',()=>{
  assert.equal(helte.length,powers.length)
  assert.equal(steder.length,maps.length)
  assert.ok(udflugter.length>=14)
  for(const entry of [...helte,...udflugter,...steder.flatMap(s=>s.kort)])assert.equal(new URL(entry.url).protocol,'https:')
  for(const s of steder){
    assert.equal(s.kort.length,3)
    for(const k of s.kort){
      assert.ok(k.kilde&&k.tekst&&k.sporgsmaal&&k.svar[k.rigtigt])
      assert.equal(new Set(k.svar).size,3)
    }
  }
})
test('Helt låses ved bølgestart. Erfaringen afgør niveauet uafhængigt af bølgen',()=>{
  const g=new Game()
  assert.equal(g.hero,0)
  assert.ok(g.chooseHero(1));assert.ok(g.chooseHero(3));assert.ok(!g.chooseHero(powers.length))
  assert.ok(g.placeHero(7))
  g.start();assert.ok(!g.chooseHero(2))
  assert.equal(g.hero,3);assert.equal(g.heroRank,1)
  g.wave=8;assert.equal(g.heroRank,1)
  g.heroXP=3;assert.equal(g.heroRank,2)
  g.heroXP=6;assert.equal(g.heroRank,2)
  g.heroXP=7;assert.equal(g.heroRank,3)
})
test('Kæmpeskridt flytter kun fronten tilbage og aldrig forbi begyndelsen',()=>{
  const g=new Game();assert.ok(g.placeHero(7));g.start();run(g,5)
  const before=g.enemies.map(e=>e.d)
  assert.ok(g.rally());assert.ok(!g.rally());run(g,.5)
  assert.ok(g.enemies[0].d<before[0]-5.9)
  assert.ok(g.enemies[5].d>before[5])
  assert.ok(g.enemies.every(e=>e.d>=0))
})
test('Kvantespring har et loft og giver kun guld én gang',()=>{
  const g=new Game();g.chooseHero(1);assert.ok(g.placeHero(7));g.start();run(g,2)
  g.rally();run(g,.1);assert.equal(g.kills,6);assert.equal(g.coins,374)
  run(g,1);assert.equal(g.coins,374)
})
test('Ællingeflokken påvirker de nuværende fjender, og trylleriet udløber',()=>{
  const g=new Game();g.chooseHero(2);assert.ok(g.placeHero(7));g.start();g.rally()
  const e=g.enemies[0],x=e.d
  run(g,1);assert.ok(Math.abs(e.d-x-.35*e.stats.speed)<.001)
  assert.equal(g.enemies.at(-1).duck,0)
  run(g,4.1);assert.equal(e.duck,0)
})
test('Stjernekort forlænger kun de angribende tårnes rækkevidde i seks sekunder',()=>{
  const g=new Game();g.chooseHero(3);g.build(1,0);g.build(2,4)
  const a=g.pads[1].tower,b=g.pads[2].tower
  assert.ok(g.placeHero(7));g.start();g.rally();assert.equal(g.range(a),a.stats.range*1.5)
  assert.equal(g.range(b),b.stats.range);run(g,6.1);assert.equal(g.range(a),a.stats.range)
})
test('Klokketårn giver kun den bedste bonus og reagerer på salg og opgradering',()=>{
  const g=new Game();g.build(1,4);g.build(2,0);g.build(3,4)
  const a=g.pads[2].tower
  assert.equal(a.boost,.25)
  g.coins=250;g.upgrade(1);assert.equal(a.boost,.4)
  g.sell(1);assert.equal(a.boost,.25);g.sell(3);assert.equal(a.boost,0)
})
test('Møntgården låser udbyttet ved bølgestart og kan ikke indløses to gange',()=>{
  const g=new Game()
  g.build(0,5);assert.equal(g.refund(0),45)
  g.start();assert.ok(g.build(1,5));run(g,60)
  assert.equal(g.wave,2);assert.equal(g.payout,25);assert.equal(g.coins,146)
  g.start();g.sell(0);assert.ok(g.upgrade(1));g.lives=100
  run(g,100);assert.equal(g.payout,25)
  g.start();run(g,100);assert.equal(g.payout,55)
})
test('Målvalg skifter mellem forreste, stærkeste og hurtigste',()=>{
  const g=new Game();g.build(1,0);g.build(2,2);g.start()
  const p=g.pads[1]
  assert.ok(!g.cycleAim(2))
  g.enemies.slice(0,3).forEach((e,i)=>{
    e.hp=i===1?150:100;e.x=p.x;e.z=p.z
    if(i===2)e.stats={...e.stats,speed:5}
  })
  for(let i=0;i<3;i++){
    const e=g.enemies[i],hp=e.hp
    g.strike(p);assert.ok(e.hp<hp);assert.ok(g.cycleAim(1))
  }
  assert.equal(p.tower.aim,0)
})
