import * as T from 'three'

// Read the existing landscape straight down once, including thin walls,
// trees, angled buildings and holes in ring-shaped forts. One pixel is 1/8
// of a game unit. MeshDepthMaterial with BasicDepthPacking gives linear
// heights in an orthographic view, from 0 (ground) to 255 (32 units).
const scale=8,N=64*scale
function heightMap({map,renderer:r}){
  const cam=new T.OrthographicCamera(-32,32,32,-32,.01,32.01)
  cam.position.set(0,32.01,0);cam.up.set(0,0,-1);cam.lookAt(0,0,0)
  const target=new T.WebGLRenderTarget(N,N)
  const depth=new T.MeshDepthMaterial({side:T.DoubleSide})
  const old=r.getRenderTarget(),material=map.overrideMaterial
  const pixels=new Uint8Array(N*N*4)
  try{
    map.overrideMaterial=depth
    r.setRenderTarget(target);r.render(map,cam)
    r.readRenderTargetPixels(target,0,0,N,N,pixels)
  }finally{
    map.overrideMaterial=material;r.setRenderTarget(old)
    depth.dispose();target.dispose()
  }
  const heights=new Uint8Array(N*N)
  for(let z=0;z<N;z++)for(let x=0;x<N;x++)heights[z*N+x]=pixels[((N-1-z)*N+x)*4]
  return heights
}

function barriers(view,heights){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=N
  const c=canvas.getContext('2d',{willReadFrequently:true})
  // Use the unshaded play surface, before routes and contact shadows.
  c.drawImage(view.k.cleanMap.image,0,0,N,N)
  const land=c.getImageData(0,0,N,N).data
  c.clearRect(0,0,N,N);c.setTransform(scale,0,0,scale,N/2,N/2)
  c.beginPath()
  for(const [x,z] of view.game.route.line)c.lineTo(x,z)
  c.lineCap=c.lineJoin='round';c.lineWidth=2.58;c.stroke()
  const road=c.getImageData(0,0,N,N).data
  const mask=new Uint8Array(N*N)
  for(let i=0;i<mask.length;i++){
    const j=i*4
    if(road[j+3]>=120)mask[i]=1
    else if(land[j+3]<150||land[j+2]>land[j]+22&&land[j+1]>land[j]+20)mask[i]=2
    else if(heights[i]>=2)mask[i]=3
  }
  return mask
}

// Precompute nearest obstacle and clearance at every possible centre.
// Only the closest obstacle within a large tower's footprint matters.
function clearance(mask){
  const distances=new Uint8Array(129*129),reasons=new Uint8Array(distances.length)
  const offsets=[]
  for(let z=-12;z<=12;z++)for(let x=-12;x<=12;x++){
    const d=Math.round(16*Math.hypot(x+.5,z+.5))
    if(d<=192)offsets.push([z*N+x,d])
  }
  offsets.sort((a,b)=>a[1]-b[1])
  for(let z=2;z<127;z++)for(let x=2;x<127;x++){
    const i=129*z+x,centre=(z*N+x)*4
    for(const [offset,d] of offsets){
      const reason=mask[centre+offset]
      if(reason){distances[i]=d;reasons[i]=reason;break}
    }
  }
  return (x,z,r)=>{
    const i=(2*z+64)*129+2*x+64
    return reasons[i]&&distances[i]<r*scale*16?messages[reasons[i]]:''
  }
}
const messages=['','Hold vejen fri til svenskerne.','Find et sted på land.','Find en fri, flad plet.']

export function createTerrain(view){
  const heights=heightMap(view)
  const terrain=clearance(barriers(view,heights))
  // Don't paint a patch of lawn through a tower or let a tap on a facade
  // accidentally place a defender on the other side. Rotating reveals it.
  terrain.sight=(angle,pitch)=>{
    const dx=Math.sin(angle)*2,dz=Math.cos(angle)*2,dy=Math.tan(pitch)*2
    return (x,z)=>{
      let a=(x+32)*scale,b=(z+32)*scale
      for(let y=dy+1;y<255;y+=dy){
        a+=dx;b+=dz
        if(a<0||b<0||a>=N||b>=N)break
        if(heights[(b|0)*N+(a|0)]>y)return false
      }
      return true
    }
  }
  // Trace the overhead camera ray down the height map. Unlike defenders,
  // visitors can stand on the route, ramparts and roofs.
  terrain.landing=(x,z,angle,pitch)=>{
    const dx=Math.sin(angle)/Math.tan(pitch),dz=Math.cos(angle)/Math.tan(pitch)
    for(let i=512;i>=0;i--){
      const y=i/16,u=x+y*dx,v=z+y*dz
      if(Math.abs(u)>=32||Math.abs(v)>=32)continue
      const h=heights[Math.floor((v+32)*scale)*N+Math.floor((u+32)*scale)]/scale
      if(h>=y)return {x:u,y:h,z:v}
    }
    return null
  }
  return terrain
}
