import {heroSkills,powers,towerFor,trainingCost} from './game.js'
import {towerSkill} from './evner.js'
import {powerScope} from './forklaring.js'
import {missionBuildBlock} from './missioner.js'

// Brug kampens egne navne, priser og varianter. Søgning hører til hele bogen.
export function heroEntries(i){
  const s=heroSkills[i],p=powers[i]
  return [
    {name:p.name,level:1,kind:'Blå knap',desc:powerScope[i]+'. '+p.describe(0),how:'Fra start · én gang pr. bølge.'},
    {name:s.passive,level:2,kind:'Fast bonus',desc:s.passiveDesc,how:`Ved 3 erfaring · +1 pr. bølge. Træn mellem bølgerne for højst ${trainingCost(0)} guld.`},
    {name:s.burst,level:3,kind:'Områdeevne',desc:s.burstDesc,how:`Ved 7 erfaring · +1 pr. bølge. Træn mellem bølgerne fra nul for ${trainingCost(0)} + ${trainingCost(3)} guld. Ét tryk pr. bølge.`}
  ]
}
export function towerEntries(g,i){
  const s=towerSkill(g,i),t=towerFor(g,i)
  const price=`Byg for ${g.price(i)} guld → niveau 2 for ${g.specs(i).upgrade} → vælg for ${g.specs(i,2).upgrade}.`
  return [
    {name:s.master,level:3,kind:'Fast bonus',desc:t.max,how:price+' Virker automatisk.'},
    {name:s.active,level:3,kind:'Aktiv evne',desc:s.activeDesc,how:price+' Ét tryk pr. type pr. bølge.'}
  ]
}
export function buildAdvice(g,type){
  const price=g.price(type)
  const reason=g.trip&&!g.trip.types.includes(type)?'Uden for holdet':missionBuildBlock(g,type)
  const missing=Math.max(0,price-g.coins)
  return {price,reason,missing}
}

const clean=s=>s.toLowerCase().trim().replace(/\s+/g,' ')
export function lookup(book,section,query){
  const term=clean(query)
  if(!term)return book[section]
  const hits=[],mentions=[]
  for(const entry of Object.values(book).flat()){
    const name=clean(entry.name)
    const skill=entry.skills?.find(s=>clean(s.name)===term)??entry.skills?.find(s=>clean(s.name).includes(term))
    const exact=name===term||skill&&clean(skill.name)===term
    if(exact||name.includes(term)||skill||clean(entry.look??'').includes(term)){
      hits.push({...entry,match:skill,priority:exact?0:name.startsWith(term)?1:2})
    }else if(clean(entry.find).includes(term))mentions.push(entry)
  }
  // En omtale af en modstander i et råd må ikke skubbe figuren ned i listen.
  return hits.length?hits.sort((a,b)=>a.priority-b.priority):mentions
}
