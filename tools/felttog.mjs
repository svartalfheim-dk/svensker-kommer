// Kør med node tools/felttog.mjs [easy|normal|hard] [vagt|...] [banenumre, fx 0,1,2].
// Første kørsel aflæser spillefladen via udviklingsserveren og gemmer felterne i .tur-felter.json.
import {chromium} from 'playwright'
import {Game,maps} from '../src/game.js'
import {crowding} from '../src/placement.js'
import {modes} from '../src/felttog.js'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const cache='.tur-felter.json'
async function fieldsFromBrowser(){
  const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
  try{
    const page=await b.newPage({viewport:{width:1366,height:768}})
    await page.goto('http://127.0.0.1:4180')
    await page.waitForFunction(()=>window.app)
    const fields=[]
    for(const id of maps.keys())fields.push(await page.evaluate(i=>{
      app.load(i,true)
      const g=app.game,points=[],result=[]
      for(let d=0;d<g.route.length;d+=.5)points.push(g.route.at(d))
      const visible=g.terrain.sight(app.view.angle,app.view.pitch)
      for(let x=-25;x<=25;x+=.5)for(let z=-20;z<=20;z+=.5){
        if(!g.site(x,z,8).ok||!visible(x,z))continue
        const {x:u,y:v}=app.view.project(x,0,z)
        if(u<60||v<110||u>1280||v>670)continue
        const covered=points.filter(p=>Math.hypot(x-p.x,z-p.z)<6)
        if(covered.length>=10)result.push({x,z,score:covered.length})
      }
      return result.sort((a,b)=>b.score-a.score)
    },id))
    writeFileSync(cache,JSON.stringify(fields))
    return fields
  }finally{await b.close()}
}

export async function campaignFields(){
  return existsSync(cache)?JSON.parse(readFileSync(cache)):fieldsFromBrowser()
}

export const decks={
  sne:[2],kringle:[11],poelse:[10],lygte:[9],rune:[7],vind:[8],sollys:[1,2,0,3,4,6,7,2,1,3],skagen:[1,2,0,3,4,6,9,2,11,6,10,0],vagt:[0],tivoli:[1],lyn:[3],par:[0,3],frost:[2,3],sol:[6],toLyn:[3,3],
  blandet:[0,3,2,1,6,4,0,3,2,1,6,0],ny:[0,9,10,3,2,4,6,1,11,0,3,7],
  aktiv:[0,3,2,1,6,4,0,3,2,1,6,0],tycho:[0,3,2,1,6,4,0,3,2,1,6,0],
  kulde:[3,2,0,1,4,6,3,0,7,2],fest:[1,2,0,3,4,6,7,2,1,3],opsparing:[0,5,3,2,1,4,6,0,3,2,1,6],
  and:[0,3,2,1,6,4,0,3,2,1,6,0],fyr:[3,0,2,6,4,9,10,1,11,0,7],bager:[11,3,2,0,6,4,9,10,1,11,0,3],
  taktik:[3,0,2,1,4,6,0,7,3,9,2,0],kiosk:[0,3,10,2,1,4,6,9,0,3,2,11],
  grene:[0,3,2,1,6,4,0,3,2,1,6,0]
}
export function play(fields,id,mode,name,options={}){
  const g=new Game(id,undefined,mode)
  const order=options.order||decks[name]
  if(!order)throw Error('Ukendt opstilling '+name)
  const active=options.active??['aktiv','tycho','sollys','skagen','kulde','fest','ny','opsparing','grene','and','taktik','fyr','kiosk','bager'].includes(name)
  const spots=fields[id],ids=[]
  g.terrain=()=>''
  const place=type=>{
    const p=spots.find(p=>!crowding(g.pads,p.x,p.z,type))
    return p?g.locate(g.site(p.x,p.z,type),type):-1
  }
  g.chooseHero(options.hero??(['tycho','taktik','fyr'].includes(name)?3:name==='and'?2:['sollys','skagen'].includes(name)?8:0))
  g.placeHero(place(-1))
  const rows=[]
  while(!g.done){
    for(let n=0;n<spots.length;n++){
      if(name==='toLyn'&&n>=2)break
      const type=order[n%order.length]
      if(!ids[n]){
        if(type===5&&n>=order.length)break
        if(g.coins<g.price(type))break
        const i=place(type)
        if(i<0||!g.build(i,type))break
        ids[n]=g.pads[i]
      }
      const p=ids[n]
      if(p.tower.type===6&&['taktik','kiosk','fyr','bager'].includes(name))p.tower.aim=1
      while(p.tower.rank<3){
        const branch=(name==='grene'||(options.branches??(['taktik','kiosk','fyr','bager'].includes(name)?[2,9,10,11]:[])).includes(type))&&p.tower.rank===2
        if(!g.upgrade(p.i,branch?1:0))break
      }
      if(p.tower.rank<3)break
    }
    const w=g.wave
    g.start()
    let max=0
    while(g.state==='running'){
      if(active){
        if(!g.used&&g.enemies.some(e=>e.d>g.route.length*.48))g.rally()
        if(!g.burstUsed&&g.heroRank===3&&g.spent>8)g.burst()
        if(g.spent>7)for(const p of ids)if(g.canCast(p.i))g.castTower(p.i)
      }
      g.tick(options.dt||1/60)
      options.onTick?.(g)
      if(options.detail)for(const e of g.enemies)max=Math.max(max,e.d/g.route.length)
      if(g.spent>180)throw Error('bølge hænger '+[mode,id,w])
    }
    if(options.detail)rows.push({w,lives:g.lives,coins:g.coins,n:ids.length,max:Math.round(max*100),leaks:g.leaks.map(e=>e.type).join('')})
    if(g.state==='won'&&options.endless)g.continueEndless()
    if(w>=options.stop)break
  }
  return {mode,id,name,lives:g.lives,w:g.wave,time:Math.round(g.time),won:g.state==='won'||g.endless&&g.wave>modes[mode].waves,rows}
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const fields=await campaignFields()
  const [mode='hard',names='vagt,tivoli,lyn,blandet,aktiv,ny',ids=Array.from(maps.keys()).join(',')]=process.argv.slice(2)
  for(const name of names.split(',')){
    const results=ids.split(',').map(id=>play(fields,+id,mode,name,{detail:!ids.includes(','),endless:!!process.env.FRIT}))
    if(!ids.includes(','))console.table(results[0].rows)
    console.log(mode,name,results.filter(g=>g.won).length,'sejre',results.map(r=>r.won&&!process.env.FRIT?'+'+r.lives:r.w).join(' '),'sek',Math.round(results.reduce((a,b)=>a+b.time,0)/results.length))
  }
}
