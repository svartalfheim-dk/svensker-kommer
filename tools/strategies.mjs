// Sammenlign faste indkøb med samme startkapital, angrebspladser og bølger.
// Brug --json for at få alle målinger. --sekund=15 flytter aktiveringen.
import assert from 'node:assert/strict'
import {Game, maps, towers, total} from '../src/game.js'
import {helte} from '../src/helte.js'

// Indeks er nulbaserede. Hver bane har to reserverede pladser, så ændringer i
// rutedækning fra flyttede angrebstårne ikke forveksles med en støtteeffekt.
const planer=[
  {angreb:[2,3,1,5,7,4,0], klokke:8, mønt:6},
  {angreb:[3,6,2,1,0,4,8], klokke:5, mønt:7},
  {angreb:[1,6,7,0,3,2,5,9], klokke:8, mønt:4}
]
const forsøg=[
  {navn:'Uden støtte'},
  {navn:'Rådhusklokken', klokke:true},
  {navn:'Tidlig mønt', mønt:1},
  {navn:'Sen mønt', mønt:5},
  {navn:'Tidlig mønt + klokke', mønt:1, klokke:true}
]
const sekund=Number(process.argv.find(arg=>arg.startsWith('--sekund='))?.split('=')[1]??8)
assert.ok(Number.isFinite(sekund)&&sekund>=0,'Vælg et sekund fra 0 og opefter')
const opstillinger=['Udvalgte pladser','Nærmest start','Nærmest mål']
function spil(bane,opstilling,valg,helt){
  const g=new Game(bane)
  assert.ok(g.chooseHero(helt??0))
  const plan={...planer[bane],angreb:planer[bane].angreb.slice()}
  assert.ok(g.placeHero(plan.angreb.pop()))
  if(opstilling){
    const [x,z]=g.map.route.at(opstilling===1?0:-1)
    const afstand=i=>Math.hypot(g.pads[i].x-x,g.pads[i].z-z)
    plan.angreb=plan.angreb.toSorted((a,b)=>afstand(a)-afstand(b))
  }
  const række=[1,0,2,3,1,0,3,2]
  const kø=[]
  let længst=0
  const måling={bane:g.map.name,opstilling:opstillinger[opstilling],valg:valg.navn,helt:helt===null?'Ingen aktivering':helte[helt].navn,
    tidspunkt:helt===null?null:sekund,aktiveringer:0,
    møntKøbt:null,klokkeKøbt:null,livFør5:null,kapitalFør10:null}
  const køb=i=>[plan.angreb[i],række[i]]
  const løft=i=>[plan.angreb[i]]
  kø.push(køb(0),køb(1))
  if(valg.klokke)kø.push([plan.klokke,4])
  kø.push(køb(2),løft(0),løft(1),køb(3),løft(2),løft(3),løft(0),løft(1),løft(2),løft(3))
  for(let i=4;i<plan.angreb.length;i++)kø.push(køb(i),løft(i),løft(i))
  for(let nr=1;nr<=total&&!g.done;nr++){
    assert.equal(g.wave,nr)
    if(nr===5)måling.livFør5=g.lives
    // Udskyd øvrige køb, hvis opsparingen til den sene mønt kræver en ekstra bølge.
    if(valg.mønt===nr)kø.unshift([plan.mønt,5])
    if(nr===total){
      if(måling.møntKøbt)assert.ok(g.sell(plan.mønt))
      // Kapital er guld på hånden plus investeringen i de tilbageværende tårne.
      måling.kapitalFør10=g.coins+g.pads.reduce((sum,p)=>sum+(p.tower?.invested??0),0)
    }
    while(kø.length){
      const [i,type]=kø[0]
      const pris=type===undefined?g.pads[i].tower.stats.upgrade:towers[type].cost
      if(g.coins<pris)break
      assert.ok(type===undefined?g.upgrade(i):g.build(i,type))
      if(type===4)måling.klokkeKøbt=nr
      if(type===5)måling.møntKøbt=nr
      kø.shift()
    }
    g.start()
    while(g.state==='running'){
      if(helt!==null&&!g.used&&g.spent>=sekund&&g.rally())måling.aktiveringer++
      g.tick(1/60)
      for(const e of g.enemies)længst=Math.max(længst,e.d)
      assert.ok(g.spent<180,'Bølgen stoppede ikke')
    }
  }
  assert.ok(g.done)
  const fremdrift=g.lives<20?100:Math.round(1000*længst/g.route.length)/10
  return {...måling,sejr:g.state==='won',bølge:g.wave,liv:g.lives,tid:Math.round(g.time),fremdrift}
}
const resultater=[]
for(let op=0;op<opstillinger.length;op++)for(let i=0;i<planer.length;i++){
  for(const valg of forsøg)for(const h of [null,0,1,2,3])resultater.push(spil(i,op,valg,h))
}
if(process.argv.includes('--json'))console.log(JSON.stringify(resultater,null,2))
else{
  console.log('Slutliv uden aktivering og med hver helt efter',sekund,'sekunder. Tallet i parentes er bølgen ved nederlag.')
  const kort=r=>r.sejr?String(r.liv):'0 ('+r.bølge+')'
  for(const opstilling of opstillinger){
    console.log(opstilling)
    const data=resultater.filter(r=>r.opstilling===opstilling)
    console.table(data.filter(r=>r.helt==='Ingen aktivering').map(r=>{
      const gruppe=data.filter(t=>t.bane===r.bane&&t.valg===r.valg)
      return {bane:r.bane,valg:r.valg,...Object.fromEntries(gruppe.map(t=>[t.helt,kort(t)])),
        'Kapital før 10 uden evne':r.kapitalFør10??'–','Rute nået uden evne':r.fremdrift+' %'}
    }))
  }
}
