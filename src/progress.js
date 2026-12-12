import {Game,specs,powers,towers,total,maps} from './game.js'

const key=id=>'sk-kampagne-1-'+id
const valid=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
export function readProgress(){
  return maps.map((m,i)=>{
    try{
      const data=JSON.parse(localStorage.getItem(key(i)))
      if(!data||data.name!==m.name||!valid(data.wave,1,total)||!valid(data.hero,0,powers.length-1)
        ||!valid(data.lives,1,20)||!valid(data.coins,0,100000)||!valid(data.kills,0,1000)
        ||!Array.isArray(data.pads)||data.pads.length!==m.pads.length)return null
      if(data.pads.every(t=>!t||valid(t.type,0,towers.length-1)&&valid(t.rank,1,3)
        &&valid(t.aim,0,2)&&valid(t.invested,0,5000)))return data
    }catch{}
    return null
  })
}
// A reload during a wave returns the player to the exact purchase state before it started.
export function checkpoint(game){
  if(game.done){
    try{localStorage.removeItem(key(game.index))}catch{}
    return null
  }
  const {wave,coins,lives,kills,hero}=game
  const pads=game.pads.map(({tower:t})=>t?{
    type:t.type,rank:t.rank,invested:t.invested,aim:t.aim,cd:t.cd,angle:t.angle
  }:null)
  const data={name:game.map.name,wave,coins,lives,kills,hero,pads}
  try{localStorage.setItem(key(game.index),JSON.stringify(data))}catch{}
  return data
}
export function loadRound(id,saved,event){
  const game=new Game(id,event)
  if(saved){
    const {wave,coins,lives,kills,hero,pads}=saved
    Object.assign(game,{wave,coins,lives,kills,hero})
    for(const [i,t] of pads.entries())if(t){
      const p=game.pads[i]
      p.tower={type:t.type,rank:t.rank,invested:t.invested,aim:t.aim,
        cd:Number.isFinite(t.cd)?t.cd:0,angle:Number.isFinite(t.angle)?t.angle:0,
        focus:null,heat:0,copy:false,deposit:0,stats:specs(t.type,t.rank,p.y>0)}
    }
    game.syncSupport()
  }
  return game
}
