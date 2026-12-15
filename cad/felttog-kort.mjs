// Genskab det gennemsigtige kortark fra SolidCraft-eksporterne og spillets egne figurer.
import {build} from 'esbuild'
import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const source=`
import * as T from 'three'
import {loadPieces,Pieces} from './src/pieces.js'
window.sheet=async()=>{
  await loadPieces()
  const scene=new T.Scene()
  const cam=new T.OrthographicCamera(-1,1,1,-1,.1,80)
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  const width=240
  const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
  sheet.width=sheet.height=width*3
  renderer.setSize(width*2,width*2)
  scene.add(new T.HemisphereLight('#fff0ce','#dab9db',1.72))
  const key=new T.DirectionalLight('#fff3d4',2.45)
  key.position.set(-5,9,5)
  const rim=new T.DirectionalLight('#ccf3ff',2.3)
  rim.position.set(6,5,-4)
  scene.add(key,rim)
  const game={preview:'sssss',map:{angle:0},wave:1,route:{at:()=>({})},enemies:[],
    pads:[9,10,11].map((type,i)=>({x:0,z:0,y:0,i,tower:{type,rank:1,angle:0}}))}
  const parts=new Pieces(new T.Scene(),{flags:[],mills:[]},game)
  parts.draw(0,cam,40)
  const models=[...parts.pads.map(p=>p.t),...[...'kcmilf'].map(type=>parts.unit({type}).body)]
  const triangles=[]
  for(const [i,model] of models.entries()){
    scene.add(model)
    model.position.set(0,0,0)
    const enemy=i>=3
    model.rotation.y=enemy?-.25:-.35
    const box=new T.Box3().setFromObject(model)
    const span=box.getSize(new T.Vector3())
    const target=box.getCenter(new T.Vector3())
    if(enemy)target.y+=.16
    const half=enemy?1.02:Math.max(span.y*.57,span.x*.56)
    Object.assign(cam,{left:-half,right:half,bottom:-half,top:half})
    cam.position.set(0,target.y+(enemy?4:3.1),11)
    cam.lookAt(target)
    cam.updateProjectionMatrix()
    renderer.render(scene,cam)
    ctx.drawImage(renderer.domElement,i%3*width,Math.floor(i/3)*width,width,width)
    triangles.push(renderer.info.render.triangles)
    scene.remove(model)
  }
  return {data:sheet.toDataURL('image/png').split(',')[1],triangles}
}
`
const {outputFiles}=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,format:'iife',loader:{'.glb':'binary'},write:false})
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage()
  await page.addScriptTag({content:outputFiles[0].text})
  const {data,triangles}=await page.evaluate(()=>window.sheet())
  assert.equal(triangles.length,9)
  assert.ok(triangles.every(n=>n>0&&n<3500))
  console.log('Trekanter pr. kort',triangles)
  await writeFile('assets/felttog.png',Buffer.from(data,'base64'))
}finally{await browser.close()}
