import {art} from './icons.js'
import {quizGold} from './quiz.js'

export function quizToggle(app){
  return `<button data-toggle-quiz role="switch" aria-checked="${app.quizEnabled}">
    ${art(6)}<span><b>Bygningsquiz</b><span>Pause midt i kampen · +${quizGold} guld ved rigtigt svar</span></span>
    <strong>${app.quizEnabled?'Til':'Fra'}</strong></button>`
}
export function wireQuizToggle(app,modal){
  const button=modal.querySelector('[data-toggle-quiz]')
  if(button)button.onclick=()=>{
    app.toggleQuiz()
    button.setAttribute('aria-checked',String(app.quizEnabled))
    button.querySelector('strong').textContent=app.quizEnabled?'Til':'Fra'
    app.audio.emit('select')
  }
}
