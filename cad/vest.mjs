import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// Bygningskroppe og karakteristiske silhuetter. Mål er i baneenheder.
// 1 baneenhed = 100 mm i SolidCraft. +z på banen svarer til -Y i CAD.
function model(id,draw){
  if(process.argv.length>2&&!process.argv.slice(2).includes(String(id)))return
  const commands=[],paint=new Map(),file='vest'+id
  let sum=0
  function solid(col,type,params,volume){
    const name='Del'+(commands.length+1)
    commands.push({command:'solid.'+type,params:{operation:'new',name,body_name:name,...params}})
    if(!paint.has(col))paint.set(col,[])
    paint.get(col).push(name)
    sum+=volume*1e6
  }
  function house(col,x,z,width,depth,h,b=0){
    solid(col,'box',{center:[x*100,-z*100,(b+h*.5)*100],length:width*100,width:depth*100,height:h*100},width*depth*h)
  }
  function tower(col,x,z,r,b,h,top=r){
    solid(col,r===top?'cylinder':'cone',{radius:r*100,base:[x*100,-z*100,b*100],height:h*100,...(r===top?{}:{top_radius:top*100})},Math.PI*h*(r*r+r*top+top*top)/3)
  }
  draw(house,tower)
  const count=commands.length
  for(const [color,bodies] of paint)commands.push({command:'appearance.assign',params:{color,bodies}})
  const script='cad/'+file+'.json'
  writeFileSync(script,JSON.stringify({commands},null,2))
  const run=(...args)=>execFileSync('solidcraft-cli',args,{encoding:'utf8'})
  const result=JSON.parse(run('eval',script))
  const size=[0,1,2].map(i=>Math.round(Math.max(...result.bodies.map(b=>b.bbox.max[i]))-Math.min(...result.bodies.map(b=>b.bbox.min[i]))))
  assert.equal(result.bodies.length,count)
  assert.equal(result.total.open_bodies_skipped,0)
  assert.ok(Math.abs(result.total.volume_mm3-sum)<.001*sum)
  run('run',script,'--quiet','--chord','2.1','--out','assets/'+file+'.glb')
  run('run',script,'--quiet','--save','cad/'+file+'.sc')
  console.log(file,count,size)
}
// Aarhus. De tre fløje, urkernen og det udvendige søjlestel.
model(3,b=>{
  b('#d5d4cb',-4.9,-6.27,16.5,4.52,4.13)
  b('#bfbbb1',-5.3,-11.33,4.38,6.96,4.88)
  b('#dfd9c7',8.86,-6.02,11.02,4.86,2.8)
  b('#aea9a2',1.2,-5.7,2.36,2.36,8.19,4.13)
  for(const s of [-1,1])for(const t of [-1,0,1]){
    b('#efebdd',1.2+s*1.697,-5.7+t*1.697,.147,.147,9.43,4.13)
    if(!t)b('#efebdd',1.2,-5.7+s*1.697,.147,.147,9.43,4.13)
  }
  for(const y of [6.76,9.7,12.41])b('#e3dfce',1.2,-5.7,3.55,3.55,.18,y)
})
// Ribe. Borgertårn, Mariatårn, sideskibe og den runde apsis.
model(4,(b,c)=>{
  b('#b5a086',-.78,-7.12,16.35,4.5,5.08)
  b('#b8a188',5.38,-7.12,3.08,8.15,5.1)
  b('#ab6b49',-1.83,-7.12,11.28,7.15,2.36)
  b('#965343',-9.52,-8.8,3.1,3.07,10.43)
  b('#c5af91',-9.54,-4.58,2.57,2.62,6.83)
  b('#bfaa8e',-9.56,-6.7,2.46,2.97,4.13)
  c('#c3aa89',7.54,-7.12,2.04,0,4.04)
  c('#71a597',7.54,-7.12,2.15,4.04,1.52,.17)
})
// Kronborg. Fire sandstensfløje og tårnene omkring gården.
model(5,(b,c)=>{
  const cream='#d9c5a5'
  for(const s of [-1,1]){
    b(cream,8.75*s,-9.6,2.98,7.81,4.31)
    b(cream,0,-9.81+s*4.05,16,2.98,4.3)
    b('#c8b692',8.75*s,-5.78,3.08,3.12,5.11)
    b('#d4c3a9',8.75*s,-13.36,3.06,3.2,5.03)
  }
  for(const [x,z,h] of [[-8.75,-5.78,7.61],[8.75,-13.36,7.22],[-7.2,-11.67,6.32],[8.75,-5.78,5.82]]){
    c('#d5c0a3',x,z,1.32,4.69,h-4.69)
    c('#69a698',x,z,1.49,h,.569,.914)
  }
})
// Egeskov. Dobbelthuset og de kobberdækkede hjørnetårne.
model(6,(b,c)=>{
  for(let s of [-1,1]){
    b('#b76140',0,-8+s*1.75,15.4,3.48,4.83)
    c('#bc6a45',s*7.7,-8+s*2.7,1.61,0,5.43)
    c('#65a894',s*7.7,-8+s*2.7,1.724,5.43,3.95,.071)
  }
  c('#b76040',.15,-4.76,1.56,0,6.69)
  c('#467d76',.15,-4.76,1.68,6.69,3.28,.071)
})
// Rubjerg Knude Fyr. Det firkantede murværk og den røde lanterne med spejlprisme.
model(7,(b,c)=>{
  b('#ad9379',0,-6.72,4.36,4.36,.63)
  b('#efdebc',0,-6.72,4.12,4.12,8.74,.63)
  b('#c9b191',0,-6.72,4.45,4.45,.29,9.37)
  b('#e9d8b7',0,-6.72,4.39,4.39,.76,9.66)
  b('#a46c49',0,-6.72,4.63,4.63,.19,10.42)
  c('#b4c9d5',0,-6.72,.083,10.61,1.87,1.041)
  c('#a43126',0,-6.72,1.57,12.48,.897,.12)
})
// Aalborg. Gårdrum med de to store haller mod havnefronten.
model(8,b=>{
  for(let s of [-1,1]){
    b('#d9d4c3',s*7.67,-7.65,5.91,8.23,1.965)
    b('#dfded6',s*5.34,-10.07,7.85,3.77,2.65)
  }
  b('#c8c0af',0,-9.92,4.46,2.77,1.75)
  b('#e4e0d1',0,-4.51,9.81,1.95,1.553)
})
// Jelling. Den hvidkalkede kirke og de to rundede høje.
model(9,(b,c)=>{
  b('#fff5d9',-.55,-8.53,7.72,3.36,2.77)
  b('#fff4de',4.26,-8.53,2.55,2.7,2.264)
  b('#faf4e1',-4.46,-8.53,1.68,3.39,4.09)
  b('#fff9de',-.97,-6.15,1.92,1.7,1.879)
  for(const x of [-12.22,12.22]){
    const r=5.59,h=x>0?3.77:3.47,steps=[[1,0],[.88,.275],[.68,.632],[.48,.875],[.27,.977],[.12,1]]
    for(let i=1;i<steps.length;i++){
      const [a,y]=steps[i-1],[t,e]=steps[i]
      c(['','#77a13e','#82a640','#8aaf42','#94b544','#a9c351'][i],x,-6.57,a*r,y*h,(e-y)*h,t*r)
    }
  }
})
