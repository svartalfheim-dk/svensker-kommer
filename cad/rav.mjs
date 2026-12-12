import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// Ravdragen og de to sokler. Spillets x, y (op), z i mm. 100 mm pr. baneenhed.
// Hver bevægelig del har sit eget koordinatsystem med origo på drejeaksen.
const {PI,cos,sin,hypot}=Math
const ruby='#97072c',garnet='#5b1226',orange='#fc6714',copper='#c64217',
  amber='#ff9f15',gold='#ffd546',sun='#fff5a2',ivory='#fffae8',night='#201930'
const cad=([x,y,z])=>[x,-z,y]
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0)
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
const unit=v=>v.map(t=>t/hypot(...v))
const mix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v))
function model(file,draw){
  if(process.argv.length>2&&!process.argv.slice(2).includes(file))return
  const commands=[],paint=new Map(),volumes=[]
  const op=(command,params)=>commands.push({command,params})
  function part(c,type,params,volume){
    const name='Del'+(volumes.length+1)
    op('solid.'+type,{operation:'new',name,body_name:name,...params})
    if(!paint.has(c))paint.set(c,[])
    paint.get(c).push(name)
    volumes.push(volume)
    return name
  }
  function cone(c,p,q,r,t=r){
    const base=cad(p),v=sub(cad(q),base),height=hypot(...v)
    part(c,r===t?'cylinder':'cone',{radius:r,base,height,axis:unit(v),...(r===t?{}:{top_radius:t})},PI*height*(r*r+r*t+t*t)/3)
  }
  function gem(c,p,r,y=r,z=r){
    const center=cad(p)
    const body=part(c,'sphere',{center,radius:r},4/3*PI*r*y*z)
    if(r!==y||r!==z)op('solid.scale',{bodies:[body],origin:center,factors:[1,z/r,y/r]})
  }
  function ring(c,h,r,t){
    part(c,'torus',{center:[0,0,h],major:r,minor:t},2*PI*PI*r*t*t)
  }
  // Extrudér hver ravfacet på dens egen plan, med tykkelse på begge sider.
  function plate(c,outline,d){
    const pts=outline.map(cad),origin=pts[0]
    const x_dir=unit(sub(pts[1],origin))
    const y_dir=unit(cross(cross(x_dir,sub(pts[2],origin)),x_dir))
    const points=pts.map(p=>[dot(sub(p,origin),x_dir),dot(sub(p,origin),y_dir)])
    const area=points.reduce((sum,[x,y],j)=>{
      const q=points[(j+1)%points.length]
      return sum+(x*q[1]-y*q[0])/2
    },0)
    op('sketch.create',{name:'Profil'+(volumes.length+1),plane:{origin,x_dir,y_dir}})
    op('sketch.line',{points,closed:true})
    op('sketch.finish',{})
    part(c,'extrude',{distance:d,direction:'symmetric'},Math.abs(area)*d)
  }
  draw({cone,gem,plate,ring})
  for(const [color,bodies] of paint)op('appearance.assign',{color,bodies})
  const script='cad/'+file+'.json'
  writeFileSync(script,JSON.stringify({commands},null,2))
  const run=(...args)=>execFileSync('solidcraft-cli',args,{encoding:'utf8',maxBuffer:6e6})
  const result=JSON.parse(run('eval',script))
  const size=[0,1,2].map(i=>Math.round(Math.max(...result.bodies.map(b=>b.bbox.max[i]))-Math.min(...result.bodies.map(b=>b.bbox.min[i]))))
  assert.equal(result.bodies.length,volumes.length)
  assert.equal(result.total.open_bodies_skipped,0)
  for(const b of result.bodies){
    const v=volumes[Number(b.name.slice(3))-1]
    assert.ok(b.closed&&Math.abs(b.volume_mm3-v)<v*.001,b.name+' '+b.volume_mm3+' '+v)
  }
  if(file==='ravpodium')assert.deepEqual(size,[242,242,100])
  run('run',script,'--quiet','--chord','2.1','--out','assets/'+file+'.glb','--save','cad/'+file+'.sc')
  console.log(file,volumes.length,size)
}

