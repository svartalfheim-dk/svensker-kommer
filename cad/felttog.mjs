import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

// Byg med node cad/felttog.mjs [navn]. Z er op, fronten vender mod −Y.
// 100 mm i SolidCraft svarer til én baneenhed. Hatte sidder ved z = 135 mm.
const red='#e82632',red2='#ab1725',gold='#ffbc17',light='#fff298',white='#fff5db',
  navy='#192947',blue='#1162ce',sky='#73d7ee',green='#108443',butter='#ffd78c'
const axisX=[1,0,0],front=[0,-1,0],sides=[-1,1]
const cli=(...args)=>execFileSync('solidcraft-cli',args,{encoding:'utf8'})

function model(file,top,limits,draw){
  if(process.argv.length>2&&!process.argv.slice(2).includes(file))return
  const commands=[],paint=new Map(),parts=[]
  const cmd=(command,params)=>commands.push({command,params})
  function solid(color,kind,options){
    const name=file+'-'+(parts.length+1)
    cmd('solid.'+kind,{name,body_name:name,operation:'new',...options})
    parts.push(name)
    if(!paint.has(color))paint.set(color,[])
    paint.get(color).push(name)
  }
  const b=(color,x,y,z,length,width,height)=>solid(color,'box',{center:[x,y,z],length,width,height})
  const c=(color,z,radius,height,upper=radius,x=0,y=0,axis=[0,0,1])=>
    solid(color,upper===radius?'cylinder':'cone',{base:[x,y,z],radius,height,axis,...(upper===radius?{}:{top_radius:upper})})
  const o=(color,x,y,z,radius)=>solid(color,'sphere',{center:[x,y,z],radius})
  // Ekstrudér farvede profiler i valgte planer. Små polygoner holder trekanttallet nede.
  function profile(color,points,distance,origin,x_dir,y_dir){
    cmd('sketch.create',{name:'Kontur'+(parts.length+1),plane:{origin,x_dir,y_dir}})
    cmd('sketch.line',{points,closed:true,infer:false})
    cmd('sketch.finish',{})
    solid(color,'extrude',{distance})
  }
  const face=(color,y,d,points)=>profile(color,points,d,[0,y,0],axisX,[0,0,1])
  const side=(color,x,d,points)=>profile(color,points,d,[x,0,0],[0,1,0],[0,0,1])
  const lid=(color,z,d,points)=>profile(color,points,d,[0,0,z],axisX,[0,1,0])
  draw({b,c,o,face,side,lid})
  for(const [color,bodies] of paint)cmd('appearance.assign',{color,bodies})
  const script='cad/'+file+'.json',glb='assets/'+file+'.glb'
  writeFileSync(script,JSON.stringify({commands},null,2)+'\n')
  const result=JSON.parse(cli('eval',script))
  assert.equal(result.total.open_bodies_skipped,0)
  assert.ok(result.bodies.every(body=>body.closed))
  assert.deepEqual(result.bodies.map(body=>body.name).sort(),parts.sort())
  const min=[0,1,2].map(i=>Math.min(...result.bodies.map(body=>body.bbox.min[i])))
  const max=[0,1,2].map(i=>Math.max(...result.bodies.map(body=>body.bbox.max[i])))
  const dims=max.map((v,i)=>Math.round(v-min[i]))
  assert.ok(Math.abs(max[2]-top)<.01,file+' top '+max[2])
  assert.ok(min[2]>=-.01&&dims.every((v,i)=>v<=limits[i]),file+' size '+dims.join(' × '))
  cli('run',script,'--param-check','strict','--quiet','--chord','4','--save','cad/'+file+'.sc','--out',glb)
  const data=readFileSync(glb)
  assert.equal(data.toString('ascii',0,4),'glTF')
  const gltf=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
  assert.equal(gltf.meshes.length,parts.length)
  const triangles=gltf.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+gltf.accessors[p.indices].count/3,0)
  console.log(file,parts.length+' legemer',dims.join(' × ')+' mm',triangles+' trekanter')
  assert.ok(triangles>0&&triangles<=limits[3])
}

model('grisetaaodde',335,[200,200,335,3000],({c,b,o})=>{
  c('#415572',0,98,15,91)
  c('#fbd088',13,92,9,87)
  c(red2,22,82,12,79)
  for(let i=0;i<5;i++)c(i%2?white:red,34+32*i,78-6*i,32,72-6*i)
  b(navy,0,-73,52,32,15,49)
  b('#4bbdce',0,-82,57,20,4,22)
  for(const s of sides)b(navy,60*s,0,124,11,15,28)
  c(navy,194,50,12,78)
  c(red2,206,81,12)
  c(gold,218,82,5)
  c(navy,223,56,6)
  c(light,229,49,44)
  for(let i=0;i<6;i++){
    const a=(i+.5)*Math.PI/3
    c('#7d2235',226,5,50,5,49*Math.cos(a),49*Math.sin(a))
  }
  c('#f8a016',250,21,7,21,0,-46,front)
  c('#fffcd7',250,16,6,16,0,-52,front)
  c(navy,272,63,8)
  c(red,280,67,34,11)
  c(navy,312,8,11)
  o(gold,0,0,325,10)
})

