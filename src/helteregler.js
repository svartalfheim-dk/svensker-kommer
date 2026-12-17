// Dansk indhold. Pris pr. manglende point og navne på de fire lokale klip.
export const bonusXP=3,burstXP=7
export function heroStep(xp){
  if(xp<bonusXP)return {rank:1,next:bonusXP,rate:40}
  if(xp<burstXP)return {rank:2,next:burstXP,rate:55}
  return {rank:3,next:null,rate:0}
}

export function heroClip(hero,take){
  return 'hero'+hero+'-'+take
}
