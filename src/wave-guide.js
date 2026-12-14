import {troops} from './game.js'

export const advice={
  s:'Går i flok. Tivolikanonen rammer flere ad gangen.',
  r:'Løber fra de andre. Vælg Hurtigst, eller brems med Snedronningen.',
  v:'Har mange liv. Alle angreb gør fuld skade. Hold Solvognen på samme mål.',
  h:'Hurtig og sej. Dæk et langt vejstykke, eller brems med Snedronningen.',
  b:'Dybbøl Mølle kan ikke skubbe kongen. Holgers Kæmpeskridt kan.'
}

export function waveGuide(g){
  if(g.practice||g.state!=='ready')return
  if(g.wave===1&&g.heroPad>=0&&g.index===1)return ['Klar til bølge 1','Dæk to vejstykker med samme forsvar ved pladsen.']
  if(g.wave===1)return g.heroPad<0?
    ['Før du kan starte bølge 1','Tryk på Placér helt, og vælg en grøn flade.']:
    ['Klar til bølge 1',g.pads.some(p=>p.tower)?'Tryk på Start bølge.':'Byg et forsvar, eller start med helten alene.']
  const id=g.newTroop
  if(id)return ['Ny i bølge '+g.wave+' · '+troops[id].name,advice[id]]
  if(g.wave===10)return ['Kong Kanels finale','Ved halvt liv kalder kongen på fire løbere.']
  if(g.plan.hint)return [g.formation,g.plan.hint]
}
