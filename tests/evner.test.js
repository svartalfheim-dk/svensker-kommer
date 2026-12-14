import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,heroSkills,towerSkills,towers,powers,specs,total} from '../src/game.js'
import {helte} from '../src/helte.js'

function tick(g,seconds){
  for(let n=0;n<Math.round(60*seconds);n++)g.tick(1/60)
}
function move(g,e,d){
  Object.assign(e,{d,...g.route.at(d)})
}
// Stil fire fjender ved den første plads og én langt væk. Store tal på liv
// gør det muligt at måle hver effekt uden at fjenderne forlader bølgen.
function cluster(g){
  g.queue=[]
  for(const [i,e] of g.enemies.entries()){
    move(g,e,i===4?50:9-.15*i)
    e.stats={...e.stats,speed:0}
    e.hp=1000;e.max=1000
  }
  return g.enemies
}
function champion(id,level,events=[]){
  const g=new Game(0,(kind,data)=>events.push({kind,...data}))
  assert.ok(g.chooseHero(id))
  assert.ok(g.placeHero(0))
  for(let n=1;n<level;n++)assert.ok(g.trainHero())
  assert.equal(g.heroRank,level)
  return g
}
function active(g,i,type){
  assert.ok(g.build(i,type))
  assert.ok(!g.upgrade(i,1))
  assert.ok(g.upgrade(i))
  assert.ok(g.upgrade(i,1))
  return g.pads[i].tower
}
function clear(g){
  g.reserve=0
  g.queue=[]
  for(const e of g.enemies)e.hp=0
  g.tick(1/60)
}

