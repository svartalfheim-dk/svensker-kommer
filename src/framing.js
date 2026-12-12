// Orthographic camera axes in map units. Screen y grows down the screen.
// Bound the curved road, its verges and the buildable roofs, including units
// above them. Camera framing must not change when placing or selling a tower.
function bounds(game,angle,pitch){
  const c=Math.cos(angle),s=Math.sin(angle),up=Math.cos(pitch),depth=Math.sin(pitch)
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
  function include(x,z,y,rise){
    const u=x*c-z*s,v=(x*s+z*c)*depth-y*up
    left=Math.min(left,u);right=Math.max(right,u)
    top=Math.min(top,v-rise*up)
    bottom=Math.max(bottom,v)
  }
  for(const [x,z] of game.route.line)include(x,z,0,2.4)
  for(const [x,z,y=0] of game.map.pads)include(x,z,y,3)
  return {left:left-1.7,right:right+1.7,top:top-1.45,bottom:bottom+1.45}
}

// Keep each distinctive skyline in the shot when possible. This is a soft
// constraint. On a narrow display the path and the roof positions come first.
const landmarks={
  0:[0,14.7,-7.76],3:[1.2,13.56,-7.2],4:[-9.52,10.43,-8.8],
  5:[-8.75,11,-6],6:[0,10,-8],7:[0,13.4,-6.72],8:[0,4,-10],
  9:[0,5,-9],13:[-5.1,13,-4.42],14:[-3.42,11,-4.3],16:[-2.67,6,-5.7]
}

// Clear the permanent HUD. Short phones have a single row of controls along
// each edge, tall phones put zoom controls and skills on their own rows.
export function gameWindow(w,h,practice=false,safe={}){
  const phone=w<=565&&h>=w,small=w<=740||h<=520
  const gap=small?10:w<=1030||h<=700?14:Math.min(32,Math.max(14,.017*w))
  const bar=phone?45:h<=520?43:w<=1030||h<=540?48:w<=1260||h<=700?54:64
  const header=phone?110:small?39:w<=1030||h<=700?56:70
  const coach=practice?(phone?109:small?58:90):0
  const top=gap+header+9+coach+(safe.top||0)
  const bottom=h-gap-bar-12-(w<=790&&h>w?54:0)-(safe.bottom||0)
  return {left:4+(safe.left||0),right:w-(phone?4:gap+(small?37:49))-(safe.right||0),top,bottom}
}

export function framing(game,w,h,safe={}){
  const {left,right,top,bottom}=gameWindow(w,h,game.practice,safe)
  const width=Math.max(1,right-left),height=Math.max(1,bottom-top)
  const aspect=width/height
  const turn=Math.min(1,Math.max(0,(2.25-aspect)/1.62))
  const pitch=Math.max(game.map.pitch,Math.min(1.071,1.44-.22*aspect))
  // Look past Rundetårn from its eastern side to expose the rooftop.
  const side=game.index===14?1:Math.sign(game.map.angle||-1)
  const along=[0,4,9,11,13].includes(game.index)?1.21:1.045
  const angle=side*(.1+.54*Math.abs(game.map.angle)+along*turn**1.45)
  const a=bounds(game,angle,pitch)
  const roadUnit=Math.min(width/(a.right-a.left),height/(a.bottom-a.top))
  const [x,y,z]=landmarks[game.index]||[0,0,0]
  const u=x*Math.cos(angle)-z*Math.sin(angle)
  const v=(x*Math.sin(angle)+z*Math.cos(angle))*Math.sin(pitch)-y*Math.cos(pitch)
  const extraLeft=Math.max(0,a.left-u+2.5),extraRight=Math.max(0,u+2.5-a.right)
  const widthFit=width/(a.right-a.left+extraLeft+extraRight)
  const skyline=h*.04+(safe.top||0)
  const topFit=(bottom-skyline)/(a.bottom-v)
  const unit=Math.max(roadUnit*.9,Math.min(roadUnit,widthFit,topFit))
  const freeX=width/unit-(a.right-a.left),freeY=height/unit-(a.bottom-a.top)
  const shift=Math.max(-freeX/2,Math.min(freeX/2,(extraRight-extraLeft)/2))
  const sky=Math.min(freeY,Math.max(freeY*.84,(skyline-top)/unit+a.top-v))
  return {angle,pitch,unit,panX:(a.left+a.right)/2+shift+(w-left-right)/(2*unit),
    panY:a.top-sky+(h/2-top)/unit}
}
