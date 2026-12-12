import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import tower from '../assets/spir.glb'
export const {PI,sin,cos}=Math, TAU=2*PI
export const stone='#ded0ad', gold='#efac2e',teal='#43877d',green='#558923', red='#dc1628',ink='#213039', milk='#fff3d4'
export function random(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
export function canvas(w,h=w){
  const c=document.createElement('canvas');c.width=w;c.height=h
  return c.getContext('2d')
}
export function texture(ctx){
  let tex=new T.CanvasTexture(ctx.canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  return tex
}
export function shapeOf(points){
  const s=new T.Shape()
  points.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z))
  return s.closePath()
}
export async function getSpire(){
  return (await new GLTFLoader().parseAsync(tower.buffer.slice(tower.byteOffset,tower.byteOffset+tower.byteLength),'')).scene
}
// SolidCraft exports metres. Each 100 mm in the model represents one map unit.
// Bake each body's paint into the vertices so a landmark takes a single draw call.
export async function paintedModel(bytes){
  const buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
  const {scene}=await new GLTFLoader().parseAsync(buffer,'')
  scene.scale.multiplyScalar(10)
  scene.updateMatrixWorld(true)
  const parts=[]
  scene.traverse(m=>{
    if(!m.isMesh)return
    const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
    g.applyMatrix4(m.matrixWorld)
    for(const key of Object.keys(g.attributes))if(key!=='position'&&key!=='normal')g.deleteAttribute(key)
    const n=g.attributes.position.count,colors=new Float32Array(n*3)
    for(let j=0;j<n;j++)m.material.color.toArray(colors,3*j)
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    parts.push(g)
  })
  const geometry=mergeGeometries(parts)
  geometry.userData.keep=true
  return geometry
}
const baseGeos=new Map(),plain=new T.MeshLambertMaterial()
function geo(key,f){
  if(!baseGeos.has(key)){let g=f();g.userData.keep=true;baseGeos.set(key,g)}
  return baseGeos.get(key)
}
export function gable(topX,topZ){
  const g=new T.BoxGeometry()
  const v=g.attributes.position
  for(let i=0;i<v.count;i++)if(v.getY(i)>0){v.setX(i,v.getX(i)*topX);v.setZ(i,v.getZ(i)*topZ)}
  g.computeVertexNormals()
  return g
}
export function ringGeo(r){return geo('ring'+r,()=>new T.RingGeometry(r,1,64).rotateX(-PI/2))}
export function kit(scene,seed=13){
  const rand=random(seed),pick=arr=>arr[Math.floor(arr.length*rand())]
  const meshes=new Map(),color=new T.Color(),local=new T.Object3D()
  let transform=new T.Matrix4()
  function place(x,y,z,ry,f,scale=1){
    const old=transform
    const m=new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,z)
    transform=old.clone().multiply(m);f();transform=old
  }
  function push(g,c,x,y,z,w=1,h=1,d=1,ry=0,rx=0,rz=0){
    local.position.set(x,y,z);local.scale.set(w,h,d);local.rotation.set(rx,ry,rz,'YXZ')
    local.updateMatrix()
    if(!meshes.has(g)) meshes.set(g,{matrices:[],colors:[]})
    const data=meshes.get(g)
    data.matrices.push(local.matrix.clone().premultiply(transform))
    data.colors.push(color.set(c).clone())
  }
  function add(obj){
    obj.applyMatrix4(transform);scene.add(obj);return obj
  }
  function finish(){
    for(let [g,{matrices,colors}] of meshes){
      const o=new T.InstancedMesh(g,plain,matrices.length)
      matrices.forEach((m,i)=>{o.setMatrixAt(i,m);o.setColorAt(i,colors[i])})
      o.receiveShadow=o.castShadow=true
      scene.add(o)
    }
    meshes.clear()
  }
  function box(c,x,y,z,w,h,d,ry,rx,rz){push(geo('box',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,ry,rx,rz)}
  function oval(c,x,y,z,w,h=w,d=w,ry,rx,rz){push(geo('ball',()=>new T.SphereGeometry(1,10,7)),c,x,y,z,w,h,d,ry,rx,rz)}
  function leaf(c,x,y,z,w,h=w,d=w,ry,rx,rz){push(geo('leaf',()=>new T.DodecahedronGeometry(1,0)),c,x,y,z,w,h,d,ry,rx,rz)}
  function tube(c,x,y,z,r,h,top=r,n=12,ry,rx,rz){
    const t=+(top/r).toFixed(3)
    push(geo('c'+n+'-'+t,()=>new T.CylinderGeometry(t,1,1,n)),c,x,y,z,r,h,r,ry,rx,rz)
  }
  function roof(c,x,y,z,w,h,d,tx=.72,tz=.04,ry=0){
    tx=+tx.toFixed(2);tz=+tz.toFixed(2)
    push(geo('h'+tx+':'+tz,()=>gable(tx,tz)),c,x,y,z,w,h,d,ry)
  }
  function beam(c,a,b,r,n=6){
    const dir=new T.Vector3(...b).sub(new T.Vector3(...a))
    const len=dir.length()
    const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()),'YXZ')
    tube(c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,n,rot.y,rot.x,rot.z)
  }
  function panel(mat,x,y,z,w,h,ry=0,rx=0){
    const o=new T.Mesh(geo('plane',()=>new T.PlaneGeometry()),mat)
    o.position.set(x,y,z);o.rotation.set(rx,ry,0,'YXZ');o.scale.set(w,h,1)
    o.receiveShadow=true;return add(o)
  }
  return {scene,add,place,push,box,oval,tube,leaf,roof,beam,panel,finish,rand,pick,flags:[],mills:[],cache:{}}
}
export function disposeScene(root){
  const materials=new Set()
  root.traverse(o=>{
    if(o.isInstancedMesh||o.isLight)o.dispose?.()
    if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose()
    if(o.material&&o.material!==plain)materials.add(o.material)
  })
  for(let m of materials){m.map?.dispose();m.dispose()}
}
