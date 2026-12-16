import {troops,isAttack} from './game.js'
import {debut,canHit} from './felttog.js'

export const advice={
  s:'Går i flok. Tivolikanonen rammer flere ad gangen.',
  r:'Løber fra de andre. Vælg Hurtigst, eller brems med Snedronningen.',
  v:'Har mange liv. Alle angreb gør fuld skade. Hold Solvognen på samme mål.',
  h:'Hurtig og sej. Dæk et langt vejstykke, eller brems med Snedronningen.',
  b:'Kongen går forbi Pølsevognen og står fast i møllens vind. Brug Solvognen eller Holgers Kæmpeskridt.',
  k:'Livgarden rammer ikke. Brug Tivolikanonen eller Ørsteds lyn.',
  c:'Tivolikanonen rammer ikke. Brug Livgarden eller Solvognen.',
  m:'Ørsteds lyn rammer ikke. Brug Livgarden eller Tivolikanonen.',
  i:'Snedronningen kan hverken ramme eller bremse. Prøv Dybbøl Mølle eller Pølsevognen.',
  l:'Solvognen og Grisetåodde Fyr rammer ikke. Brug Ørsteds lyn eller Livgarden.',
  f:'Når pakken åbner, kommer to Fikaløbere. Stil Livgarden eller en mølle ved sidste sving.'
}

const firstVisit=Object.keys(debut).filter(id=>debut[id]>=5)
const welcome={
  b:'Kongen kalder fire løbere ved halvt liv. Gem en evne til dem.',
  i:'Frost virker ikke. Prøv møllen eller Pølsevognen.',
  f:'Pakken gemmer to Fikaløbere. Dæk sidste sving.'
}

export function builtAttacks(g){
  return [...new Set(g.pads.filter(p=>isAttack(p.tower?.type)).map(p=>p.tower.type))]
}

function longGuide(g){
  const {wave,plan}=g
  if(wave===g.waveCount)return ['Finale · Kong Kanel koster alle liv',plan.hint,'b']
  if(plan.sprint||plan.shell)return [plan.name,plan.hint]
  // Give the player one extra shopping round before the new rule.
  const next=firstVisit.find(id=>debut[id]===wave+1)
  if(next)return ['I næste bølge · '+troops[next].name,welcome[next]||advice[next],next,wave+1]
  const id=g.newTroop
  if(id)return ['Ny i bølge '+wave+' · '+troops[id].name,welcome[id]||advice[id],id]
  if(plan.royal)return ['Kong Kanel · Bølge '+wave,welcome.b,'b']
  const built=builtAttacks(g)
  const gap=built.length&&[...plan.queue].find(type=>!built.some(t=>canHit(t,{type})))
  if(gap)return ['Kun helten kan ramme · '+troops[gap].name,advice[gap],gap]
  if(plan.hint)return [plan.name,plan.hint]
}

export function waveGuide(g){
  if(g.practice||g.state!=='ready')return
  if(g.customWaves&&(g.wave>1||g.heroPad>=0)){
    const plan=g.plan
    return [plan.name,plan.hint]
  }
  if(g.wave===1&&g.heroPad>=0&&g.index===1)return ['Klar til bølge 1','Dæk to vejstykker med samme forsvar ved pladsen.']
  if(g.wave===1)return g.heroPad<0?
    ['Før du kan starte bølge 1',g.canChoose?'Vælg helt på portrættet, eller tryk Placér helt og vælg grønt.':'Tryk på Placér helt, og vælg en grøn flade.']:
    ['Klar til bølge 1',g.pads.some(p=>p.tower)?'Tryk på Start bølge.':'Byg et forsvar, eller start med helten alene.']
  if(g.long)return longGuide(g)
  const id=g.newTroop
  if(id)return ['Ny i bølge '+g.wave+' · '+troops[id].name,advice[id],id]
  if(g.wave===10)return ['Kong Kanels finale','Ved halvt liv kalder kongen på fire løbere.','b']
  if(g.plan.hint)return [g.formation,g.plan.hint]
}
