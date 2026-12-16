// Kør node tools/quiz-balance.mjs. Første gang kræves npm run dev til felterne.
// Sammenlign samme helte, pladser, køb og evner på alle baner på Svær.
import {maps} from '../src/game.js'
import {quizAnswer,quizCard,quizDue} from '../src/quiz.js'
import {campaignFields,play} from './felttog.mjs'

const fields=await campaignFields()
const midpoint=()=>.5
function onTick(g){
  const card=quizDue(g,midpoint)
  if(card!==null)quizAnswer(g,card,quizCard(g.index,card).rigtigt)
}

const strategies=['vagt','tivoli','lyn','blandet','aktiv','ny','sollys']
const describe=g=>g.won?'sejr med '+g.lives+' liv':'tab i bølge '+g.w
let without=0,withQuiz=0
for(const name of strategies){
  let a=0,b=0
  for(const [id,map] of maps.entries()){
    const first=play(fields,id,'hard',name)
    const second=play(fields,id,'hard',name,{onTick})
    if(first.won)a++
    if(second.won)b++
    if(first.won!==second.won)console.log(map.name,name,describe(first),'→',describe(second))
  }
  console.log(name,'· sejre uden quiz',a,'· alle svar rigtige',b)
  without+=a
  withQuiz+=b
}
console.log(maps.length*strategies.length,'par · sejre uden quiz',without,'· alle svar rigtige',withQuiz)
