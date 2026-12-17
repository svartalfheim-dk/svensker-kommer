// Rangen afhænger kun af den opsparede erfaring, også i et gemt spil.
export const bonusXP=3,burstXP=7

export function training(xp){
  if(xp<bonusXP)return {rank:1,next:bonusXP,cost:(bonusXP-xp)*40}
  if(xp<burstXP)return {rank:2,next:burstXP,cost:(burstXP-xp)*55}
  return {rank:3,next:null,cost:0}
}
export const trainingCost=xp=>training(xp).cost