test('Placeringen er gratis, entydig, flytbar mellem bølger og uforenelig med byggeri',()=>{
  const events=[],g=champion(0,1,events)
  assert.equal(g.coins,350)
  assert.equal(g.pads[0].tower,null)
  assert.ok(!g.build(0,0)&&!g.upgrade(0)&&!g.sell(0))
  const radius=g.heroRadius
  assert.ok(g.build(1,0))
  for(const i of [0,1,-1,3.5,'2',g.pads.length])assert.ok(!g.placeHero(i))
  assert.equal(g.heroPad,0)
  assert.ok(g.placeHero(7))
  assert.equal(g.heroRadius,radius*1.25)
  assert.equal(g.heroPad,7)
  assert.ok(g.build(0,0))
  assert.equal(g.pads.filter(p=>p.hero).length,1)
  g.start()
  assert.ok(!g.placeHero(2)&&!g.trainHero())
  clear(g)
  assert.ok(g.placeHero(2))
  assert.equal(g.heroXP,1)
  assert.equal(events.filter(x=>x.kind==='placeHero').length,3)
})
test('En fraværende helt giver ingen evner eller XP, men kan tilslutte sig senere',()=>{
  const g=new Game()
  assert.ok(!g.trainHero())
  g.start()
  assert.ok(!g.rally()&&!g.used&&g.rallyBlock)
  assert.ok(!g.burst()&&g.burstBlock)
  tick(g,60)
  assert.equal(g.lives,10)
  assert.equal(g.heroXP,0)
  assert.ok(g.placeHero(2))
  for(let i=1;i<=7;i++){
    g.start();clear(g)
    assert.equal(g.heroXP,i)
    assert.equal(g.heroRank,i>=7?3:i>=3?2:1)
  }
  g.start();clear(g)
  g.start();clear(g)
  assert.equal(g.state,'won')
  assert.equal(g.heroXP,9)
  assert.ok(!g.placeHero(8)&&!g.trainHero()&&!g.burst())
})
test('Helten optjener ingen erfaring ved et nederlag',()=>{
  const g=champion(1,1)
  g.start();g.lives=1
  move(g,g.enemies[0],g.route.length)
  g.tick(1/60)
  assert.equal(g.state,'lost')
  assert.equal(g.heroXP,0)
})
test('Træning køber kun manglende XP og kan hverken overtrække eller blive ved',()=>{
  const events=[],g=champion(0,1,events)
  assert.equal(g.trainCost,120)
  g.start();clear(g)
  assert.equal(g.trainCost,80)
  g.coins=79
  assert.ok(!g.trainHero())
  assert.equal(g.coins,79)
  g.coins=80
  assert.ok(g.trainHero())
  assert.equal(g.heroXP,3)
  assert.equal(g.coins,0)
  assert.equal(g.trainCost,220)
  g.start();clear(g)
  assert.equal(g.trainCost,165)
  g.coins=165;assert.ok(g.trainHero())
  assert.equal(g.heroXP,7)
  assert.equal(g.trainCost,0)
  assert.ok(!g.trainHero())
  assert.deepEqual(events.filter(x=>x.kind==='trainHero').map(e=>e.rank),[2,3])
})
test('På første niveau rammer pulsen højst tre i området med 1,65 sekund imellem',()=>{
  const events=[],g=champion(0,1,events)
  g.start();cluster(g)
  tick(g,1.6)
  assert.deepEqual(g.enemies.map(e=>e.hp),[994,994,994,1000,1000])
  assert.equal(g.enemies[0].stop,0)
  tick(g,.1)
  const pulses=events.filter(e=>e.kind==='pulse')
  assert.equal(pulses.length,2)
  assert.equal(pulses[0].color,powers[0].color)
  assert.equal(pulses[0].p,g.pads[0])
  assert.equal(pulses[0].radius,g.heroRadius)
  assert.ok(!g.burst()&&!g.burstUsed)
})
test('Helte og tårne har hver deres navne og forklaringer',()=>{
  for(const [entries,count] of [[heroSkills,helte.length],[towerSkills,towers.length]]){
    assert.equal(entries.length,count)
    for(const entry of entries){
      assert.equal(Object.keys(entry).length,4)
      assert.ok(Object.values(entry).every(s=>typeof s==='string'&&s.trim().length))
    }
    for(const key of [entries===heroSkills?'burst':'active',entries===heroSkills?'passive':'master']){
      assert.equal(new Set(entries.map(s=>s[key])).size,count)
    }
  }
})
for(const [id,skill] of heroSkills.entries()){
  test('Lokal bonus på niveau 2 · '+skill.passive,()=>{
    const g=champion(id,2)
    if(id===3||id===6){
      assert.ok(g.placeHero(5)&&g.build(7,0))
      const t=g.pads[7].tower
      if(id===3)assert.equal(g.range(t),t.stats.range*1.12)
      else assert.ok(t.roofTempo)
      assert.ok(g.placeHero(0))
      assert.equal(g.range(t),t.stats.range)
      assert.equal(t.roofTempo,false)
      return
    }
    if(id===10){g.build(2,0);g.pads[2].tower.cd=40}
    g.start()
    const [a,b,c,d,far]=cluster(g)
    if(id===2)b.stats={...b.stats,speed:1}
    if(id===4)b.type='h'
    if(id===7)b.max=3000
    if(id===11)b.hp=1200
    g.tick(1/60)
    if(id===0)assert.equal(a.stop,.25)
    if(id===1)assert.equal(d.hp,991)
    if(id===2)assert.equal(b.mult,.65)
    if(id===4)assert.equal(b.hp,982)
    if(id===5)assert.equal(a.rune,.25)
    if(id===7)assert.equal(b.hp,982)
    if(id===8){
      const gold=g.coins
      a.hp=far.hp=0
      g.tick(1/60)
      assert.equal(g.coins,gold+2*a.stats.bounty+1)
      assert.equal(g.sunCoins,1)
      return
    }
    if(id===9){tick(g,1.1);assert.equal(c.hp,985)}
    if(id===10)assert.equal(a.hp,989)
    if(id===11)assert.equal(b.hp,1179)
    if(id===12){tick(g,5);assert.equal(a.hp,955)}
    assert.equal(far.hp,1000)
    assert.ok(!g.burst()&&!g.burstUsed)
  })
  test('Områdeevne på niveau 3 · '+skill.burst,()=>{
    const events=[],g=champion(id,3,events)
    assert.ok(!g.burst()&&g.burstBlock)
    g.start()
    for(const e of g.enemies)move(g,e,50)
    assert.ok(!g.burst()&&!g.burstUsed&&g.burstBlock)
    const [a,b,c,d,far]=cluster(g)
    if(id===2)a.max=1400
    if(id===3)b.hp=1100
    if(id===4)c.type='b'
    if(id===8)a.sun=4
    if(id===9)g.pulseLeft=10
    assert.ok(g.burst()&&g.burstUsed)
    assert.ok(!g.burst()&&g.burstBlock)
    assert.equal(g.used,false)
    if(id===0){assert.equal(a.stop,3);assert.equal(a.hp,930)}
    if(id===1)assert.equal(a.hp,870)
    if(id===2)assert.equal(a.hp,860)
    if(id===3){assert.equal(b.hp,880);assert.equal(d.hp,950)}
    if(id===4){assert.equal(a.push,9);assert.equal(c.hp,850)}
    if(id===5){assert.equal(a.stop,6);assert.equal(d.stop,2)}
    if(id===6)assert.equal(a.hp,935)
    if(id===7){
      assert.equal(a.pardon,2)
      move(g,a,g.route.length)
      g.tick(1/60)
      assert.equal(g.lives,20)
    }
    if(id===8){assert.equal(a.hp,880);assert.equal(d.hp,940)}
    if(id===9){
      tick(g,3.1)
      assert.equal(a.hp,865)
      assert.equal(events.filter(e=>e.kind==='burst'&&e.repeat).length,2)
    }
    if(id===10)assert.equal(a.hp,955)
    if(id===11){assert.equal(a.hp,830);assert.equal(b.hp,965)}
    if(id===12){tick(g,1.2);assert.equal(d.hp,964)}
    const ability=events.find(e=>e.kind==='burst')
    assert.equal(ability.hero,id)
    if(id===3)assert.equal(ability.affected[0],b)
    if(id===11)assert.deepEqual(ability.affected.slice(0,2),[a,d])
    assert.ok(!ability.affected.includes(far))
    assert.equal(far.hp,1000)
    clear(g)
    assert.equal(g.quake,null);assert.equal(g.crescendo,0)
    assert.ok(!g.burst())
    g.start();cluster(g)
    assert.ok(!g.burstUsed&&g.burst())
  })
}

