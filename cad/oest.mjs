import {writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

// Lokale mål i mm. Spillet viser hver 100 mm som én baneenhed.
// Hver del er et farvet legeme. Der udføres ingen samlinger eller booleske snit.
// Referenceomfang i mm fra første godkendte eksport, x, y, z.
const sizes={pavillon:[778,778,345],pylon:[133,573,1011],langhus:[707,244,262],
  kirke:[325,338,1719],rundetaarn:[686,686,1214],kridt:[390,390,670],mantel:[560,478,792]}
function model(name,draw){
  const file='oest-'+name
  if(process.argv.length>2&&!process.argv.slice(2).includes(file))return
  const commands=[],paint=new Map()
  let volume=0
  function part(c,type,params,v){
    const name='Part'+(commands.length+1)
    commands.push({command:'solid.'+type,params:{operation:'new',name,body_name:name,...params}})
    if(!paint.has(c))paint.set(c,[])
    paint.get(c).push(name)
    volume+=v
  }
  const cylinder=(c,z,r,h,top=r,x=0,y=0,axis=[0,0,1])=>part(c,r===top?'cylinder':'cone',
    {radius:r,base:[x,y,z],height:h,axis,...(r===top?{}:{top_radius:top})},Math.PI*h*(r*r+r*top+top*top)/3)
  const box=(c,x,y,z,length,width,height)=>part(c,'box',{center:[x,y,z],length,width,height},length*width*height)
  const orb=(c,x,y,z,radius)=>part(c,'sphere',{center:[x,y,z],radius},4/3*Math.PI*radius**3)
  draw(cylinder,box,orb)
  const count=commands.length
  for(const [color,bodies] of paint)commands.push({command:'appearance.assign',params:{color,bodies}})
  const script='cad/'+file+'.json'
  writeFileSync(script,JSON.stringify({commands},null,2))
  const run=(...args)=>execFileSync('solidcraft-cli',args,{encoding:'utf8'})
  const result=JSON.parse(run('eval',script))
  const size=[0,1,2].map(i=>Math.round(Math.max(...result.bodies.map(b=>b.bbox.max[i]))-Math.min(...result.bodies.map(b=>b.bbox.min[i]))))
  console.log(file,count,size,result.total.open_bodies_skipped)
  assert.deepEqual(size,sizes[name])
  assert.equal(result.bodies.length,count)
  assert.equal(result.total.open_bodies_skipped,0)
  assert.ok(Math.abs(result.total.volume_mm3-volume)<.001*volume)
  run('run',script,'--quiet','--chord','3.5','--out','assets/'+file+'.glb')
  run('run',script,'--quiet','--save','cad/'+file+'.sc')
}

// Ét modul af Kumas runde træpavilloner. De åbne facader sættes langs randen i spillet.
model('pavillon',(c,b)=>{
  c('#796b61',0,355,20)
  c('#466166',20,342,270)
  c('#66553e',284,368,13)
  c('#b98d52',297,372,16)
  c('#f2efe1',313,389,13)
  c('#877654',326,378,7)
  c('#899537',333,361,12)
})
// Tværportalen over Østbroen. Hovedkablerne følger spændets længde på banen.
model('pylon',(c,b)=>{
  for(let s of [-1,1]){
    b('#868993',0,s*235,29,133,103,58)
    b('#c0c5bf',0,s*235,89,116,82,70)
    b('#d5d8d1',0,s*235,391,95,64,672)
    b('#e9e9df',0,s*235,783,84,59,398)
    b('#948f85',0,s*235,988,89,63,12)
    b('#db3723',0,s*235,1002,24,24,18)
  }
  for(const z of [371,675,929])b('#e1e7de',0,0,z,62,455,39)
})
// Midtersektion i det rekonstruerede langhus med vandrette rygbjælker.
model('langhus',(c,b)=>{
  b('#43312c',0,0,14,690,224,28)
  b('#915d38',0,0,91,666,206,125)
  b('#65432c',0,0,155,707,237,19)
  b('#4f392e',0,0,253,696,24,17)
  for(const s of [-1,1])for(let i=-3;i<=3;i++)b('#462e24',i*99,s*115,92,17,14,144)
})
// Roskildes murede vesttårne. Farveskift ved kobbergesimsen og bælterne under spiret.
model('kirke',(c,b,o)=>{
  b('#94705c',0,0,19,316,332,38)
  b('#a9482e',0,0,336,290,304,629)
  b('#713e34',0,0,631,311,317,12)
  b('#b95133',0,0,720,301,317,172)
  b('#d9ae80',0,0,809,308,329,12)
  b('#5d3734',0,0,822,325,338,17)
  c('#514543',841,157,92,77)
  c('#49434a',933,77,713,6)
  c('#654538',1645,8,66,4)
  o('#eeb642',0,0,1705,14)
})
// Rundetårns hule omrids er lukket i denne udvendige spilmodel.
model('rundetaarn',(c,b,o)=>{
  c('#8c7562',0,318,38)
  c('#c2a678',38,306,879)
  c('#8e704f',917,317,19)
  c('#c7ae93',936,334,30)
  c('#594d43',966,343,15)
  c('#a69483',981,334,17)
  c('#7d6a53',998,322,9)
  c('#b9ab85',1007,144,71)
  c('#3b746c',1078,153,16)
  c('#46887a',1094,153,40,141)
  c('#599585',1134,141,42,110)
  c('#4f9a87',1176,110,31,53)
  c('#528477',1207,53,7,9)
})
// Kalkprofil til et enkelt fremspring på Møns Klint med smalle flintlag og grøn overkant.
model('kridt',(c,b)=>{
  c('#d9ccb2',0,195,94,164)
  c('#e8e1c4',94,164,45,158)
  c('#fff6de',139,158,156,141)
  c('#aaa191',295,142,8,142)
  c('#fff6df',303,142,203,138)
  c('#e2d9bf',506,138,33,134)
  c('#f8ebd3',539,134,91,128)
  c('#6b6d38',630,130,16,128)
  c('#80a63e',646,128,24,108)
})
// Manteltårnets åbne murkrone, underdel af klippesten og overdel af tegl.
model('mantel',(c,b)=>{
  for(const s of [-1,1]){
    b('#9d8365',s*252,0,210,56,477,420)
    b('#a94629',s*252,0,606,56,477,372)
    b('#91391e',0,s*206,606,469,66,372)
    b('#ae9168',s*152,-206,113,159,66,226)
    b('#6c4938',0,-169,95,149,10,190)
  }
  b('#a38f68',0,206,210,469,66,420)
  b('#b29978',0,-206,320,469,66,200)
})

