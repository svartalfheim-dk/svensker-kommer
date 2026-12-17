import {heroStep} from './helteregler.js'

// Samme beregning ved køb, ved opslag og efter genoptagelse af et gemt spil.
export function training(xp){
  const {rank,next,rate}=heroStep(xp)
  return {rank,next,cost:next===null?0:(next-xp)*rate}
}
export function trainingCost(xp){return training(xp).cost}
