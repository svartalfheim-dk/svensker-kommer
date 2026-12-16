import './quiz.css'
import {svg,art} from './icons.js'
import {quizAnswer,quizCard,quizGold} from './quiz.js'

const coin='<span class="quiz-gold">'+art(6)+'+'+quizGold+' guld</span>'

export function showQuiz(app,card,finish){
  const g=app.game,q=quizCard(g.index,card)
  const place=g.map.name.replace('Storebæltsforbindelsen','Storebælts&shy;forbindelsen').replace('Jellingmonumenterne','Jelling&shy;monumenterne')
  const dialog=document.createElement('dialog')
  dialog.id='battle-quiz'
  dialog.setAttribute('aria-labelledby','quiz-question')
  dialog.innerHTML=`
    <header>
      <span class="art new a6" aria-hidden="true"></span>
      <div><small>Bygningsquiz</small><h3>${place}</h3></div>
      ${coin}
    </header>
    <section>
      <h2 id="quiz-question" autofocus tabindex="-1">${q.question}</h2>
      <div class="quiz-options">
        ${q.svar.map((a,i)=>`<button data-quiz-answer="${i}" aria-keyshortcuts="${'ABC'[i]}"><b aria-hidden="true">${'ABC'[i]}</b>${a}</button>`).join('')}
      </div>
      <footer><span>${svg('pause')} Svenskerne venter</span><button data-quiz-skip>Spring over</button></footer>
    </section>`
  const content=dialog.querySelector('section')
  let answered=false
  function close(){
    if(!dialog.open)return
    dialog.close()
    dialog.remove()
    finish()
  }
  function choose(answer){
    if(answered||!dialog.open)return
    answered=true
    const result=quizAnswer(g,card,answer)
    if(!result)return close()
    app.saveQuiz()
    app.hud.stats()
    const {correct}=result
    if(correct)app.audio.emit('income',{x:0})
    else app.audio.emit('page',1)
    dialog.querySelector('.quiz-gold').remove()
    content.innerHTML=`
      <div class="quiz-result" role="status">${answer===null?'Sprunget over':correct?'Rigtigt!':'Ikke helt!'}
        ${correct?coin:'<span>Ingen bonus</span>'}
      </div>
      <h2 id="quiz-question" class="quiz-answer" tabindex="-1"><span class="quiz-label">Svaret er </span><b>${'ABC'[q.rigtigt]}</b>${q.svar[q.rigtigt]}</h2>
      <p>${q.explanation}</p>
      <div class="quiz-source">Bybogen · ${q.titel}<br>
        <a href="${q.url}" rel="noopener noreferrer" target="_blank">Kilde · ${q.kilde} <span aria-hidden="true">↗</span></a>
      </div>
      <button class="buy" data-quiz-continue>${svg('play')} Fortsæt kampen</button>`
    content.querySelector('h2').focus({preventScroll:true})
    dialog.scrollTop=0
  }
  // Kun et tryk, der begyndte på knappen, må blive til et svar. Tastatur og
  // skærmlæser sender et klik uden museklik (detail 0).
  let down
  dialog.onpointerdown=e=>{down=e.target.closest('button')}
  dialog.onclick=e=>{
    const b=e.target.closest('button')
    if(!b||e.detail&&down!==b)return
    down=null
    if(b.hasAttribute('data-quiz-continue'))close()
    else choose(b.hasAttribute('data-quiz-skip')?null:Number(b.dataset.quizAnswer))
  }
  dialog.onkeydown=e=>{
    e.stopPropagation()
    if(e.repeat){
      e.preventDefault()
      return
    }
    if(e.ctrlKey||e.altKey||e.metaKey||answered)return
    const index=['a','b','c'].indexOf(e.key.toLowerCase())
    if(index>=0)choose(index)
  }
  dialog.oncancel=e=>{e.preventDefault();answered?close():choose(null)}
  document.body.append(dialog)
  dialog.showModal()
  app.audio.emit('book')
}
