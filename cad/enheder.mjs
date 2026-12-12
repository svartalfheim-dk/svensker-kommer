import {writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

// Lokale mål i mm. Spillet viser hver 100 mm som én baneenhed.
// Hver del er et farvet legeme. Der udføres ingen samlinger eller booleske snit.
const red='#ca1f29',gold='#ffb920',light='#ffed87',blue='#294fc8',dark='#20243b'
function model(file,expected,draw){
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
  assert.deepEqual(size,expected)
  assert.equal(result.bodies.length,count)
  assert.equal(result.total.open_bodies_skipped,0)
  assert.ok(Math.abs(result.total.volume_mm3-volume)<.001*volume)
  run('run',script,'--quiet','--chord','1.2','--out','assets/'+file+'.glb')
  run('run',script,'--quiet','--save','cad/'+file+'.sc')
}
model('klokke',[202,202,265],(c,b,o)=>{
  c('#655064',0,92,25,84)
  c(gold,18,89,8)
  for(const x of [-54,54])for(const y of [-54,54]){
    b(red,x,y,93,22,22,136)
    b('#981929',x,y,39,28,28,25)
    b(gold,x,y,148,29,29,15)
  }
  c('#913636',149,94,17)
  c('#6b391c',53,5,45)
  o(gold,0,0,51,12)
  c('#f18c11',62,53,18,39)
  c(light,61,55,7)
  c(gold,80,39,45,29)
  c('#f38e07',121,30,18,15)
  c(light,96,39,5,38)
  c(gold,135,13,16)
  c('#096664',162,101,12,95)
  c('#48b47f',174,95,32,38)
  c('#228873',206,38,38,8)
  o(gold,0,0,251,14)
})
model('moent',[196,196,258],(c,b,o)=>{
  c('#4f375d',0,98,19,91);c(gold,17,91,9)
  c(blue,24,76,106)
  c('#121949',63,39,3,39,0,-77,[0,-1,0])
  for(let i=0;i<8;i++){
    const a=2*Math.PI*(i+.5)/8,x=76*Math.cos(a),y=76*Math.sin(a)
    c(gold,22,11,101,9,x,y);c(light,112,15,12,15,x,y)
  }
  c('#ece4be',121,91,13);c(red,134,96,53,23)
  c('#ef7a2c',132,96,9);c(gold,177,30,8)
  c(gold,215,43,15,43,0,-8,[0,1,0]);c('#ed8510',215,34,4,34,0,-11,[0,1,0])
  b(light,0,-14,215,36,6,9);b(light,-4,-14,215,9,6,43)
  for(let i=0;i<3;i++)c(i===1?'#e98c12':gold,9+i*9,19,9,19,-9,-78)
})
model('aelling',[86,122,138],(c,b,o)=>{
  const feather='#ffce20'
  o(feather,0,5,38,36)
  o(feather,0,29,42,26)
  for(let s of [-1,1]){
    o('#ffae14',29*s,10,38,14)
    b('#fc7613',14*s,-4,6,19,29,12)
  }
  o(feather,0,-19,84,34)
  for(let s of [-1,1]){
    o(dark,14*s,-47,88,5.8)
    o('#fffdee',14*s-1,-51,90,2)
  }
  b('#ff780e',0,-54,73,36,26,10)
  c(blue,104,38,11,36,0,-19);c(gold,112,38,5,38,0,-19)
  c(blue,117,28,21,30,0,-19)
})
