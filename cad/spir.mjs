import {writeFileSync} from "node:fs"
import {execFileSync} from "node:child_process"
import assert from "node:assert/strict"

// Silhouetten af kobbertaget og de tre kroner over Christiansborgs tårn.
// Højde og radius for hvert knæk i taget på spilmodellen, i mm.
const steps = [
  [0,111],[7,111],[15,94],[27,88],[35,87],[39,97],[46,97],[50,93],[74,96],
  [87,93],[100,83],[110,74],[120,66],[132,65],[136,71],[141,71],[145,65],
  [209,60],[214,69],[221,69],[226,63],[248,61],[260,53],[266,50],
  [267,38],[283,38],[285,48],[293,48],[303,38],[308,40],[311,40],[323,45],
  [335,16],[341,12],[344,20],[347,20],[351,27],[360,20],[365,10],[370,6],
  [375,14],[379,19],[383,19],[389,13],[394,4],[413,3]
]
const commands=[], materials=new Map()
let volume=0
function part(name,color,a,b,h,z,x=0,y=0) {
  const shape=a===b?'cylinder':'cone'
  commands.push({command:'solid.'+shape,params:{
    name, body_name:name,operation:'new',base:[x,y,z],height:h,radius:a,...(a!==b?{top_radius:b}:{})
  }})
  if(!materials.has(color)) materials.set(color,[])
  materials.get(color).push(name)
  volume+=Math.PI*h*(a*a+a*b+b*b)/3
}
for(let i=1;i<steps.length;i++){
  const [z,r]=steps[i-1], [up,t]=steps[i]
  let c=z>=303?(r>t?'#468276':'#62ad95'):(z>=145&&z<209)?'#172536':(r>t?'#574244':'#694a45')
  part('Spir'+i,c,r,t,up-z,z)
}
for (let i=0;i<8;i++){
  const a=i*Math.PI/4
  part('Soejle'+i,'#896156',7,6,64,145,62*Math.cos(a),62*Math.sin(a))
  for(let [j,z,r] of [[1,315,41],[2,348,24],[3,378,17]]){
    part('Krone'+j+'tak'+i,'#66b19d',5,7,13,z,r*Math.cos(a),r*Math.sin(a))
  }
}
for(const [color,bodies] of materials) commands.push({command:'appearance.assign',params:{color,bodies}})
writeFileSync('cad/spir.json', JSON.stringify({commands},null,2))
const measure=JSON.parse(execFileSync('solidcraft-cli',['eval','cad/spir.json'],{encoding:'utf8'}))
console.log('Forventet', volume, 'mm³', '222 × 222 × 413 mm')
console.log(measure.total)
assert.ok(Math.abs(measure.total.volume_mm3-volume)<.005*volume)
assert.equal(Math.round(Math.max(...measure.bodies.map(b=>b.bbox.max[2]))),413)
assert.equal(measure.bodies.length,steps.length-1+32)
execFileSync('solidcraft-cli',['run','cad/spir.json','--quiet','--chord','1.5','--out','assets/spir.glb'],{stdio:'inherit'})
execFileSync('solidcraft-cli',['run','cad/spir.json','--quiet','--save','cad/spir.sc'],{stdio:'inherit'})
