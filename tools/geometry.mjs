import {execFileSync} from 'node:child_process'
import {readdirSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
let total=0
for(const f of readdirSync('cad').filter(s=>s.endsWith('.json')).sort()){
  const data=JSON.parse(execFileSync('solidcraft-cli',['eval','cad/'+f],{encoding:'utf8',maxBuffer:8e6}))
  const span=[0,1,2].map(n=>Math.round(Math.max(...data.bodies.map(b=>b.bbox.max[n]))-Math.min(...data.bodies.map(b=>b.bbox.min[n]))))
  assert.equal(data.total.open_bodies_skipped,0)
  assert.ok(span.every(s=>Number.isFinite(s)&&s>0))
  const id=f.slice(0,-5),count=data.bodies.length
  assert.ok(statSync('assets/'+id+'.glb').size>0&&statSync('cad/'+id+'.sc').size>0)
  total+=count
  console.log(`| [${id}](../cad/${id}.sc) | ${span.join(' × ')} | ${count} |`)
}
console.log('Samlet antal legemer',total)