for(const [type,skill] of towerSkills.entries()){
  test('Specialisering og aktiv sidegren · '+skill.active,()=>{
    const events=[],g=new Game(0,(kind,data)=>events.push({kind,...data}))
    g.coins=10000
    const a=active(g,0,type),b=active(g,1,type)
    assert.ok(g.build(3,type)&&g.upgrade(3))
    assert.ok(!g.upgrade(3,2)&&!g.upgrade(3,true))
    assert.ok(g.upgrade(3))
    const master=g.pads[3].tower
    assert.equal(a.path,1)
    assert.equal(master.path,0)
    assert.equal(master.invested,a.invested)
    assert.equal(a.stats.tier,2)
    assert.equal(master.stats.tier,3)
    assert.deepEqual(a.stats,specs(type,3,false,1))
    assert.ok(!g.upgrade(0)&&!g.canCast(0)&&!g.castTower(0))
    g.start()
    const initial=g.enemies
    g.enemies=[]
    assert.ok(!g.castTower(0)&&g.castBlock)
    assert.equal(g.casts.size,0)
    g.enemies=initial
    const [e]=cluster(g)
    if(type===4)assert.ok(g.build(2,0))
    for(const i of [-1,3,'0',.1])assert.ok(!g.canCast(i)&&!g.castTower(i))
    assert.ok(!g.castTower(3))
    assert.ok(g.canCast(0)&&g.canCast(1)&&g.castTower(0))
    assert.ok(!g.canCast(0)&&!g.castTower(0)&&!g.canCast(1)&&!g.castTower(1))
    if(type===0){assert.equal(e.hp,860);assert.equal(e.stop,2)}
    if(type===1)assert.equal(e.hp,780)
    if(type===2){assert.equal(e.hp,950);assert.equal(e.stop,5)}
    if(type===3)assert.equal(e.hp,880)
    if(type===4)assert.equal(g.pads[2].tower.chime,7)
    if(type===5){
      const before=g.coins
      e.hp=0;g.tick(1/60)
      assert.equal(g.coins,before+e.stats.bounty+10)
    }
    if(type===6)assert.equal(g.dragon.left,7)
    if(type===7){assert.equal(e.rune,1);assert.equal(e.mark,7)}
    if(type===8){assert.equal(e.hp,925);assert.equal(e.push,8)}
    assert.equal(events.filter(e=>e.kind==='cast').length,1)
    assert.ok(g.sell(0))
    active(g,0,type)
    assert.ok(!g.canCast(0)&&!g.castTower(0))
    assert.equal(b.path,1)
    clear(g)
    assert.equal(g.dragon,null)
    assert.ok(!g.canCast(0))
    g.start()
    assert.ok(g.canCast(1))
  })
}
test('Ravdragen fuldfører sin flyvning efter salg og rammer en gruppe ti gange',()=>{
  const drops=[]
  const g=new Game(0,(name,data)=>{if(name==='dragon')drops.push(data)})
  g.coins=800
  active(g,6,6)
  g.start()
  const [a,b,c,d,far]=cluster(g)
  assert.ok(g.castTower(6))
  const x=g.dragon.x
  assert.ok(g.sell(6))
  tick(g,.5)
  assert.ok(g.dragon.x<x)
  assert.ok(Number.isFinite(g.dragon.angle)&&g.dragon.y>2)
  tick(g,6.45)
  assert.ok(g.dragon.left>0)
  tick(g,.1)
  assert.equal(g.dragon,null)
  assert.equal(drops.length,10)
  for(const shot of drops){
    assert.equal(shot.type,6)
    assert.ok(Number.isFinite(shot.p.x+shot.p.y+shot.p.z+shot.p.angle))
    assert.ok(shot.affected.length>1)
  }
  assert.equal(far.hp,1000)
  for(const e of [a,b,c,d])assert.equal(e.hp,520)
})

