import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,towers,powers,attackRate} from '../src/game.js'
import {towerText,heroText,finalRankText,pulseText,powerScope} from '../src/forklaring.js'
import {trayLimit,tickBaker,bakeSeconds,initialPastries} from '../src/nye-forsvar.js'

test('Alle forsvar og helte har en virkning, et råd og deres egen bemærkning',()=>{
  const jokes=new Set()
  function check(text){
    for(const v of Object.values(text)){
      assert.equal(typeof v,'string')
      assert.ok(v.trim())
      assert.doesNotMatch(v,/NaN|undefined/)
    }
    jokes.add(text.joke)
  }
  const g=new Game()
  for(const i of towers.keys()){
    for(const [rank,path] of [[1,0],[2,0],[3,0],[3,1]])check(towerText(g,i,rank,path))
  }
  for(const i of powers.keys()){
    check({...heroText(i),scope:powerScope[i],pulse:pulseText(i)})
  }
  assert.equal(jokes.size,towers.length+powers.length)
  assert.match(towerText(g,10).joke,/ristede løg/)
})

test('Kronkringlens kast og bakke følger begge veje på niveau 3',()=>{
  const g=new Game()
  for(const [rank,path] of [[1,0],[2,0],[3,0],[3,1]]){
    const stats=g.specs(11,rank,false,path),{summary}=towerText(g,11,rank,path)
    assert.ok(summary.includes(stats.hit+' livspoint'))
    assert.ok(summary.includes('op til '+trayLimit({stats})))
    assert.ok(summary.includes('hver bølge med '+initialPastries))
    assert.ok(summary.includes(String(bakeSeconds).replace('.',',')+' sekund'))
  }
  assert.ok(finalRankText(g,11).includes(String(g.specs(11,3).hit)))
})

test('Klokke, Kimning og Stjernekort påvirker bagetiden i samme forhold som kastene',()=>{
  const g=new Game()
  g.coins=2000
  assert.ok(g.chooseHero(3)&&g.placeHero(8))
  assert.ok(g.build(0,11)&&g.build(2,4)&&g.upgrade(2)&&g.upgrade(2,1))
  g.start()
  assert.ok(g.rally()&&g.castTower(2))
  const baker=g.pads[0].tower,rate=attackRate(g,baker)
  assert.equal(rate,1.35*1.4*2)
  tickBaker(baker,bakeSeconds/rate-.001,rate)
  assert.equal(baker.pastries,initialPastries)
  tickBaker(baker,.001,rate)
  assert.equal(baker.pastries,initialPastries+1)
})

test('Mønten viser prisen og ventetiden i den valgte spiltype',()=>{
  for(const mode of ['quick','easy','normal','hard']){
    const g=new Game(0,()=>{},mode),{cost,income}=g.specs(5)
    const {summary,tip}=towerText(g,5)
    assert.ok(summary.includes(income+' guld'))
    assert.ok(tip.includes(Math.ceil(cost/income)+' hele bølger'))
    assert.ok(finalRankText(g,5).includes(g.specs(5,3,false,1).income+' guld'))
  }
})