model('poelsevogn',235,[216,175,235,3000],({c,b,face,o})=>{
  b('#733527',0,4,34,168,103,23)
  b(red,0,4,69,178,109,66)
  b(white,0,4,48,180,111,10)
  b(white,0,51,133,173,10,68)
  b('#16455e',0,44,132,161,9,52)
  b('#f1dfb5',0,-10,103,193,129,9)
  b('#913624',0,-69,98,192,11,8)
  for(const s of sides){
    b('#ffdc94',s*83,0,134,9,100,58)
    b(s===1?'#e24532':sky,s*88,10,133,5,73,43)
    c(navy,25,25,14,25,s*83,-9,[s,0,0])
    c('#e7ecd5',25,16,4,16,s*97,-9,[s,0,0])
    c('#4f6582',25,8,4,8,s*101,-9,[s,0,0])
    b('#eb3237',s*83,-46,134,11,10,58)
    c(s===1?gold:red,108,9,17,9,53*s,-52)
    c(s===1?gold:red,125,9,12,3,53*s,-52)
  }
  b('#a72124',0,0,166,200,134,11)
  b('#ab1725',0,-52,70,102,5,31)
  b(red,0,-55,70,50,5,26)
  b(white,0,-58,70,50,3,6)
  b(white,-7,-58,70,6,3,26)
  for(let i=-4;i<=4;i++){
    const shade=i%2?white:red
    b(shade,i*22,-8,176,22,150,12)
    face(shade,-77,6,[[i*22-11,177],[i*22-11,154],[i*22,147],[i*22+11,154],[i*22+11,177]])
  }
  // Den ristede over taget står fri af den stribede markise.
  c('#e29335',201,21,108,21,-54,0,axisX)
  for(const s of sides){
    o('#e29335',54*s,0,201,21)
    o('#cb2621',75*s,-4,219,13)
  }
  c('#de3823',219,13,150,13,-75,-4,axisX)
  c('#ffcd56',201,16,113,16,-56.5,-15,axisX)
  const zig=[[-55,223],[-37,234],[-19,223],[0,234],[19,223],[37,234],[55,223]]
  face('#ffec5d',-15,7,[...zig.map(([x,z])=>[x,z+1]),...zig.toReversed().map(([x,z])=>[x,z-6])])
})

model('kronkringle',295,[210,185,295,2800],({c,b,o,face,side})=>{
  b('#5d3241',0,0,9,187,136,18)
  b('#cf5430',0,0,74,177,128,112)
  b('#8f3433',0,0,26,183,130,15)
  b(butter,0,-65,79,159,9,78)
  b('#43223a',0,-70,80,143,5,63)
  for(let x=-1;x<=1;x++){
    b('#aa4929',x*47,-73,81,40,5,51)
    b('#fac165',x*47,-77,77,43,10,3)
  }
  b('#6f2d37',0,-82,44,172,26,8)
  b(butter,0,0,124,188,135,13)
  side('#13515b',-100,200,[[-87,129],[87,129],[20,184],[-20,184]])
  side('#368e85',-100,200,[[-88,134],[-82,128],[-12,184],[-18,190]])
  b('#186965',0,0,187,204,44,9)
  b('#742f3a',66,32,176,25,26,57)
  b('#cc5139',66,32,205,32,31,9)
  // To gyldne løkker med stænger, der krydser hinanden under kronen.
  for(const s of sides){
    const edge=points=>points.map(([x,z])=>[x*s,z])
    face('#bc5e12',12,30,edge([[-20,185],[47,245],[67,245],[83,233],[85,209],[70,189],[47,185],[13,212],[27,224],[54,204],[65,214],[63,226],[53,229],[-8,175]]))
    face(gold,-17,10,edge([[-20,185],[47,245],[67,245],[83,233],[85,209],[70,189],[47,185],[13,212],[27,224],[54,204],[65,214],[63,226],[53,229],[-8,175]]))
  }
  face(gold,10,39,[[-29,235],[-43,273],[-15,260],[0,290],[15,260],[43,273],[29,235]])
  face('#ffef75',-29,5,[[-24,240],[-31,261],[-10,251],[0,273],[10,251],[31,261],[24,240]])
  b('#a8441c',0,-9,234,64,43,9)
  o(light,0,-10,286,9)
  c('#df2454',251,9,7,9,0,-33,front)
})

