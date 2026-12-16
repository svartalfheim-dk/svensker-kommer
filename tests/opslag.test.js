import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,heroSkills,towers,towerSkills,powers,troops} from '../src/game.js'
import {helte} from '../src/helte.js'
import {profiles} from '../src/svenskere.js'
import {canHit} from '../src/felttog.js'
import {buildAdvice,heroEntries,lookup,towerEntries} from '../src/opslag.js'
import {waveGuide} from '../src/wave-guide.js'

function catalog(g){
  return {
    foes:Object.entries(profiles).map(([id,[look,find]])=>({name:troops[id].name,look,find})),
    towers:towers.map((t,i)=>({name:t.name,find:t.desc,skills:towerEntries(g,i)})),
    heroes:helte.map((h,i)=>({name:h.navn,find:h.art,skills:heroEntries(i)}))
  }
}

test('Alle enheder, opgraderinger og helteevner kan findes fra et andet kapitel',()=>{
  const g=new Game(),book=catalog(g)
  const search=query=>lookup(book,'foes','  '+query.toUpperCase()+'  ')[0]
  for(const [i,t] of towers.entries()){
    assert.equal(search(t.name).name,t.name)
    const s=towerSkills[i]
    for(const name of [s.master,s.active]){
      const hit=search(name)
      assert.equal(hit.name,t.name)
      assert.equal(hit.match.name,name)
      assert.equal(hit.match.level,3)
      assert.ok(hit.match.how.includes(String(g.specs(i,2).upgrade)))
    }
  }
  for(const [i,h] of helte.entries()){
    assert.equal(search(h.navn).name,h.navn)
    const s=heroSkills[i]
    for(const [j,name] of [powers[i].name,s.passive,s.burst].entries()){
      const hit=search(name)
      assert.equal(hit.name,h.navn)
      assert.equal(hit.match.name,name)
      assert.equal(hit.match.level,j+1)
      assert.ok(hit.match.desc)
    }
  }
  assert.match(search('Ravdrage').match.desc,/48 skade/)
  assert.match(search('Lysspektrum').match.how,/7 erfaring.*120 \+ 220/)
  assert.match(search('Guldregn').match.desc,/10 ekstra/)
  assert.match(lookup(catalog(new Game(0,undefined,'hard')),'heroes','Guldregn')[0].match.desc,/2 ekstra/)
})

test('Kendetegn og navne går forud for omtale i undtagelser',()=>{
  const book=catalog(new Game())
  assert.deepEqual(lookup(book,'towers','løber').map(r=>r.name).sort(),['Fikaløber','Vasaløber'])
  assert.equal(lookup(book,'heroes','ski')[0].name,'Vasaløber')
  assert.equal(lookup(book,'towers','Vasaløber').length,1)
  assert.deepEqual(lookup(book,'towers','?<>'),[])
  assert.equal(lookup(book,'towers',' '),book.towers)
})

test('Varslet slår den rigtige bølge op og modtrækkene følger spillets priser og hold',()=>{
  const g=new Game(0,undefined,'hard')
  g.coins=75
  g.wave=6
  assert.deepEqual(waveGuide(g).slice(2),['i',7])
  for(const [type,[,,counters]] of Object.entries(profiles)){
    for(const i of counters)assert.ok(canHit(i,{type}),type+' / '+towers[i].name)
  }
  assert.deepEqual(buildAdvice(g,10),{price:75,reason:'',missing:0})
  assert.equal(buildAdvice(g,8).missing,50)
  g.discount=15
  assert.equal(buildAdvice(g,8).missing,35)
  g.trip={id:'ski',types:[10,8,2,0]}
  assert.equal(buildAdvice(g,1).reason,'Uden for holdet')
  g.pads[0].tower={type:8}
  assert.match(buildAdvice(g,10).reason,/Sælg alle møller/)
})
