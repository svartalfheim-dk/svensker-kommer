import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {checkCalls} from '../tools/calls.mjs'
import {checkModel,json} from '../tools/gdd.mjs'

const mapping=json('gdd/alignment.json')
const edges=json('gdd/gdd.json').includes.flatMap(file=>json('gdd/'+file).edges)
const source=path=>readFileSync(path,'utf8')

test('Hvert tilsigtet kald har et sted i koden, og kilder og planer passer til grafen',()=>{
  const {calls}=checkModel()
  assert.deepEqual(Object.keys(calls).sort(),edges.filter(e=>e.relation==='calls').map(e=>e.id).sort())
  assert.equal(calls['edge.buy.quote'].from,'code.buy')
})

test('Et køb med sin egen prisregel bliver opdaget, selv med det rigtige kald i en kommentar',()=>{
  assert.throws(()=>checkCalls(edges,mapping,file=>file!=='src/game.js'?source(file):
    source(file).replace('this.quote(type)','this.ownPrice(type) /* this.quote(type) */')),/edge.buy.quote/)
})

test('En navnebror fra et andet modul opfylder ikke forbindelsen til træning',()=>{
  assert.throws(()=>checkCalls(edges,mapping,file=>file!=='src/game.js'?source(file):
    source(file).replace("import {training} from './training.js'", "import {training} from './anden.js'")),/edge.train.level/)
})
