// Helten står først, derefter følger de tolv forsvar i byggepanelets rækkefølge.
const radii=[1.18,1.18,1.38,1.28,1.2,1.32,1.4,1.32,1.18,1.42,1.21,1.32,1.28]
export const footprint=type=>Number.isInteger(type)?radii[type+1]:undefined
const snap=v=>Math.round(v*2)/2||0
const edge=32
export const inBounds=(x,z,r)=>Math.max(Math.abs(x),Math.abs(z))+r<=edge

// Uden scenens terrænkort har vi stadig den samme vej som simulationen.
function road(line,x,z,r){
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[u,v]=line[i],dx=u-a,dz=v-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    if((x-a-t*dx)**2+(z-b-t*dz)**2<(1.25+r)**2)return 'Hold vejen fri til svenskerne.'
  }
  return ''
}

export function crowding(pads,x,z,type,moving=false){
  const r=footprint(type)
  for(const p of pads){
    if(!p.hero&&!p.tower)continue
    if(p.hero&&moving){
      if(p.x===x&&p.z===z&&p.y===0)return 'Helten står her allerede.'
      continue
    }
    const min=r+footprint(p.hero?-1:p.tower.type)
    if((x-p.x)**2+(z-p.z)**2<min*min)return p.hero?'For tæt på helten.':'For tæt på et andet forsvar.'
  }
  return ''
}

export function groundSite(g,x,z,type){
  const r=footprint(type)
  if(!r||!Number.isFinite(x)||!Number.isFinite(z)){
    return {x:0,z:0,y:0,i:-1,ok:false,reason:'Vælg en plads på banen.'}
  }
  x=snap(x);z=snap(z)
  const i=g.pads.findIndex(p=>p.y===0&&p.x===x&&p.z===z)
  let reason=''
  if(!inBounds(x,z,r))reason='Vælg en plads inde på banen.'
  else if(g.practice)reason='Følg markeringen på øvebanen.'
  else reason=g.terrain?g.terrain(x,z,r):road(g.route.line,x,z,r)
  reason=reason||crowding(g.pads,x,z,type,type===-1)
  return {x,z,y:0,i,ok:!reason,reason}
}

// Et klik reserverer kun et indeks. Først selve købet eller flytningen ændrer
// listen over pladser. Genbrug tomme pladser uden at flytte andre indeks.
function indexFor(g,site){
  if(site.i!==-1)return site.i
  const i=g.pads.findIndex(p=>p.free&&!p.tower&&!p.hero)
  return i===-1?g.pads.length:i
}
export function locateGround(g,site,type){
  g.pendingSite=null
  if(!site||site.ok===false||site.y!==0||g.done||!footprint(type))return -1
  if(type===-1){
    if(g.state!=='ready')return -1
  }else{
    const {reason,missing}=g.quote(type)
    if(reason||missing)return -1
  }
  const fresh=groundSite(g,site.x,site.z,type)
  if(!fresh.ok)return -1
  const i=indexFor(g,fresh)
  g.pendingSite={x:fresh.x,z:fresh.z,i,type}
  return i
}

export function freePad(i,x,z){
  return {i,x,z,y:0,hero:false,tower:null,free:true}
}
function occupy(g,i,x,z){
  if(i===g.pads.length)g.pads.push(freePad(i,x,z))
  const p=g.pads[i]
  if(p.hero||p.tower)return null
  p.x=x;p.z=z
  return p
}

export function claimPad(g,i,type){
  const draft=g.pendingSite
  g.pendingSite=null
  if(!Number.isInteger(i)||i<0)return null
  if(draft?.i===i){
    if(draft.type!==type||!groundSite(g,draft.x,draft.z,type).ok)return null
    return occupy(g,i,draft.x,draft.z)
  }
  // Tagpladser og de oprindelige øvepladser beholder deres præcise mål.
  const p=g.pads[i]
  if(!p||p.hero||p.tower||crowding(g.pads,p.x,p.z,type,type===-1))return null
  if(p.free&&!groundSite(g,p.x,p.z,type).ok)return null
  return p
}

export function copyPad(g,front,type){
  // Faste tests og simuleringer uden scenen bruger de oprindelige pladser.
  if(!g.terrain){
    const dist=p=>Math.hypot(p.x-front.x,p.z-front.z)
    return g.pads.filter(p=>!p.hero&&!p.tower&&!crowding(g.pads,p.x,p.z,type))
      .sort((a,b)=>dist(a)-dist(b))[0]
  }
  // Udvid søgningen en halv enhed ad gangen. Når selv den nærmeste kant
  // i næste ring er længere væk end kandidaten, er den bedste plads fundet.
  const x=snap(front.x),z=snap(front.z)
  let best=null,nearest=Infinity
  function visit(a,b){
    const d=Math.hypot(a-front.x,b-front.z)
    if(d>=nearest)return
    const site=groundSite(g,a,b,type)
    if(site.ok){best=site;nearest=d}
  }
  visit(x,z)
  for(let r=.5;r<=edge*2&&r-.25<nearest;r+=.5){
    for(let offset=-r;offset<=r;offset+=.5){
      visit(x+offset,z-r);visit(x+offset,z+r)
      if(Math.abs(offset)<r){visit(x-r,z+offset);visit(x+r,z+offset)}
    }
  }
  return best&&occupy(g,indexFor(g,best),best.x,best.z)
}
