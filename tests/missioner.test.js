import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,troops} from '../src/game.js'
import {missions,missionFor,setupMission,missionBuildBlock} from '../src/missioner.js'
import {waveGuide} from '../src/wave-guide.js'
import {roundState,loadRound,validJourney,journeyState} from '../src/progress.js'

function start(id,stage=0,event){
  const m=missions[id]
  const g=new Game(m.route[stage],event)
  g.trip={id,stage,hero:m.hero??0,types:m.types??[0,1,2,6],origin:0}
  setupMission(g)
  g.before=roundState(g)
  return g
}

test('Gamle og nye Københavnerrejser bruger stadig de almindelige ti optog',()=>{
  assert.equal(missionFor({}),missions.kbh)
  for(const i of missions.kbh.route){
    const g=start('kbh',i),normal=new Game(i)
    for(const id of ['kbh',undefined]){
      g.trip.id=id
      assert.equal(g.waveCount,10)
      assert.equal(g.coins,normal.coins)
      assert.equal(g.lives,normal.lives)
      for(let w=1;w<=10;w++)assert.deepEqual(g.planFor(w),normal.planFor(w))
    }
  }
})

test('Gratis bager koster intet, åbner ingen hændelser og overlever en genindlæsning',()=>{
  const g=start('bager',0,()=>assert.fail('Gave udløste en hændelse'))
  const saved=journeyState(g)
  assert.ok(validJourney(saved))
  const restored=loadRound(g.index,saved.round)
  restored.trip=saved.trip
  assert.deepEqual(roundState(restored),g.before)
  assert.equal(restored.coins,150)
  assert.equal(restored.pads.filter(p=>p.tower).length,1)
  const p=restored.pads.find(p=>p.tower)
  assert.equal(p.tower.type,11)
  assert.equal(restored.refund(p.i),0)
  assert.ok(restored.sell(p.i))
  assert.equal(restored.coins,150)
})

test('Fladpakken og dens to løbere skal standses, også med liv tilbage',()=>{
  for(const leak of ['r','f','fragment']){
    const g=start('bager')
    g.wave=3
    g.start()
    g.queue=[leak==='r'?'r':'f']
    g.spawn()
    let e=g.enemies.at(-1)
    if(leak==='fragment'){
      const sent=g.sent
      e.hp=0
      g.tick(1/60)
      const runners=g.enemies.filter(e=>e.fragment)
      assert.equal(runners.length,2)
      assert.ok(runners.every(e=>e.type==='r'&&e.stats.bounty===0))
      assert.equal(g.sent,sent)
      e=runners[0]
    }
    e.d=g.route.length
    g.tick(1/60)
    assert.ok(g.lives>0)
    if(leak==='r')assert.equal(g.state,'running')
    else{
      assert.equal(g.state,'lost')
      assert.match(g.missionFailure,leak==='f'?/Fladpakken/:/løber/)
    }
  }
})

test('Vasaløberne undgår frost. Den første passage koster skituren',()=>{
  const g=start('ski')
  assert.ok(g.build(0,2))
  g.start()
  const e=g.enemies.find(e=>e.type==='i')
  Object.assign(e,{x:g.pads[0].x,z:g.pads[0].z})
  g.strike(g.pads[0])
  assert.equal(e.hp,e.max)
  assert.equal(e.slow,0)
  e.d=g.route.length
  g.tick(1/60)
  assert.equal(g.state,'lost')
  assert.match(g.missionFailure,/frost/)
})

test('Man kan skifte mellem pølser og møller, når man har solgt de gamle',()=>{
  for(const [a,b] of [[8,10],[10,8]]){
    const g=start('ski')
    assert.ok(g.build(0,a)&&g.build(1,a))
    assert.ok(g.sell(0))
    const coins=g.coins
    assert.ok(!g.build(0,b))
    assert.equal(g.buildBlock,missionBuildBlock(g,b))
    assert.match(g.buildBlock,/Sælg/)
    assert.equal(g.coins,coins)
    assert.ok(g.sell(1)&&g.build(0,b))
    assert.equal(g.buildBlock,'')
  }
})

test('Klokken tæller for sig selv. Salg giver plads igen, og man må stadig opgradere',()=>{
  const g=start('ur')
  g.coins=1200
  for(const i of [0,1,2])assert.ok(g.build(i,0))
  assert.ok(!g.build(3,1))
  assert.match(g.buildBlock,/Tre/)
  assert.ok(g.build(3,4))
  assert.ok(!g.build(4,4))
  assert.match(g.buildBlock,/én Rådhusklokke/)
  assert.ok(g.upgrade(0)&&g.upgrade(3))
  assert.ok(g.sell(0)&&g.build(0,3))
  assert.ok(g.sell(3)&&g.build(4,4))
})

