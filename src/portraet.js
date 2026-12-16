import * as T from 'three'

// Vis præcis den figur, som banen bruger. Kameraet er kun til opslaget.
// Genbrug spillets WebGL-kontekst og delte materialer, også på telefoner.
export function showVisitor(view,canvas,type){
  const scene=new T.Scene(),size=canvas.width
  const unit=view.pieces.unit({type})
  view.live.remove(unit.group,...unit.bars)
  unit.body.position.y=unit.rider?.55:0
  const sun=view.sun.clone()
  sun.castShadow=false
  sun.position.set(-4,7,5)
  scene.add(view.sky.clone(),sun,unit.group)
  const box=new T.Box3().setFromObject(unit.group,true)
  const center=box.getCenter(new T.Vector3())
  const half=(box.max.y-box.min.y)*.60
  const camera=new T.OrthographicCamera(-half,half,half,-half,.1,30)
  camera.position.set(0,center.y+2.5,12)
  camera.lookAt(0,center.y,0)
  const target=new T.WebGLRenderTarget(size,size,{samples:ANDROID_APP?0:4})
  target.texture.colorSpace=T.SRGBColorSpace
  const context=canvas.getContext('2d')
  const pixels=new Uint8Array(size*size*4),image=context.createImageData(size,size)
  const r=view.renderer
  let turn=unit.rider?-.84:-.43,drag=null,frame=0
  function draw(){
    frame=0
    unit.group.rotation.y=turn
    const saved=r.getRenderTarget(),auto=r.autoClear,color=r.getClearColor(new T.Color()),alpha=r.getClearAlpha()
    try{
      r.setRenderTarget(target)
      r.setClearColor(0,0)
      r.autoClear=true
      r.render(scene,camera)
      r.readRenderTargetPixels(target,0,0,size,size,pixels)
    }finally{
      r.setRenderTarget(saved)
      r.setClearColor(color,alpha)
      r.autoClear=auto
    }
    const row=size*4
    for(let i=0;i<size;i++)image.data.set(pixels.subarray(i*row,(i+1)*row),(size-i-1)*row)
    context.putImageData(image,0,0)
  }
  function spin(step){
    turn+=step
    if(!frame)frame=requestAnimationFrame(draw)
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    drag=e.clientX
  }
  canvas.onpointermove=e=>{
    if(drag===null||!canvas.hasPointerCapture(e.pointerId))return
    spin((e.clientX-drag)*.025)
    drag=e.clientX
  }
  canvas.onlostpointercapture=()=>{drag=null}
  for(const button of canvas.parentNode.querySelectorAll('[data-turn]'))button.onclick=()=>spin(Number(button.dataset.turn)*Math.PI/4)
  draw()
  return ()=>{
    cancelAnimationFrame(frame)
    target.dispose()
  }
}
