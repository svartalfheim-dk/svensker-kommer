// Kør node tools/branches.mjs eller tilføj --json for at få enkeltmålingerne.
import assert from 'node:assert/strict'
import {Game,maps,towers} from '../src/game.js'
import {helte} from '../src/helte.js'
import {strategies} from './plans.mjs'

const typer=[1,6,2,3,7,0,8,4,5]
function spil(bane,gren,sekund=null){
  let evner=0,glimt=0
  const flyvninger=[]
  const g=new Game(bane,(navn,data)=>{
    if(navn==='dragon')glimt++
    if(navn==='cast'){
      evner++
      if(data.type===6)flyvninger.push(g.wave)
    }
  })
  const pladser=[...strategies[bane]]
  assert.ok(g.chooseHero(bane%13))
  assert.ok(g.placeHero(pladser.pop()))
  // Køb Kanon og Solspejl. Opgradér først Solspejl, så Kanon. Herefter
  // færdiggøres ét tårn ad gangen. Mangler guld, ventes en hel bølge.
  const kø=[[pladser[0],typer[0]],[pladser[1],typer[1]]]
  const rækkefølge=[pladser[1],pladser[0],...pladser.slice(2)]
  for(const [n,i] of rækkefølge.entries()){
    if(n>=2)kø.push([i,typer[n]])
    const vej=gren==='blandet'?Number(n===0):gren
    kø.push([i],[i,undefined,vej])
  }
  while(!g.done){
    while(kø.length){
      const [i,type,valg]=kø[0]
      const pris=type===undefined?g.pads[i].tower.stats.upgrade:towers[type].cost
      if(g.coins<pris)break
      assert.ok(type===undefined?g.upgrade(i,valg):g.build(i,type))
      kø.shift()
    }
    g.start()
    while(g.state==='running'){
      if(!g.used&&g.spent>=8)g.rally()
      if(g.heroRank===3&&!g.burstUsed&&g.spent>=11)g.burst()
      if(sekund!==null&&g.spent>=sekund){
        for(const p of g.pads)if(g.canCast(p.i))g.castTower(p.i)
      }
      g.tick(1/60)
      assert.ok(g.spent<180,'Bølgen stoppede ikke')
    }
  }
  return {bane:g.map.name,helt:helte[g.hero].navn,plads:g.heroPad,gren,sekund,
    sejr:g.state==='won',liv:g.lives,bølge:g.wave,guld:g.coins,evner,flyvninger,glimt}
}

const baner=maps.map((_,i)=>({specialist:spil(i,0),aktiv:spil(i,1,5),ubrugt:spil(i,1),blandet:spil(i,'blandet',5),udenDrage:spil(i,'blandet')}))
const tider=[0,5,8,11,14,17,20].map(s=>s===5?baner[0].aktiv:spil(0,1,s))
if(process.argv.includes('--json'))console.log(JSON.stringify({baner,tider},null,2))
else{
  console.log('Slutliv på hver bane. 0 betyder nederlag.')
  console.table(baner.map(({specialist:s,aktiv:a,ubrugt:u,blandet:b,udenDrage:d})=>({
    bane:s.bane,helt:s.helt,specialist:s.liv,aktiv:a.liv,ubrugt:u.liv,blandet:b.liv,udenDrage:d.liv
  })))
  for(const gren of Object.keys(baner[0]))console.log(gren,baner.filter(b=>b[gren].sejr).length,'sejre')
  console.log('Første forsøg på at aktivere alle tårnevner i hver bølge på Christiansborg')
  console.table(tider.map(({sekund,liv,evner,glimt})=>({sekund,liv,evner,glimt})))
}