// De enkelte brød i vinduet tegnes som én instansgruppe med 0–6 kopier.
model('bagvaerk',17,[35,14,20,125],({b,face})=>{
  face('#f28c1f',5,11,[[-16,5],[-13,12],[-7,16],[7,16],[13,12],[16,5],[14,0],[-14,0]])
  b(light,0,-6,8,24,3,7)
  for(const s of sides)b('#f28c1f',6*s,-8,11,3,2,12)
})

const rim=(x,y,n,r)=>Array.from({length:n},(_,i)=>{
  const a=i*2*Math.PI/n
  return [x+r*Math.cos(a),y+r*Math.sin(a)]
})
model('knaekbroed',177,[126,126,150,700],({c,lid,face})=>{
  c('#87451a',133,49,12,56)
  c('#ffcc6d',145,62,18,59)
  c('#bc6a25',163,54,10,49)
  lid('#623618',173,4,rim(0,0,10,13))
  for(let i=0;i<8;i++){
    const a=2*Math.PI*i/8
    lid('#844019',173,3,rim(34*Math.cos(a),34*Math.sin(a),6,5))
  }
  face('#f4b24e',-30,13,rim(0,61,14,32))
  face('#985029',-43,4,rim(0,61,14,25))
  face('#ffe598',-47,4,rim(0,61,10,9))
})

model('krebs',214,[155,112,175,750],({c,face})=>{
  c('#b82129',134,48,9)
  c(red,143,45,26,27)
  c(white,169,27,17,17)
  c(red,186,17,28,2)
  for(const s of sides){
    face('#ac1730',-9,24,[[27,54],[45,49],[69,69],[72,110],[55,84],[48,104],[34,82],[39,68]].map(([x,z])=>[s*x,z]))
    face('#fa3620',-28,10,[[29,60],[46,53],[66,71],[72,110],[55,85],[48,104],[35,82],[40,69]].map(([x,z])=>[s*x,z]))
    face('#ffab5e',-37,4,[[54,69],[61,82],[63,73],[56,64]].map(([x,z])=>[s*x,z]))
  }
})

model('midsommer',177,[136,136,55,900],({c,lid})=>{
  c('#135d3d',133,48,12,53)
  c('#79c333',145,54,11,45)
  for(let i=0;i<7;i++){
    const a=2*Math.PI*i/7-Math.PI/2,x=43*Math.cos(a),y=43*Math.sin(a)
    const petal=rim(0,0,12,22).map(([u,v],j)=>[x+u*(j%2?.55:1),y+v*(j%2?.55:1)])
    lid(i===1||i===5?'#eb4a96':white,146,19,petal)
    lid(gold,165,12,rim(x,y,7,9))
  }
  lid(green,155,8,rim(0,0,12,24))
})

model('vasalob',208,[100,162,210,850],({c,side,o})=>{
  c('#10c5e0',133,46,16)
  c(white,149,47,10)
  c(blue,159,44,26,22)
  o('#e5ffff',0,0,190,18)
  for(const s of sides){
    side('#ffb215',s*16-8,16,[[-85,15],[-76,1],[69,1],[74,8],[-68,8]])
    side('#fff373',s*16-4,8,[[-85,15],[-68,8],[-35,8],[-35,11],[-68,11]])
  }
})

model('lucia',216,[104,106,177,800],({c,b,face})=>{
  c(white,132,48,17)
  c(green,149,49,8)
  b(white,0,31,76,73,19,70)
  for(let i=0;i<5;i++){
    const a=i*2*Math.PI/5-Math.PI/2,x=Math.cos(a)*39,y=Math.sin(a)*39
    b(white,x,y,174,11,11,38)
    face('#ff8608',y+6,12,[[x-9,201],[x,216],[x+9,201],[x,190]])
    face(light,y-6,3,[[x-5,200],[x,209],[x+5,200],[x,193]])
  }
})

model('fladpakke',197,[138,113,80,400],({b,lid,face})=>{
  b('#9f522c',0,0,143,125,94,17)
  b('#d69852',0,0,167,134,102,39)
  b(butter,0,0,187,136,104,6)
  lid(blue,190,4,[[-59,52],[-30,52],[58,-52],[29,-52]])
  b(blue,43,-52,168,28,4,52)
  b(blue,-44,52,168,28,4,52)
  b('#fff5d5',-31,-52,168,51,4,27)
  face(navy,-54,2,[[-50,178],[-43,178],[-43,163],[-28,163],[-28,157],[-50,157]])
  lid('#183451',194,3,[[-46,-34],[-31,-34],[-31,18],[8,18],[8,32],[-46,32]])
})
