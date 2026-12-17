// Hurtig kontrol til alle kopier af spillet. Den fulde GDD-validator bruges i pdd.mjs.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {checkCalls} from './calls.mjs'
import {controls} from './controls.mjs'

export const sha=data=>createHash('sha256').update(data).digest('hex')
export const json=file=>JSON.parse(readFileSync(file,'utf8'))
export const save=(file,data)=>writeFileSync(file,JSON.stringify(data,null,2)+'\n')
export const actions=Object.keys(controls).map(k=>'action.'+k)
export const scopes=actions.flatMap(id=>['--scope',id])

const sources=['bestilling.md','kontrakter.md','spiller.json']
const fragments=['motor.json','danmark.json']
const hash=name=>sha(readFileSync('gdd/'+name))
const read=name=>json('gdd/'+name)

export function checkModel(renew=false){
  const graph=read('gdd.json'),projection=read('spil.json'),ledger=read('checks.json')
  assert.deepEqual(graph.includes,fragments)
  assert.deepEqual(graph.record_files,['checks.json'])
  assert.deepEqual(Object.values(graph.sources).map(s=>s.uri).sort(),sources)
  for(const s of Object.values(graph.sources)){
    assert.equal(s.normative,true)
    assert.equal(s.revision.sha256,hash(s.uri),'Læs og opdatér kilderevisionen for '+s.uri)
  }
  const {['source.journey']:journey,...documents}=graph.sources
  assert.equal(journey.uri,'spiller.json')
  const product={'gdd.product':{namespace:'gdd.product',version:'0.1.0',path:'product-0.1.json',sha256:hash('product-0.1.json')}}
  assert.deepEqual(projection,{...graph,includes:[...fragments,journey.uri],record_files:[],sources:documents,extensions:product})
  const files=[...sources,...fragments,'gdd.json'].sort()
  const revision='sha256:'+sha(JSON.stringify(files.map(file=>[file,hash(file)])))
  const nodes={...graph.nodes}
  const edges=[...graph.edges]
  for(const file of fragments){
    const part=read(file)
    for(const [id,n] of Object.entries(part.nodes)){
      assert.ok(!Object.hasOwn(nodes,id),id)
      nodes[id]=n
    }
    edges.push(...part.edges)
  }
  for(const e of edges)assert.ok(nodes[e.from]&&nodes[e.to],e.id)
  const ids=kind=>Object.keys(nodes).filter(k=>nodes[k].kind===kind).sort()
  assert.deepEqual(ids('action'),[...actions].sort())
  assert.deepEqual(ids('rule'),actions.map(a=>a.replace('action.','rule.')).sort())
  const mapping=read('alignment.json')
  assert.equal(mapping.project,graph.project.id)
  const calls=checkCalls(edges,mapping)
  const records={}
  for(const [key,c] of Object.entries(controls)){
    const a='action.'+key,r='rule.'+key,action=nodes[a],rule=nodes[r]
    assert.equal(action.annotations['sk.check'].defect,c.defect,a)
    assert.ok(mapping.bindings.some(b=>b.targets.includes(a)),a)
    assert.equal(rule.rule.blocking,true,r)
    assert.deepEqual(rule.rule.verification,[c.method],r)
    assert.deepEqual(rule.annotations['gdd.pdd'][c.method].claims,{[a]:action.contract.postconditions.map((_,i)=>i)},r)
    const cases=edges.filter(e=>e.to===r&&e.relation==='verifies').map(e=>e.from)
    assert.ok(cases.length>=2&&cases.every(id=>nodes[id]?.scenario),r)
    assert.ok(readFileSync(c.resource).length,c.resource)
    if(c.file){
      assert.notEqual(c.from,c.to)
      assert.equal(readFileSync(c.file,'utf8').split(c.from).length,2,'Kontrollér modprøven '+c.defect)
    }
    const id='check.'+key+'.'+revision.slice(7,19)
    records[id]={kind:'check',description:'Afvis '+c.defect+' i en isoleret kopi.',spec_revision:revision,
      scope:[r,...cases],method:c.method,required_environment:c.method==='node'?['node','platform']:['node','platform','chromium'],
      negative_controls:[c.defect]}
  }
  const expected={format:'gdd-records/0.2',project_id:graph.project.id,records}
  if(renew){
    assert.ok(Object.values(ledger.records).every(p=>p.kind==='check'&&p.spec_revision!==revision),
      'Bevar tidligere målinger, og ændr ikke planer på samme revision.')
    save('gdd/checks.json',expected)
  }else{
    assert.deepEqual(ledger,expected,'Graf og prøver er ude af takt. Se gdd/README.md.')
  }
  return {revision,calls}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {revision,calls}=checkModel(process.argv[2]==='--renew')
  console.log('GDD ·',actions.length,'handlinger med prøver og modprøver ·',Object.keys(calls).length,'kald ·',revision)
}