// Krop med ravhjerte, skæl, to par poter og små kløer.
model('ravdrage',({cone,gem})=>{
  gem(copper,[0,-6,-16],62,56,105)
  gem(orange,[0,3,6],65,56,85)
  gem(gold,[0,-23,34],52,42,63)
  cone(copper,[0,0,-66],[0,2,-143],49,29)
  cone(orange,[0,3,37],[0,21,115],48,34)
  cone(gold,[0,16,85],[0,19,99],43,41)
  cone(ruby,[0,18,91],[0,19,97],44,43)
  for(let i=0;i<4;i++){
    const z=-54-24*i,h=46-i*5
    cone(ruby,[0,h-10,z],[0,h+30,z-28],17-1.6*i,1)
    cone(gold,[0,h+9,z-13],[0,h+31,z-28],10-i,1)
  }
  for(const s of [-1,1]){
    for(const j of [0,1]){
      const z=40-j*102,r=j?25:17
      gem(j?orange:copper,[s*45,-20,z],r,r+5,r+12)
      cone(ruby,[s*54,-18,z],[s*62,-56,z-43],r-3,r*.63)
      gem(amber,[s*62,-56,z-43],r*.76,r*.6,r*1.1)
      for(let d of [-1,1])cone(ivory,[s*62+d*6,-59,z-48],[s*64+d*10,-61,z-77],6,1)
    }
    for(let i=0;i<3;i++)gem(amber,[s*(42-i*4),30,-18-i*21],12,14,15)
  }
  gem(garnet,[0,52,1],39,16,48)
  gem(gold,[0,60,1],35,16,42)
  gem(amber,[0,64,1],29,21,37)
  gem(sun,[0,76,1],19,15,28)
  gem(ivory,[-6,87,9],8)
})

// Bred mule, bærstensøjne og to tilbagestrøgne horn.
model('ravhoved',({cone,gem})=>{
  gem(orange,[0,8,36],62,53,62)
  gem(amber,[0,17,45],58,48,54)
  gem(gold,[0,-17,93],43,23,49)
  gem(garnet,[0,-7,104],44,17,46)
  gem(orange,[0,4,103],47,29,50)
  gem(amber,[0,13,113],45,23,40)
  for(const s of [-1,1]){
    cone(copper,[s*38,36,19],[s*61,73,-31],21,14)
    cone(gold,[s*61,73,-31],[s*70,91,-89],14,2)
    gem(gold,[s*50,55,-5],19)
    cone(ruby,[s*46,7,28],[s*97,27,-36],19,2)
    cone(gold,[s*53,14,24],[s*94,30,-32],9,1)
    cone(copper,[s*48,-6,39],[s*82,-8,-11],16,2)
    gem(ruby,[s*44,23,68],23,25,24)
    gem(sun,[s*46,24,72],20,22,22)
    gem(night,[s*51,28,79],16,20,18)
    gem(ivory,[s*54,39,88],7)
    cone(copper,[s*20,42,78],[s*74,53,23],11,3)
    gem(copper,[s*20,30,128],10,8,14)
    gem(garnet,[s*20,35,131],6,6,9)
    cone(ivory,[s*37,-7,115],[s*39,-29,112],7,.6)
  }
  cone(ruby,[0,45,24],[0,85,-19],20,1)
  gem(gold,[0,57,51],17,10,26)
  gem(ruby,[0,63,51],12,10,18)
  gem(sun,[0,70,53],7)
})

// Håndleddet er et hængsel langs z. Halvdelen spejles ved samling i spillet.
function membrane(plate,a,b,c,light){
  const u=mix(a,b,.51),v=mix(a,c,.51),r=mix(a,b,.86),s=mix(a,c,.86)
  plate(light?amber:orange,[a,u,v],5)
  plate(light?'#ed4a14':'#c01a28',[u,r,s,v],5)
  plate(light?ruby:'#801037',[r,b,c,s],5)
}
model('ravarm',({cone,gem,plate})=>{
  const pivot=[128,0,98],shoulder=[0,0,5],root=[0,-14,-128],notch=[69,5,-84],joint=[128,0,-186]
  membrane(plate,pivot,shoulder,root,true)
  membrane(plate,pivot,root,notch,false)
  membrane(plate,pivot,notch,joint,true)
  cone(ruby,shoulder,pivot,23,15)
  cone(gold,[0,12,10],[128,9,101],10,6)
  cone(copper,pivot,joint,10,3)
  cone(gold,[128,4,98],[128,2,-179],5,2)
  gem(gold,pivot,22)
  gem(ruby,[128,14,98],13)
  cone(gold,pivot,[141,27,149],13,1)
})
model('ravvinge',({cone,gem,plate})=>{
  const wrist=[0,0,98],edge=[78,9,125],tips=[[222,-19,60],[184,-18,-69],[106,-7,-153],[0,0,-186]]
  const folds=[[153,13,22],[106,17,-50],[41,9,-96]]
  membrane(plate,wrist,edge,tips[0],true)
  cone(copper,wrist,edge,16,14)
  cone(copper,edge,tips[0],14,2)
  cone(gold,[0,9,98],[78,18,125],8,6)
  cone(gold,[78,18,125],[222,-18,60],6,1)
  gem(amber,edge,14)
  for(let i=0;i<3;i++){
    const a=tips[i],b=tips[i+1],m=folds[i]
    membrane(plate,wrist,a,m,false)
    membrane(plate,wrist,m,b,true)
    cone(copper,wrist,a,9,2)
    const h=mix(wrist,m,.6)
    gem(gold,h,6.6)
    gem(sun,mix(wrist,m,.71),4)
  }
})

