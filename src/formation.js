// Kun tegnepositionen ændres. Rækkevidde og bevægelse regnes fra rutens midte.
export function marchPosition(e){
  if(e.id==null||e.rot==null)return e
  const side=e.id%2===0 ? .46 : -.46
  return {x:e.x+side*Math.cos(e.rot),z:e.z-side*Math.sin(e.rot)}
}