// Pladser aflæst fra browserens terræn med tools/felttog.mjs. Første
// koordinat er helten. Hvert køb er et indeks i holdet, og gentagelser
// opgraderer samme tårn. Nye eksemplarer har hvert sit indeks.
const trips={
  4:[[-10.5,5],[-13,4],[-7.5,4.5],[6,7],[-5,3],[-3,10.5]],
  9:[[10,6],[12.5,6.5],[-13,6],[6.5,6.5],[2.5,6.5],[-3.5,6.5]],
  3:[[10,4],[1.5,9],[-7,5.5],[7,2.5],[3,7]],
  10:[[7,6],[-10,2.5],[10,6],[12,.5],[-17.5,1],[-3,7]],
  11:[[3,7],[13,1],[.5,-.5],[11,-.5],[13.5,6.5],[14.5,4]],
  12:[[3.5,-6],[5,-4],[-7,5],[-5,7],[-1.5,8]]
}

function play(g,spots,team,order){
  const ids=g.pads.filter(p=>p.tower).map(p=>p.i)
  const visitors=[]
  g.onVisitor=type=>visitors.push(type)
  const place=(point,type)=>g.locate(g.site(...point,type),type)
  const label=g.trip.id+' · '+g.map.name
  assert.match(waveGuide(g)[1],/Placér helt/)
  assert.ok(g.placeHero(place(spots[0],-1)))
  assert.ok(!g.chooseHero(1)&&!g.build(0,5))
  let step=0
  const seen=new Set()
  for(let w=1;w<=g.waveCount;w++){
    assert.equal(g.wave,w)
    assert.equal(g.state,'ready',label+' · '+w)
    const {queue,name,hint}=g.plan
    assert.ok(queue.length>=5&&[...queue].every(id=>troops[id]))
    assert.deepEqual(waveGuide(g),[name,hint])
    assert.equal(g.newTroop,[...queue].find(id=>!seen.has(id)))
    assert.equal(visitors.length,0)
    for(const id of queue)seen.add(id)
    while(step<order.length){
      const n=order[step],type=team[n]
      if(ids[n]===undefined){
        if(g.price(type)>g.coins)break
        ids[n]=place(spots[n+1],type)
        assert.ok(g.build(ids[n],type),label+' · '+n)
      }else if(!g.upgrade(ids[n]))break
      step++
    }
    assert.ok(validJourney(journeyState(g)))
    g.start()
    assert.equal(visitors.join(''),queue.slice(0,5))
    while(g.state==='running'&&g.spent<120){
      if(!g.used){
        const waitForBox=g.trip.id==='bager'&&w===3
        if(g.enemies.some(e=>waitForBox?e.fragment:e.d>g.route.length*.48))g.rally()
      }
      if(!g.burstUsed&&g.heroRank===3&&g.spent>8)g.burst()
      g.tick(1/60)
    }
    assert.equal(g.state,w===g.waveCount?'won':'ready',label+' · '+w)
    // Fire kongelige løbere er allerede talt med i køen. Pakkernes er ekstra.
    const extra='rr'.repeat([...queue].filter(c=>c==='f').length)
    assert.deepEqual(visitors.sort(),[...queue,...extra].sort())
    visitors.length=0
    assert.equal(g.remaining,0)
    assert.equal(g.quiz,undefined)
    g.before=roundState(g)
  }
}

test('De korte missioner kan vindes uden quizguld, også med begge valg på skituren',()=>{
  play(start('bager'),[[7,6],null,[-10,2.5],[9.5,6]],[11,2,10],[1,2,0,2])
  play(start('ski'),[[-8,4],[8.5,5.5],[-10.5,5.5],[-8,6.5]],[2,8,0],[0,1,2,2,2])
  play(start('ski'),[[-8,4],[8.5,5.5],[-10,5.5],[-8,7]],[2,10,0],[0,1,2,2,2])
  const g=start('ur')
  play(g,[[1.5,9],[10,4],[7,2.5],[12.5,3],[9,6.5]],[3,0,4,1],[0,1,2,3,0,1,2,3,0])
  assert.equal(g.pads.find(p=>p.tower?.type===4).tower.neighbours,3)
})

for(const id of ['jylland','eventyr'])test(missions[id].name+' kan vindes med det foreslåede hold uden quizguld',()=>{
  for(const stage of [0,1,2]){
    const g=start(id,stage)
    play(g,trips[g.index],[0,1,2,6,0],[0,1,2,0,0,3,1,2,1,3,2,3,4,4,4])
  }
})
