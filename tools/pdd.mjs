// Værten vælger prøverne i controls.mjs. Alle målinger hører til denne ene kørsel.
import assert from 'node:assert/strict'
import {cpSync,lstatSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {resolve,join} from 'node:path'
import {tmpdir} from 'node:os'
import {chromium} from 'playwright'
import {controls} from './controls.mjs'
import {checkModel,scopes,json,save,sha} from './gdd.mjs'

const root=process.cwd(),implementation='implementation.web'
const inputs=['src','tests','tools','assets','public','examples','package.json','package-lock.json','index.html',
  'LICENSE.md','LICENSER.md','gdd/alignment.json']
function snapshot(){
  const files={}
  function visit(path){
    const info=lstatSync(path)
    if(info.isDirectory())return readdirSync(path).sort().forEach(name=>visit(path+'/'+name))
    assert.ok(info.isFile(),'Forventede en almindelig fil ved '+path)
    files[path]=sha(readFileSync(path))
  }
  inputs.forEach(visit)
  const sorted=Object.fromEntries(Object.keys(files).sort().map(path=>[path,files[path]]))
  return {format:'gdd-code-snapshot/0.1',files:sorted,revision:'sha256:'+sha(JSON.stringify(sorted))}
}

mkdirSync('.gdd-runs',{recursive:true})
const out=mkdtempSync(resolve('.gdd-runs/run-'))
console.log('PDD · Resultater i',out)
const env={...process.env,NO_COLOR:'1'}
for(const key of ['WEBKIT','WEBKIT_BIN','SHOTS','NODE_TEST_CONTEXT','FORCE_COLOR'])delete env[key]
const read=path=>readFileSync(path,'utf8')
function run(name,bin,args,cwd=root,expected=0){
  const res=spawnSync(bin,args,{cwd,env,encoding:'utf8',timeout:360000,maxBuffer:40*1024*1024})
  const file=join(out,name)
  writeFileSync(file,res.stdout||'')
  if(res.stderr)writeFileSync(file+'.stderr',res.stderr)
  if(res.error||res.status!==expected){
    console.error((res.stderr||res.stdout||'').slice(-1800))
    throw res.error??Error(name+' gav status '+res.status+'. Se '+file)
  }
  return (res.stdout||'')+(res.stderr||'')
}
function gdd(name,...args){
  run(name+'.json','gdd',args)
  return json(join(out,name+'.json'))
}

const {revision,calls}=checkModel(),code=snapshot(),files=Object.keys(code.files)
save(join(out,'code.json'),code)
save(join(out,'calls.json'),calls)
const model=join(out,'model')
cpSync('gdd',model,{recursive:true})
const manifest=join(model,'gdd.json')
const cli=gdd('capabilities','capabilities')
assert.ok(cli.commands.includes('pdd'),'Se gdd/README.md')
const plan=gdd('before','pdd',manifest,...scopes)
assert.equal(plan.format,'gdd-pdd/0.1')
assert.deepEqual([plan.spec_revision,plan.model,plan.readiness,plan.gaps],[revision,'PASS','PASS',[]])
const ledger=json(join(model,'checks.json'))
assert.deepEqual(plan.obligations.map(o=>o.plan_id).sort(),Object.keys(ledger.records).sort())
assert.equal(plan.evidence_gate,'UNKNOWN')
gdd('wiki','wiki',manifest,'--check')
const game=join(model,'spil.json'),view=join(out,'spil.gddview')
const perspectives=gdd('perspectives','perspectives',game)
assert.deepEqual([perspectives.gaps,perspectives.unsupported_extensions],[[],[]])
gdd('visualization','view',game,'--output',view)
const visual=gdd('visual','validate',game,'--profile','visualization','--view',view)
assert.ok(visual.checks.every(c=>c.result==='PASS'))
const environment={node:process.version,platform:process.platform+'-'+process.arch,
  chromium:run('browser.log',chromium.executablePath(),['--version']).trim()}
const host={implementation,code_revision:code.revision,environment,supported_methods:['node','browser','pwa'],
  verified_bindings:[],trusted_evidence:[],negative_controls:[],evidence_selection:{}}

console.log('Plan og graf kontrolleret. Kører npm run check og opdatering offline.')
env.SHOTS=join(out,'shots')
const result=run('check.log','npm',['run','check'])
delete env.SHOTS
assert.ok(result.includes('Byggeri og eftersyn på pause, kamp i Gadeblik OK')&&result.includes('1280×720 OK'))
const pwa=run('offline.log',process.execPath,['tools/pwa.mjs'])
assert.ok(pwa.includes('Afvist opdatering med beskadiget ikon, oprindelig version bevaret'))
assert.deepEqual(snapshot(),code)

// Hver modprøve skal falde på den valgte påstand. En syntaksfejl eller timeout tæller ikke.
function challenge(key,c,cwd){
  if(c.method==='pwa')return ['offline.log']
  const logs=[],browser=c.method==='browser',test=c.test||'action.'+key
  const args=browser?[c.resource,'--one-size']:['--test','--test-reporter=tap','--test-name-pattern=^'+test.replaceAll('.','\\.'),c.resource]
  if(!browser){
    const name=key+'.log'
    const ok=run(name,process.execPath,args)
    assert.ok(ok.includes('ok 1 - '+test)&&ok.includes('# pass 1\n'),name)
    logs.push(name)
  }
  const path=join(cwd,c.file),source=read(path)
  assert.equal(sha(source),code.files[c.file])
  const negative=c.defect+'.log'
  try{
    writeFileSync(path,source.replace(c.from,()=>c.to))
    const log=run(negative,process.execPath,args,cwd,1)
    assert.ok(log.includes('ERR_ASSERTION')&&(browser?log.includes('PDD:'+c.defect):
      log.includes('not ok 1 - '+test)&&log.includes('# fail 1\n')),'Uventet resultat i '+negative)
  }finally{writeFileSync(path,source)}
  if(browser)logs.push(negative+'.stderr')
  return [...logs,negative]
}

const temp=mkdtempSync(join(tmpdir(),'sk-pdd-'))
try{
  for(const entry of inputs)cpSync(entry,join(temp,entry),{recursive:true})
  symlinkSync(resolve('node_modules'),join(temp,'node_modules'),'junction')
  for(const o of plan.obligations){
    const key=o.rule.slice('rule.'.length),c=controls[key],p=o.plan
    assert.deepEqual(p,ledger.records[o.plan_id])
    assert.deepEqual([o.method,p.negative_controls],[c.method,[c.defect]])
    const logs=['check.log',...challenge(key,c,temp)]
    console.log(o.rule,'·',c.defect,'afvist')
    const stamp=code.revision.slice(7,19),test='test.'+key+'.'+stamp,id='result.'+key+'.'+stamp
    const receipt=key+'.json'
    save(join(out,receipt),{rule:o.rule,check:o.plan_id,check_revision:o.check_revision,spec_revision:revision,
      code_revision:code.revision,environment,control:c,logs:Object.fromEntries(logs.map(path=>[path,sha(readFileSync(join(out,path)))]))})
    ledger.records[test]={kind:'binding',spec_revision:revision,targets:p.scope,implementation,role:'test',
      resource:c.resource,selector:{kind:'whole-document'},status:'checked',revision:'sha256:'+code.files[c.resource],code_revision:code.revision}
    ledger.records[id]={kind:'evidence',check:o.plan_id,check_revision:o.check_revision,implementation,spec_revision:revision,
      code_revision:code.revision,checker:{name:'tools/pdd.mjs',version:code.files['tools/pdd.mjs']},scope:p.scope,
      result:'PASS',executed:true,reason:'Lokal prøve bestået. Kontrolleret fejl afvist · '+c.defect,
      environment:Object.fromEntries(p.required_environment.map(k=>[k,environment[k]])),evidence_uri:receipt}
    host.verified_bindings.push(test)
    host.trusted_evidence.push(id)
    host.negative_controls.push(c.defect)
    host.evidence_selection[o.plan_id]=id
  }
}finally{rmSync(temp,{recursive:true,force:true})}

assert.deepEqual(snapshot(),code)
assert.deepEqual(checkModel(),{revision,calls})
save(join(model,'checks.json'),ledger)
save(join(out,'host.json'),host)
const gate=['pdd',manifest,...scopes,'--host-context',join(out,'host.json'),'--code-root',root,'--require-evidence']
const args=paths=>paths.flatMap(p=>['--file',p])
// En anden filsamling må ikke arve godkendelsen.
run('stale.json','gdd',[...gate,...args(files.slice(1))],root,2)
assert.equal(json(join(out,'stale.json')).evidence_gate,'UNKNOWN')
const after=gdd('after',...gate,...args(files))
assert.deepEqual(snapshot(),code)
assert.equal(after.spec_revision,revision)
assert.deepEqual([after.model,after.readiness,after.implementation,after.evidence_gate],Array(4).fill('PASS'))
assert.equal(after.obligations.length,plan.obligations.length)
assert.ok(after.obligations.every(o=>o.assessment.result==='PASS'))
console.log('PDD ·',after.obligations.length,'bestået ·',code.revision)
