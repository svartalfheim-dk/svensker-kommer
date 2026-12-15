import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,specs,towers,towerKeys,towerFor,canAim} from '../src/game.js'
import {skillTargets,towerSkill,tickSkills} from '../src/evner.js'
import {tickBaker} from '../src/nye-forsvar.js'
import {Effects} from '../src/fx.js'
import {loadRound,roundState} from '../src/progress.js'

function match(type,rank=1,path=0,mode='quick'){
  const events=[]
  const g=new Game(0,(kind,data)=>events.push({kind,...data}),mode)
  g.coins=10000
  assert.ok(g.build(0,type))
  if(rank>1)assert.ok(g.upgrade(0))
  if(rank===3)assert.ok(g.upgrade(0,path))
  g.start()
  const p=g.pads[0],t=p.tower
  g.queue=[]
  const example=g.enemies[0]
  g.enemies=[]
  function guest(dx,dz,type='s',speed=2){
    const e={...example,type,id:g.enemies.length,stats:{...example.stats,speed},
      hp:1000,max:1000,x:p.x+dx,z:p.z+dz,d:9-g.enemies.length/10}
    g.enemies.push(e)
    return e
  }
  return {g,p,t,guest,events}
}

test('Tre forsvar med hver sit valg og hver sin genvej',()=>{
  assert.deepEqual(towers.slice(9).map(t=>t.name),['Grisetåodde Fyr','Pølsevognen','Kronkringlen'])
  assert.deepEqual(towerKeys.slice(9),['i','j','l'])
  assert.deepEqual([9,10,11].map(canAim),[true,false,true])
  for(const type of [9,10,11]){
    assert.ok(towers[type].hit>0)
    assert.match(towerSkill(null,type).second,new RegExp('^'+specs(type,2).hit+' skade'))
  }
})

test('Fyrlyset rammer kun på samme side af fyret, inden for radius og højst en halv vejenhed fra linjen',()=>{
  for(const [rank,path,limit] of [[1,0,4],[3,0,6],[3,1,4]]){
    const {g,p,t,guest}=match(9,rank,path)
    const immune=guest(1.5,0,'l')
    const hits=[guest(2,0),guest(4,.5),guest(1,-.48),guest(6,0),guest(5,.3),guest(4,-.37)]
    const misses=[guest(-2,0),guest(2,.51),guest(10,0),immune]
    g.strike(p)
    assert.deepEqual(hits.map(e=>1000-e.hp),hits.map((_,i)=>i<limit?t.stats.hit:0))
    assert.ok(misses.every(e=>e.hp===1000))
  }
})

test('Fjordlys dækker også et sving, men springer luciabærere over',()=>{
  const {g,guest}=match(9,3,1)
  const lucia=guest(2,0,'l')
  assert.ok(!g.castTower(0))
  const targets=Array.from({length:11},(_,i)=>guest(2,i/2))
  assert.ok(g.castTower(0))
  assert.equal(lucia.hp,1000)
  assert.ok(targets.slice(0,10).every(e=>e.hp===905))
  assert.equal(targets[10].hp,1000)
})

test('Vognen serverer først til de hurtigste, og alle vogne deler ventetiden',()=>{
  const {g,p,guest}=match(10)
  const slow=guest(1,1,'v',1),fast=guest(2,1,'r',4),next=guest(1,2,'i',3),king=guest(1,0,'b',8)
  g.strike(p)
  assert.deepEqual([slow,fast,next,king].map(e=>e.stop),[0,.7,.7,0])
  assert.ok(g.build(1,10))
  const other=g.pads[1]
  other.x=p.x+1;other.z=p.z
  g.strike(other)
  assert.equal(slow.stop,.7)
  assert.deepEqual([fast.hp,next.hp,slow.hp,king.hp],[983,983,983,1000])
  for(let i=0;i<241;i++)g.tick(1/60)
  assert.ok(fast.served<=0)
})

