// Kør med npm run dev i et andet vindue. Hent lovlige jordfelter fra den tegnede by.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {Game,towers} from '../src/game.js'
import {strategies} from './plans.mjs'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
let fields
try{
  const page=await browser.newPage({viewport:{width:1366,height:768}})
  await page.goto('http://127.0.0.1:4180/')
  await page.waitForFunction(()=>window.app)
  fields=await page.evaluate(()=>[0,1,2,3].map(i=>{
    app.load(i,true)
    const g=app.game,points=[]
    for(let d=0;d<g.route.length;d+=.5)points.push(g.route.at(d))
    const result=[]
    const visible=g.terrain.sight(app.view.angle,app.view.pitch)
    for(let x=-25;x<=25;x+=.5)for(let z=-20;z<=20;z+=.5){
      if(!g.site(x,z,8).ok||!visible(x,z))continue
      const {x:u,y:v}=app.view.project(x,0,z)
      if(u<60||v<110||u>1280||v>670)continue
      const covered=points.flatMap((p,j)=>Math.hypot(x-p.x,z-p.z)<6?[j]:[])
      if(covered.length>=10)result.push({x,z,score:covered.length,first:covered[0],twice:covered.some((n,k)=>k&&n-covered[k-1]>4)})
    }
    return result
  }))
}finally{await browser.close()}

function play(i,hero,order,active,layout){
  const g=new Game(i)
  g.chooseHero(hero)
  const spots=[...strategies[i]]
  const available=fields[i].slice().sort((a,b)=>layout===1?b.score-a.score:layout===2?a.first-b.first:Number(b.twice)-Number(a.twice)||b.score-a.score)
  function place(type){
    if(!layout)return type<0?spots.pop():spots.shift()
    const pos=available.find(p=>g.site(p.x,p.z,type).ok)
    if(!pos)return -1
    return g.locate(g.site(pos.x,pos.z,type),type)
  }
  assert.ok(g.placeHero(place(-1)))
  const work=[...order,...[2,3,0].filter(t=>!order.includes(t))]
  const placed=[]
  let rank=0
  while(!g.done){
    while(placed.length<2||rank<work.length){
      if(placed.length<2||rank===placed.length){
        const type=work[placed.length]
        if(g.coins<towers[type].cost)break
        const n=place(type)
        if(n<0)break
        assert.ok(g.build(n,type))
        placed.push(n)
        if(placed.length<2)continue
      }
      const n=placed[rank<2?order.indexOf(rank===0?6:order.find(t=>t!==6)):rank]
      const a=g.pads[n].tower
      if(!g.upgrade(n,Number(active&&a.type===6&&a.rank===2)))break
      if(a.rank===3)rank++
    }
    g.start()
    while(g.state==='running'){
      if(!g.used&&g.spent>=8)g.rally()
      if(!g.burstUsed&&g.heroRank===3&&g.spent>=11)g.burst()
      if(active&&g.spent>=14)for(const n of placed)if(g.canCast(n))g.castTower(n)
      g.tick(1/60)
      assert.ok(g.spent<180)
    }
  }
  return g.lives
}
const results=[]
for(const i of fields.keys())for(const hero of [0,1,2])for(const layout of [0,1,2,3])for(const order of [[1,6],[6,0]]){
  const [sol,drage]=[false,true].map(a=>play(i,hero,order,a,layout))
  results.push({i,hero,layout,order:order.join(),sol,drage})
}
for(const key of ['i','hero','layout','order'])for(const val of new Set(results.map(r=>r[key]))){
  const rows=results.filter(r=>r[key]===val)
  console.log(key,val,rows.length,...['sol','drage'].map(k=>rows.filter(r=>r[k]>0).length),rows.filter(r=>r.sol>r.drage).length,rows.filter(r=>r.sol<r.drage).length)
}
for(const pred of [r=>r.sol>r.drage,r=>r.sol<r.drage])console.log(results.filter(pred).slice(0,3))
console.log('Budget uden indkøb eller tab')
let cash=350
for(let wave=1;wave<=10;wave++){
  const g=new Game()
  g.wave=wave
  g.start()
  const before=cash
  let bounty=0
  while(g.state==='running'){
    for(const e of g.enemies){e.hp=0;bounty+=e.stats.bounty}
    g.tick(1/60)
  }
  cash+=g.coins-350
  console.log(wave,before,bounty,cash)
}
