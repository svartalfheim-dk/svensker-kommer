import test from 'node:test'
import {strategies} from '../tools/plans.mjs'
import assert from 'node:assert/strict'
import {Game,maps} from '../src/game.js'
import {loadRound,roundState,checkpoint,validRound} from '../src/progress.js'
import {losses} from '../src/expedition.js'
const tick=g=>g.tick(1/60)
function finish(g){
  for(let n=0;n<6000&&g.state==='running';n++){
    for(const e of g.enemies)e.hp=0
    tick(g)
  }
  assert.notEqual(g.state,'running')
}

test('Alle 170 optog holder det oprindelige dusørbudget og slutter uden ekstra fjender',()=>{
  const budget=[40,56,74,92,112,131,146,164,207,262]
  for(const i of maps.keys())for(let wave=1;wave<=10;wave++){
    let bounty=0,alerts=0,relief=0
    const g=new Game(i,(event,e)=>{
      if(event==='coin')bounty+=e.stats.bounty
      if(event==='fika')alerts++
      if(event==='relief')relief++
    })
    g.wave=wave
    const expected=g.preview.length
    g.start()
    finish(g)
    assert.equal(bounty,budget[wave-1])
    assert.equal(g.kills,expected)
    assert.equal(alerts,Number(wave===10))
    assert.equal(relief,alerts)
  }
})

test('Kongen varsler én gang, også hvis han falder eller går ud inden hjælpen når frem',()=>{
  for(const cause of ['half','dead','escaped']){
    const g=new Game()
    g.wave=10;g.start()
    const b=g.boss
    assert.equal(g.preview.split('b').length,2)
    assert.equal(b.stats.cost,8)
    if(cause==='escaped')b.d=g.route.length
    else b.hp=cause==='dead'?0:b.max/2
    tick(g)
    assert.equal(g.fika,3)
    if(cause==='half')b.hp=0
    for(let i=0;i<179;i++)tick(g)
    assert.equal(g.reserve,4)
    tick(g);tick(g)
    assert.equal(g.reserve,0)
    assert.equal(g.enemies.at(-1).type,'r')
    assert.ok(g.enemies.at(-1).d<.2)
    finish(g)
    assert.equal(g.lives,cause==='escaped'?12:20)
  }
})

test('Veteran kan kun hente én bonus og bruger ikke helteevnen igen',()=>{
  const g=new Game()
  g.wave=7;g.placeHero(2);g.start()
  assert.ok(g.rally())
  while(!g.breakLeft)tick(g)
  assert.equal(g.sent,9)
  assert.equal(g.queue.length,15)
  assert.equal(g.callNext(),false)
  g.veteran=true
  assert.ok(g.callNext())
  assert.equal(g.coins,374)
  assert.ok(!g.callNext()&&!g.rally())
  tick(g)
  assert.equal(g.sent,10)
})
test('Genindlæs og prøv igen uden dobbelt indkomst, træning eller brugte evner',()=>{
  const g=loadRound(0,null)
  g.placeHero(0);g.build(2,5)
  g.start();finish(g)
  g.before=roundState(g)
  assert.equal(g.before.coins,336)
  assert.ok(g.trainHero()&&g.build(3,0))
  const save=checkpoint(g)
  assert.ok(validRound(g.map,save))
  assert.ok(!validRound(g.map,{...save,before:save}))
  assert.ok(!validRound(g.map,{...save,before:{...save.before,wave:1}}))
  const restored=loadRound(0,structuredClone(save))
  for(let n=0;n<2;n++){
    const retry=loadRound(0,restored.before)
    assert.deepEqual(roundState(retry),g.before)
    assert.equal(retry.heroXP,1)
    assert.equal(retry.pads[3].tower,null)
    retry.start()
    assert.ok(retry.rally()&&!retry.rally())
    finish(retry)
    assert.equal(retry.heroXP,2)
    assert.equal(retry.coins,496)
  }
})
test('Passager måler faktisk tab og sidste dækning',()=>{
  const g=new Game()
  g.build(0,0)
  g.lives=1;g.start()
  for(let i=0;i<4000&&!g.done;i++)tick(g)
  assert.equal(g.state,'lost')
  assert.equal(g.leaks[0].loss,1)
  assert.ok(g.leaks[0].cover>0)
  assert.match(losses(g),/Blåfrakke/)
})

test('To hold kan gennemføre rejsen uden at låne andre tårne eller skifte helt',()=>{
  for(const [hero,types] of [[0,[1,0,2,3]],[2,[1,0,2,6]]]){
    for(const stage of [0,1,2]){
      const g=new Game(stage)
      g.hero=hero
      g.trip={hero,types,stage}
      const slots=[...strategies[stage]]
      assert.ok(g.placeHero(slots.pop()))
      assert.ok(!g.chooseHero(1)&&!g.build(slots[0],8))
      while(!g.done){
        for(const [j,n] of slots.entries()){
          g.build(n,types[j%4])
          while(g.upgrade(n)){}
        }
        g.start()
        for(let i=0;i<8000&&g.state==='running';i++){
          if(!g.used&&g.spent>=8)g.rally()
          if(!g.burstUsed&&g.heroRank===3&&g.spent>=11)g.burst()
          tick(g)
        }
        assert.notEqual(g.state,'running')
      }
      assert.equal(g.state,'won',hero+' på '+stage)
    }
  }
})
