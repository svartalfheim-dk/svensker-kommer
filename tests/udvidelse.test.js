import test from 'node:test'
import assert from 'node:assert/strict'
import {Game, maps, towers, powers, troops, isAttack, canAim, total} from '../src/game.js'
import {helte} from '../src/helte.js'

function start(hero,types=[],event){
  const g=new Game(0,event)
  assert.ok(g.chooseHero(hero))
  assert.ok(g.placeHero(7))
  types.forEach((type,i)=>assert.ok(g.build(i,type)))
  g.start()
  return g
}
function run(g,seconds){
  for(let i=0;i<seconds*60;i++)g.tick(1/60)
}
function group(g){
  for(const [i,e] of g.enemies.entries()){
    e.x=g.pads[0].x+.12*i
    e.z=g.pads[0].z
    e.hp=1000
  }
  return g.enemies
}
test('De nye formationer ændrer rækkefølgen, men har samme fjender og belønning',()=>{
  const base=new Game()
  assert.equal(helte.length,13)
  assert.equal(powers.length,13)
  assert.equal(towers.length,12)
  assert.equal(maps.length,17)
  const expected={'Fikaløbere forrest':'r','Skjoldbærere forrest':'v','Rytterne først':'h'}
  for(let id=3;id<maps.length;id++){
    const g=new Game(id)
    let changed=false
    for(let i=1;i<=total;i++){
      base.wave=g.wave=i
      if(g.preview!==base.preview)changed=true
      assert.deepEqual([...g.preview].sort(),[...base.preview].sort())
      if(g.formation==='Hurtig afslutning')assert.equal(g.preview.at(-1),'r')
      if(expected[g.formation])assert.equal(g.preview[0],expected[g.formation])
    }
    assert.ok(changed)
  }
})
test('Gefion fanger de bageste og gemmer ubrugte furer til nye gæster',()=>{
  const g=start(4)
  g.enemies[2].type='b'
  g.enemies[3].type='b'
  assert.ok(g.rally())
  assert.equal(g.furrows,1)
  assert.equal(g.enemies[2].furrow,0)
  const last=g.enemies.at(-1)
  run(g,1)
  assert.ok(Math.abs(last.d-.25*last.stats.speed)<.001)
  assert.ok(g.enemies.at(-1).furrow>0)
  assert.equal(g.furrows,0)
  run(g,6);assert.ok(g.enemies.every(e=>!e.furrow))
})
test('Bronzekopien er midlertidig og giver hverken salgsguld eller indtægt',()=>{
  let disappeared=0
  const g=start(5,[5],name=>{if(name==='dissolve')disappeared++})
  assert.ok(!g.rally()&&!g.used&&g.rallyBlock)
  assert.ok(g.build(3,6))
  assert.ok(g.rally())
  const p=g.pads.find(p=>p.tower?.copy)
  assert.ok(!p.hero)
  assert.equal(p.tower.type,6)
  assert.equal(g.refund(p.i),0)
  assert.ok(!g.upgrade(p.i)&&!g.sell(p.i)&&!g.build(p.i,0))
  run(g,60)
  assert.equal(g.wave,2)
  assert.equal(g.payout,25)
  assert.equal(p.tower,null)
  assert.equal(disappeared,1)
})
test('En kopi kræver en ledig plads og ryddes også ved nederlag',()=>{
  const g=start(5,[0])
  g.coins=1000
  for(let i=1;i<g.pads.length;i++)if(i!==g.heroPad)assert.ok(g.build(i,0))
  assert.ok(!g.rally()&&!g.used)
  g.sell(6)
  assert.ok(g.rally())
  assert.ok(g.pads[6].tower.copy)
  g.lives=1
  g.enemies[0].d=g.route.length
  g.tick(1/60)
  assert.equal(g.state,'lost')
  assert.equal(g.pads[6].tower,null)
})
test('Arnes rabat og fulde salg gælder hver én gang og kan ikke skabe penge',()=>{
  const g=start(6,[5,0])
  assert.ok(g.rally())
  assert.equal(g.refund(0),45)
  assert.ok(g.sell(0)&&g.fullRefund)
  assert.equal(g.price(4),125)
  assert.equal(g.price(6),135)
  const before=g.coins
  assert.ok(g.build(3,6))
  assert.equal(g.price(6),150)
  assert.equal(g.refund(3),135)
  assert.ok(g.sell(3))
  assert.equal(g.coins,before)
  assert.equal(g.refund(1),56)
})
test('Dagmar tager kun det næste tab, også når to passerer samtidigt',()=>{
  const g=start(7)
  g.rally()
  const [a,b]=g.enemies
  a.stats=troops.b
  a.d=b.d=g.route.length
  g.tick(1/60)
  assert.equal(a.loss,6)
  assert.equal(b.loss,1)
  assert.equal(g.shield,0)
  assert.equal(g.lives,13)
})
test('Solstrejf giver kun ekstra guld til fjender i sollyset',()=>{
  const g=start(8)
  run(g,1)
  g.rally()
  const [a]=g.enemies
  const b=g.enemies.at(-1)
  a.hp=b.hp=0
  g.tick(1/60)
  assert.equal(g.coins,350+2*troops.s.bounty+2)
  run(g,6.1)
  g.enemies[0].hp=0
  g.tick(1/60)
  assert.equal(g.coins,350+3*troops.s.bounty+2)
})
test('Et ekko forstærker kun første træf på hver svensker',()=>{
  const g=start(9,[0])
  const [a,b]=group(g)
  g.rally()
  g.strike(g.pads[0]);g.strike(g.pads[0])
  assert.equal(a.hp,1000-24-2*towers[0].hit)
  assert.equal(a.echo,0)
  assert.equal(b.echo,6)
})
test('Tre riger vælger forskellige forsvar og nulstiller ikke deres normale ventetid',()=>{
  const hits=[]
  const g=start(10,[0,0,7],(name,d)=>{if(name==='shot')hits.push(d.p.tower.type)})
  group(g)
  for(const p of g.pads.slice(0,3)){
    p.x=g.enemies[0].x
    p.z=g.enemies[0].z
    p.tower.cd=1
  }
  g.rally()
  assert.deepEqual(hits.sort(),[0,7])
  assert.equal(g.pads[0].tower.cd,1)
})
test('Kompasnålen ændrer målet midlertidigt og sender to gnister videre',()=>{
  const g=start(11,[0])
  const enemies=group(g)
  enemies[3].hp=1400
  g.rally();g.strike(g.pads[0])
  assert.equal(enemies[3].hp,1388)
  assert.equal(enemies.filter(e=>e.hp===997).length,2)
  assert.equal(g.pads[0].tower.aim,0)
})
test('Paukeslag skifter tårn, og et solgt tårn får ingen flere ture',()=>{
  const shots=[]
  const g=start(12,[0,6],(name,d)=>{if(name==='shot')shots.push(d.p.i)})
  for(const p of g.pads.slice(0,2)){p.tower.cd=30;p.tower.stats.range=75}
  g.rally()
  run(g,1.5)
  assert.deepEqual(shots,[1,0])
  g.sell(1)
  run(g,4)
  assert.deepEqual(shots,[1,0,0])
})
test('Solspejlet samler styrke, mister den ved målskift og virker med en klokke',()=>{
  const g=start(0,[6])
  assert.ok(g.build(2,4))
  const p=g.pads[0]
  assert.equal(p.tower.boost,.25)
  const [a,b]=group(g)
  for(let j=0;j<6;j++)g.strike(p)
  assert.equal(1000-a.hp,12+15+18+21+24+24)
  a.hp=0
  g.strike(p)
  assert.equal(1000-b.hp,12)
  for(const t of [6,7,8]){
    assert.ok(isAttack(t))
    assert.equal(canAim(t),t!==8)
  }
})
test('Runer forstærker andre tårne, to runer kan ikke ganges sammen',()=>{
  const g=start(0,[7,7,0])
  const [a]=group(g)
  for(const p of g.pads.slice(0,3)){p.x=a.x;p.z=a.z}
  g.strike(g.pads[0]);g.strike(g.pads[1])
  const before=a.hp
  g.strike(g.pads[2])
  assert.ok(Math.abs(before-a.hp-1.35*12)<1e-6)
  assert.equal(a.mark,3)
})
test('Vindmøllen skubber tre ad gangen, men Kong Kanel står fast',()=>{
  const g=start(0,[8])
  const [a,b,c,d]=group(g)
  a.type='b'
  g.strike(g.pads[0])
  assert.equal(a.stop,0)
  assert.ok(b.stop>0&&c.stop>0)
  assert.equal(d.hp,1000)
  const old=b.d
  run(g,.15)
  assert.ok(b.d<old)
})