test('På Christiansborg kan man få en Ravdrage i fjerde bølge og vinde med normale indtægter',()=>{
  const flights=[],g=new Game(0,(name,data)=>{
    if(name==='cast'&&data.type===6)flights.push(g.wave)
  })
  assert.ok(g.placeHero(6))
  assert.ok(g.build(2,1)&&g.build(3,6))
  // Først Solspejl og Kanon. Øvrige tårne købes ét ad gangen og opgraderes helt.
  const plan=[[3],[2],[5,2],[0,3],[4,7],[7,0],[8,8],[1,4]]
  while(!g.done){
    while(plan.length){
      const [i,type]=plan[0]
      const t=g.pads[i].tower
      if(!t){if(!g.build(i,type))break}
      else if(t.rank<3){if(!g.upgrade(i,t.rank===2?1:0))break}
      else plan.shift()
    }
    g.start()
    while(g.state==='running'){
      if(g.spent>=8&&!g.used)g.rally()
      if(g.spent>=11){
        if(g.heroRank===3&&!g.burstUsed)g.burst()
        for(const p of g.pads)if(g.canCast(p.i))g.castTower(p.i)
      }
      g.tick(1/60)
    }
  }
  assert.equal(g.state,'won')
  assert.equal(g.heroXP,total)
  assert.deepEqual(flights,[4,5,6,7,8,9,10])
  assert.equal(g.dragon,null)
})
