import test from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../src/game.js'
import {longModes,modes} from '../src/felttog.js'
import {missions} from '../src/missioner.js'
import {steder} from '../src/steder.js'
import {quizAnswer,quizCard,quizDue,quizGold} from '../src/quiz.js'

test('Alle Bybogens kort forklares kort i kamp. Kun ét rigtigt svar udløser guld',()=>{
  assert.equal(quizGold,20)
  for(const [index,place] of steder.entries())for(const [card,q] of place.kort.entries()){
    const shown=quizCard(index,card)
    assert.ok(shown.question.endsWith('?'))
    assert.ok(shown.explanation.length<q.tekst.length,q.titel)
    assert.equal(shown.url,q.url)
    for(const answer of [0,1,2,null]){
      const g=new Game(index),{coins,lives}=g
      g.start()
      const correct=answer===q.rigtigt
      assert.deepEqual(quizAnswer(g,card,answer),{card,wave:1,correct})
      assert.equal(quizAnswer(g,card,q.rigtigt),null)
      assert.equal(quizAnswer(g,(card+1)%3,0),null)
      assert.equal(g.lives,lives)
      assert.equal(g.coins,coins+(correct?20:0))
      assert.equal(g.quiz.length,1)
    }
  }
})

test('Quizzen venter på aktiv kamp og undgår øvebane, fika og pauser mellem optog',()=>{
  const g=new Game()
  const never=()=>assert.fail('Må ikke vælge et nyt tidspunkt her')
  assert.equal(quizDue(g,never),null)
  g.start()
  g.practice=true
  assert.equal(quizDue(g,never),null)
  assert.equal(quizAnswer(g,1,1),null)
  g.practice=false
  assert.equal(quizDue(g,()=>.75),null)
  g.spent=6
  g.wave=2
  assert.equal(quizDue(g,never),null)
  g.wave=3
  g.spent=4
  assert.equal(quizDue(g,never),null)
  g.spent=4.5
  for(const key of ['fika','breakLeft']){
    g[key]=1
    assert.equal(quizDue(g,never),null)
    g[key]=0
  }
  const enemies=g.enemies
  g.enemies=[]
  assert.equal(quizDue(g,never),null)
  g.enemies=enemies
  assert.equal(quizDue(g,never),2)
})

test('Ét spørgsmål i Hurtig og pr. stop på alle missioner, også ved sent tilvalg',()=>{
  for(const id of [null,...Object.keys(missions)])for(const index of id?missions[id].route:[0]){
    const g=new Game(index)
    g.start()
    if(id)g.trip={id}
    g.wave=g.waveCount
    g.spent=6
    assert.equal(quizDue(g,()=>.99),2)
    assert.equal(quizAnswer(g,2,null).correct,false)
    g.wave++
    assert.equal(quizDue(g),null)
    assert.equal(quizAnswer(g,0,1),null)
  }
})

test('Tre forskellige spørgsmål fordeles over et langt spil inklusive frit spil',()=>{
  for(const mode of longModes){
    const g=new Game(0,undefined,mode),n=modes[mode].waves
    g.start()
    g.spent=6
    for(g.wave=1;g.wave<=n+100;g.wave++){
      if(g.wave>n)g.endless=true
      const card=quizDue(g,()=>.5)
      if(card===null)continue
      const previous=g.quiz??[],count=previous.length
      quizAnswer(g,card,quizCard(0,card).rigtigt)
      assert.equal(previous.length,count)
      assert.equal(g.quiz.length,count+1)
      assert.equal(quizDue(g),null)
    }
    const [a,b,c]=g.quiz
    assert.ok(a.wave<=3&&b.wave>n/3&&b.wave<n/2&&c.wave>n*2/3&&c.wave<n)
    assert.equal(new Set(g.quiz.map(q=>q.card)).size,3)
    assert.equal(g.coins,modes[mode].gold+60)
  }
})