test('Med det hele undgår gæster i karens og Kong Kanel',()=>{
  const {g,p,guest}=match(10,3,1)
  const king=guest(0,1,'b'),first=guest(3,0,'r',4)
  g.strike(p)
  assert.ok(!g.castTower(0))
  const others=Array.from({length:7},()=>guest(1,3))
  assert.deepEqual(skillTargets(g,0),others)
  assert.ok(g.castTower(0))
  assert.equal(first.stop,.7)
  assert.equal(king.stop,0)
  assert.ok(others.slice(0,6).every(e=>e.stop===3&&e.hp===935))
  assert.equal(others[6].stop,0)
})

test('Bageren venter på en ny kringle og kan aldrig lagre mere end bakken rummer',()=>{
  for(const [rank,path,limit] of [[1,0,4],[3,0,6],[3,1,4]]){
    const {g,p,t,guest}=match(11,rank,path)
    const e=guest(2,1)
    assert.equal(t.pastries,2)
    for(let i=0;i<3;i++)g.strike(p)
    assert.equal(e.hp,1000-2*t.stats.hit)
    assert.equal(t.pastries,0)
    tickBaker(t,.79,2)
    assert.equal(t.pastries,0)
    tickBaker(t,.01,2)
    assert.equal(t.pastries,1)
    tickBaker(t,60,1)
    assert.equal(t.pastries,limit)
    assert.equal(t.baking,0)
    e.hp=0;g.tick(1/60);g.start()
    assert.equal(t.pastries,2)
  }
})

test('Efter genindlæsning starter bageren med to kringler og bruger dem på vejen',()=>{
  const campaign=new Game()
  assert.ok(campaign.placeHero(5)&&campaign.build(0,11))
  const g=loadRound(0,roundState(campaign))
  g.start()
  const t=g.pads[0].tower
  assert.equal(t.pastries,2)
  assert.equal(t.baking,0)
  g.tick(1/60)
  assert.equal(t.pastries,1)
  for(let i=0;i<14;i++)g.tick(1/60)
  assert.equal(t.pastries,0)
})

test('Søndagsåbent rammer fire, fylder bakken og kan ikke gentages i samme bølge',()=>{
  const {g,p,t,guest}=match(11,3,1)
  const group=Array.from({length:5},()=>guest(1,1))
  g.strike(p)
  assert.equal(t.pastries,1)
  assert.ok(g.castTower(0))
  assert.equal(t.pastries,4)
  assert.equal(t.cd,0)
  assert.deepEqual(group.map(e=>e.hp),[910-t.stats.hit,910,910,910,1000])
  assert.ok(!g.castTower(0))
})

test('Aktive tårne rammer aldrig immune, heller ikke ved kædespring eller med dragen',()=>{
  for(const [type,immune] of [[0,'k'],[1,'c'],[2,'i'],[3,'m'],[6,'l'],[9,'l'],[10,'b']]){
    const {g,guest}=match(type,3,1)
    const protectedGuest=guest(2,1,immune)
    assert.equal(skillTargets(g,0).length,0)
    assert.ok(!g.castTower(0))
    const target=guest(2.1,1)
    assert.ok(g.castTower(0))
    if(type===6)tickSkills(g,.76)
    assert.ok(target.hp<1000)
    assert.equal(protectedGuest.hp,1000)
    assert.equal(protectedGuest.stop,0)
  }
})

test('Møntens tekster og ekstra guld følger den valgte grad',()=>{
  for(const long of [false,true]){
    const {g,guest,t}=match(5,3,1,long?'hard':'quick')
    assert.equal(t.deposit,long?10:55)
    const e=guest(2,0)
    assert.ok(g.castTower(0))
    assert.equal(e.goldMark,long?2:10)
    assert.ok(towerFor(g,5).max.includes(long?'15':'95'))
    assert.ok(towerSkill(g,5).activeDesc.includes(e.goldMark+' ekstra guld'))
  }
})

test('Effekter udgår fra modellernes lys og luger, også på et tag',()=>{
  for(const [type,height] of [[9,2.94],[10,1.62],[11,1.75]]){
    const {g,p,guest,events}=match(type)
    p.y=4
    guest(1,0);guest(2,0)
    g.strike(p)
    const fx={items:[]}
    Effects.prototype.emit.call(fx,'shot',events.find(e=>e.kind==='shot'))
    const q=fx.items[0]
    assert.equal(q.from.y,height+4)
    assert.ok(q.life>0)
    assert.equal(q.to.length,type===11?1:2)
  }
})
