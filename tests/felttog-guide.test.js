import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,troops} from '../src/game.js'
import {visitors,debut,longModes} from '../src/felttog.js'
import {Banter,lines} from '../src/replikker.js'
import {waveGuide} from '../src/wave-guide.js'

test('Felttog varsler hver ny specialgæst før indkøb og igen ved ankomst',()=>{
  for(const mode of longModes){
    const g=new Game(0,undefined,mode)
    assert.ok(g.placeHero(2))
    for(const id of Object.keys(visitors)){
      g.wave=debut[id]-1
      const [title,tip]=waveGuide(g)
      assert.ok(title.includes(troops[id].name))
      assert.match(title,/næste bølge/i)
      g.wave++
      const [arrival,again]=waveGuide(g)
      assert.ok(arrival.includes(troops[id].name))
      assert.equal(again,tip)
      assert.ok(g.preview.includes(id))
    }
    g.wave=g.waveCount
    assert.match(waveGuide(g)[0],/alle liv/)
    g.endless=true
    g.wave+=10
    assert.doesNotMatch(waveGuide(g).join(' '),/alle liv|Finale/)
  }
})

test('Et modtræk fjerner advarslen om manglende tårne. Sene bølger viser særregler',()=>{
  const g=new Game(0,undefined,'hard')
  assert.ok(g.placeHero(2))
  assert.ok(g.build(0,0))
  g.wave=8
  assert.match(waveGuide(g)[0],/Kun helten.*Knækbrødsvagt/)
  assert.ok(g.build(1,1))
  assert.doesNotMatch(waveGuide(g)?.[0]??'',/Kun helten/)
  for(const wave of [42,63,69,80]){
    g.wave=wave
    assert.equal(waveGuide(g)[1],g.plan.hint)
  }
  g.start()
  assert.equal(waveGuide(g),undefined)
})

test('Nye figurer tager ordet ved ankomst, også efter bølge ti. Frit spil har replikker',()=>{
  const banter=new Banter()
  for(const id of Object.keys(visitors)){
    const g=new Game(0,undefined,'easy')
    g.wave=debut[id]
    g.start()
    const first=banter.next(g,.25)
    assert.equal(first.actor.type,id)
    assert.ok(lines[id].includes(first.text))
  }
  for(const wave of [41,101,1000,12345]){
    const g=new Game(0,undefined,'easy')
    g.endless=true
    g.wave=wave
    g.start()
    for(let i=0;i<80&&g.queue.length;i++)g.spawn()
    assert.ok(banter.next(g,.25)?.text)
  }
})