// Tre skalerede led før det lysende blad på halespidsen.
model('ravhale',({cone,gem})=>{
  gem(copper,[0,0,0],29)
  cone(orange,[0,0,0],[0,0,-96],29,20)
  cone(gold,[0,0,-24],[0,0,-33],29,27)
  cone(ruby,[0,17,-40],[0,53,-80],15,1)
  cone(gold,[0,30,-53],[0,54,-81],10,1)
})
model('ravblad',({plate,gem})=>{
  const a=[0,0,3],b=[0,1,-105],m=[0,23,-41]
  for(let s of [-1,1]){
    const edge=[37*s,3,-36],vein=[15*s,18,-41]
    plate(ruby,[a,[43*s,0,-12],[33*s,0,-54],[0,0,-105]],6)
    plate(amber,[a,m,edge],6)
    plate(orange,[b,m,edge],6)
    plate(sun,[a,m,vein],9)
    plate(gold,[b,m,vein],9)
  }
  gem(sun,[0,21,-40],9)
})

// Heltesokkel med tre trin, rødt emaljefelt og hvidt kors.
model('ravpodium',({cone,gem,plate,ring})=>{
  const red='#e01432',brass='#a74a11'
  for(const [h,r,top,t,c] of [
    [0,121,121,11,garnet],[11,121,115,8,gold],[19,115,107,9,brass],
    [28,107,96,23,ruby],[51,96,107,8,gold],[59,107,96,11,ivory],
    [70,96,85,11,red],[81,85,85,4,brass],[85,83,83,5,red]
  ])cone(c,[0,h,0],[0,h+t,0],r,top)
  ring(gold,84,83,6)
  ring(amber,28,108,5)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const a=s*(.809+i*.463),p=[100*sin(a),44,100*cos(a)]
      gem(i%2?ivory:gold,p,9,13,9)
    }
    const edge=[[66,57],[86,100],[93,75],[110,94],[103,54]]
    plate(gold,edge.map(([x,y])=>[x*s,y,8]),22)
    gem(red,[88*s,74,19],7)
  }
  plate(ivory,[[-28,92,-76],[-8,92,-78],[-8,92,-11],[76,92,-11],[76,92,10],[-8,92,10],[-8,92,78],[-28,92,76],[-28,92,10],[-76,92,10],[-76,92,-11],[-28,92,-11]],5)
})
model('ravstjerne',({plate})=>{
  plate(garnet,[[0,18,0],[16,0,0],[0,-18,0],[-16,0,0]],6)
  plate(gold,[[0,14,4],[12,0,4],[0,-14,4],[-12,0,4]],7)
  plate(sun,[[0,9,9],[7,0,9],[0,-9,9],[-7,0,9]],5)
})

// Svævende krone til det magiske spor med en lys keramikring og fire facetter.
model('ravkrone',({cone,ring})=>{
  const blue='#34ccff',violet='#7643ff',light='#edffff'
  ring(violet,0,69,6.8)
  ring(blue,4,69,4.6)
  ring(light,8,69,2)
  for(let i=0;i<4;i++){
    const x=69*cos(i*PI/2),z=69*sin(i*PI/2)
    cone(violet,[x,-2,z],[x,11,z],4,13)
    cone(blue,[x,11,z],[x,37,z],13,.7)
    cone(light,[x,11,z],[x,22,z],14,5)
  }
})
