import {Game,towers} from '../src/game.js'
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
export function trial(id,deck,order,strategy,boost=0,verbose=false){
  const g=new Game(id)
  order=order.slice()
  g.placeHero(order.pop())
  const pending=[]
  for(let i=0;i<order.length;i++){
    pending.push([order[i],deck[i%deck.length]])
    if(strategy==='upgrade')pending.push([order[i]],[order[i]])
    if(strategy==='mixed'&&i%3===2)for(let j=i-2;j<=i;j++)pending.push([order[j]])
  }
  for(let rank=0;rank<2;rank++)for(const p of order)pending.push([p])
  let summary=[]
  while(!g.done){
    for(let i=0;i<pending.length;){
      const [n,t]=pending[i]
      if(t===undefined?g.upgrade(n):g.build(n,t))pending.splice(i,1)
      else if(g.pads[n].tower?.rank===3)pending.splice(i,1)
      else i++
    }
    const before=g.wave
    g.start()
    while(g.state==='running'){
      if(boost&&!g.used&&g.spent>=boost)g.rally()
      g.tick(1/60)
    }
    summary.push([before,g.lives,g.coins,Math.round(g.spent),g.pads.map(p=>p.tower?p.tower.type+'·'+p.tower.rank:'  ').join(' ')])
  }
  if(verbose)console.log(summary)
  return g.state==='won'?g.lives:g.wave-11
}
const seeds=[ [2,3,5,0,4,7,8,1,6], [3,6,2,1,5,0,4,8,7], [1,6,0,3,7,2,5,8,9,4] ]
if(process.argv[1].endsWith('balance.mjs')){
  for(let id=0;id<3;id++){
    if(process.env.DETAIL)trial(id,[1,0,2,3],seeds[id],'mixed',0,true)
    for(let deck of [[0],[1],[2],[3],[0,1,2,3],[1,2,3,0],[1,0,2,3]]){
      const r=random(id+33)
      const list=Array.from({length:14},()=>trial(id,deck,seeds[id].slice().sort(()=>r()-.5),'mixed',0))
      console.log(id,deck.join(''),['spread','mixed','upgrade'].map(s=>[0,8,18].map(t=>trial(id,deck,seeds[id],s,t)).join('/')).join('   '),'random',list.filter(x=>x>0).length,'/14')
    }
  }
}
