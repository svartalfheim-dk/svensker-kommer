const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))

export function safeArea(){
  const style=getComputedStyle(document.documentElement)
  const edge=side=>parseFloat(style.getPropertyValue('--safe-'+side))||0
  return {top:edge('top'),bottom:edge('bottom'),left:edge('left'),right:edge('right')}
}

// Zoom, drag and twist use the same pivot. Convert the old midpoint to the
// horizontal plane before rotating, then put it under the new midpoint.
export function pinchCamera(view,[a,b],[c,d]){
  const x=b.x-a.x,y=b.y-a.y,u=d.x-c.x,v=d.y-c.y
  const length=Math.hypot(x,y),next=Math.hypot(u,v)
  if(length<5||next<5)return
  const turn=Math.atan2(x*v-y*u,x*u+y*v)
  const {w,h,angle,zoom,pitch,framing}=view
  const unit=framing.unit*zoom
  const horizontal=(a.x+b.x-w)/2/unit+view.panX
  const depth=((a.y+b.y-h)/2/unit+view.panY)/Math.sin(pitch)
  view.angle=clamp(angle+turn,framing.angle-.6,framing.angle+.6)
  view.zoom=clamp(zoom*next/length,.82,3.1)
  const theta=view.angle-angle,cos=Math.cos(theta),sin=Math.sin(theta)
  const scale=framing.unit*view.zoom
  view.panX=horizontal*cos-depth*sin-(c.x+d.x-w)/2/scale
  view.panY=(horizontal*sin+depth*cos)*Math.sin(pitch)-(c.y+d.y-h)/2/scale
}

// Safari may update the visual viewport, layout viewport and cutout insets in
// separate steps. Read them together at the next paint, also on PWA resume.
export function watchViewport(view,resize){
  let pending=false
  const update=()=>{
    if(pending)return
    pending=true
    requestAnimationFrame(()=>{
      pending=false
      const vv=window.visualViewport
      const visible=vv&&Math.abs(vv.scale-1)<.01?Math.min(innerHeight,Math.round(vv.height)):innerHeight
      if(visible<=0||document.hidden)return
      // The software keyboard can pan the visible part of a save dialog.
      const top=clamp(Math.round(vv?.offsetTop||0),0,innerHeight-visible)
      const style=document.documentElement.style
      const values={'--visible-h':visible,'--visible-y':top,'--covered-bottom':innerHeight-visible-top}
      for(const [name,n] of Object.entries(values)){
        if(style.getPropertyValue(name)!==n+'px')style.setProperty(name,n+'px')
      }
      const safe=safeArea()
      if(view.el.clientWidth===view.w&&view.el.clientHeight===view.h&&
         Object.keys(safe).every(k=>safe[k]===view.safe?.[k]))return
      resize()
    })
  }
  addEventListener('resize',update)
  addEventListener('pageshow',update)
  document.addEventListener('visibilitychange',update)
  document.addEventListener('fullscreenchange',update)
  window.visualViewport?.addEventListener('resize',update)
  window.visualViewport?.addEventListener('scroll',update)
  window.screen.orientation?.addEventListener('change',update)
  if(window.ResizeObserver)new ResizeObserver(update).observe(view.el)
  update()
}
