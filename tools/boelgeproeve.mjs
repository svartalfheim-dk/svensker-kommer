import assert from 'node:assert/strict'
import {Game,maps,towers} from '../src/game.js'
import {helte} from '../src/helte.js'
import {strategies} from './plans.mjs'

// Kør node tools/boelgeproeve.mjs fra projektet. Se research/tower-defense.md for forsøgsnumre.
if(new Game().plan)console.warn('Historisk prøve. Brug version 827dcbb af spilkoden for at gentage de gamle målinger. På nyere versioner er forsøg 3 identisk med kontrollen.')
const typer=[1,6,2,3,7,0,8,4,5]
function spil(bane,gren,sekund=null,mode=0,shift=0){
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
  assert.ok(g.chooseHero(0))
  assert.ok(g.placeHero(pladser.pop()))
  pladser.push(...pladser.splice(0,shift))
  // Køb Tivolikanonen og Solvognen. Opgradér først Solvognen, så Tivolikanonen. Herefter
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
      if(mode===4&&type===6)g.cycleAim(i)
      kø.shift()
    }
    if(mode===3&&g.wave===10&&g.preview.split('b').length===3){
      const spawn=g.spawn.bind(g)
      g.spawn=(d)=>{spawn(d);let e=g.enemies.at(-1);if(e.type==='b'){e.max=e.hp*=2;e.stats={...e.stats,cost:16,bounty:48}}}
    }
    g.start()
    if(mode===3&&g.wave===10&&g.preview.split('b').length===3)g.queue.splice(g.queue.lastIndexOf('b'),1)
    let frame=0
    const views=[[390,844],[844,390],[1440,900]].map(([w,h])=>framing(g,w,h))
    while(g.state==='running'){
      if(!g.used&&g.spent>=(mode===5?3:mode===6?14:8))g.rally()
      if(g.heroRank===3&&!g.burstUsed&&g.spent>=11)g.burst()
      if(sekund!==null&&g.spent>=sekund){
        for(const p of g.pads)if(g.canCast(p.i))g.castTower(p.i)
      }
      const before=g.queue.length
      g.tick(1/60)
      if(mode===2&&before>g.queue.length)g.wait*=1.2
      if(frame++%6===0&&mode<4&&!shift)views.forEach((v,i)=>sample(g,v,stats[i],mode===1?.46:.19))
      assert.ok(g.spent<180,'Bølgen stoppede ikke')
    }
  }
  return {bane:g.map.name,helt:helte[g.hero].navn,plads:g.heroPad,gren,sekund,
    sejr:g.state==='won',liv:g.lives,bølge:g.wave,guld:g.coins,evner,flyvninger,glimt}
}


import {framing} from '../src/framing.js'
function sample(g,{angle:a,pitch,unit},m,width){
  const pts=g.enemies.filter(e=>e.hp>0).map(e=>{
    const d=e.id%2?-width:width,x=e.x+d*Math.cos(e.rot),z=e.z-d*Math.sin(e.rot)
    return [(x*Math.cos(a)-z*Math.sin(a))*unit,(x*Math.sin(a)+z*Math.cos(a))*unit*Math.sin(pitch),e.type]
  })
  for(const p of pts){
    const hit=Number(pts.some(q=>p!==q&&(p[0]-q[0])**2+(p[1]-q[1])**2<144))
    m[0]++;m[1]+=hit
    if(p[2]==='b'){m[2]++;m[3]+=hit}
  }
}
let stats
for(let mode=0;mode<11;mode++){
  stats=Array.from({length:3},()=>[0,0,0,0])
  const rows=maps.map((_,i)=>spil(i,mode>=7?'blandet':0,[0,8,14][mode-7]??null,mode))
  console.log(mode,rows.filter(r=>r.sejr).length,rows.map(r=>r.liv).join(','),mode<4?stats.map(([n,x,b,y])=>[x/n,y/b].map(v=>(v*100).toFixed(1)).join('/')).join(" "):"")
  if(!mode)console.log(rows.map(r=>r.bane).join(','))
}
let baseline
for(const mode of [0,7,8,9,10]){
  const rows=[1,2,3,4].flatMap(shift=>maps.map((_,i)=>spil(i,mode?'blandet':0,[0,8,14][mode-7]??null,mode,shift)))
  if(!mode)baseline=rows
  console.log("Flere og færre liv end specialist",mode,rows.filter((r,i)=>r.liv>baseline[i].liv).length,rows.filter((r,i)=>r.liv<baseline[i].liv).length)
  console.log("Andre placeringer",mode,rows.filter(r=>r.sejr).length,rows.filter(r=>r.liv===20).length,rows.reduce((n,r)=>n+r.liv,0))
}
