export const towers = [
  {name:'Garder',cost:75,range:5.7,hit:12,delay:.54,color:'#f44840',desc:'Ram én svensker ad gangen med hurtige skud.',max:'Dobbeltvagt giver ekstra fart.'},
  {name:'Kanon',cost:125,range:6.5,hit:43,delay:1.69,color:'#ff9934',desc:'Ram en hel gruppe med én eksplosion.',max:'Større eksplosioner rammer flere.'},
  {name:'Frosttårn',cost:100,range:5.2,hit:5,delay:1.23,color:'#61deff',desc:'Sænk farten på alle i nærheden med 40 %.',max:'Iskulde sænker farten med 60 %.'},
  {name:'Lynspir',cost:175,range:6.0,hit:34,delay:1.02,color:'#c184ff',desc:'Send lyn gennem op til tre fjender i træk.',max:'Lynet springer til fem fjender.'}
]
export const troops = {
  s:{name:'Blåfrakke',hp:50,speed:2.08,bounty:4,cost:1,quip:'Vi tog bron!'},
  r:{name:'Fikaløber',hp:47,speed:4.15,bounty:4,cost:1,quip:'Fika om fem minuter!'},
  h:{name:'Dalahest',hp:140,speed:2.9,bounty:7,cost:2,quip:'Full fart, lilla hästen!'},
  v:{name:'Skjoldbærer',hp:244,speed:1.65,bounty:9,cost:2,quip:'Var är min kanelbulle?'},
  b:{name:'Kong Kanel',hp:1020,speed:1.64,bounty:24,cost:8,quip:'Det heter Köpenhamn!'}
}
const waves = [
  'ssssssssss','ssrrssrrrssrss','ssvssssvssrrrsss','rrhhhrrrssssvhhrrr',
  'vsrssvsvrssssbvsss','rrrhhrhhsrrhhvhhhrrrhrrr','svvssvhrrssvvhrrrvhhvhrr',
  'hrhhsvvvshhrssvhhhrrvvhhrr','vhhsvvrrhhhvsvvrrhhvbhhvvhrr','vvhhhrrvvvhhhrrrvvbhhhrvvvbhhhrrrr'
]
export const maps = [
  {name:'Christiansborg', subtitle:'Forsvar porten på Slotsholmen.',angle:-.27,pitch:.72,view:34.79, width:48,
    route:[[-22.28,4.7],[-11.3,4.7],[-9.8,.1],[-5,.1],[-4.3,9.3],[10.9,9.3],[13,7.2],[13,-.7],[0,-.7],[0,-4.1]],
    pads:[[-13.3,1.35],[-8,7.35],[-7.45,3.22],[-1.3,6.6],[6.8,6.4],[9.8,2.1],[16,5.1],[8.45,-3.808,5.12],[-8.45,-3.808,5.12]],
    statue:[1.03,4.05], factor:.949, terrain:'slot'},
  {name:'Amalienborg',subtitle:'Hold den kongelige plads i Frederiksstaden.',angle:-.04,pitch:.858,view:39.6,width:47,
    route:[[-22,0],[-10,0],[-7.9,6.7],[-3.4,9.4],[4.7,9.4],[9.3,5.2],[9.3,-4.1],[4.8,-8.6],[-4.3,-8.6],[-8.3,-4.8],[-4,-2.3],[3.3,-2.3],[3.3,3.2],[0,3.2],[0,.85]],
    pads:[[-13.44,-4.42,3.564],[-6,2.6],[-2,6.18],[6.35,1.7],[13.44,4.42,3.564],[3.6,-5.5],[-3.7,-5.6],[-.7,-11.55],[12.22,-7.874,4.53]],
    statue:[0,0],factor:1.255,terrain:'plads'},
  {name:'Kastellet',subtitle:'Beskyt kommandantgården bag voldene.',angle:-.13,pitch:.90,view:39.5,width:55,
    route:[[-24.5,.4],[-12.1,.4],[-8.9,8.4],[-1,11.1],[7.6,8.4],[11.4,1.5],[10.7,-6.8],[5.3,-9.6],[-5.7,-9.6],[-8.9,-5.9],[-8.9,-1.7],[0,-1.7],[0,-4.8]],
    pads:[[-13.65,4.0,1.03],[-6.65,4.56,2.443],[-3,7.42],[4.25,7.08],[12.46,8.23],[7.78,-2.68],[2.126,-5.7,3.95],[-6.2,-4.38],[-3.78,1.58,2.443],[-12.73,-5.73]],
    factor:1.20,terrain:'vold'}
]
export const total=waves.length
export function pathFor(map){
  const pts=map.route, line=[]
  function move(a,b,r){const t=Math.min(.46,r/Math.hypot(a[0]-b[0],a[1]-b[1]));return a.map((v,i)=>v+(b[i]-v)*t)}
  line.push(pts[0])
  for(let i=1;i<pts.length-1;i++){
    const c=pts[i], a=move(c,pts[i-1],2.65),b=move(c,pts[i+1],2.65)
    for(let n=0;n<=20;n++){
      const t=n/20
      line.push(c.map((v,j)=>a[j]*(1-t)**2+v*2*t*(1-t)+b[j]*t*t))
    }
  }
  line.push(pts.at(-1))
  let length=0
  let segments=line.slice(1).map(([x,z],i)=>{
    const [sx,sz]=line[i], l=Math.hypot(x-sx,z-sz);length+=l
    return {x,z,end:length,dx:(x-sx)/l,dz:(z-sz)/l,rot:Math.atan2(x-sx,z-sz)}
  })
  function at(d){
    let lo=0,hi=segments.length-1
    while(lo<hi){const mid=(lo+hi)>>1;if(segments[mid].end<d)lo=mid+1;else hi=mid}
    const s=segments[lo],t=d-s.end
    return {x:s.x+t*s.dx,z:s.z+t*s.dz,rot:s.rot}
  }
  return {at,length,line}
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function specs(type,rank=1,roof=false){
  const t=towers[type], last=rank===3
  return {...t,range:(t.range+.52*(rank-1))*(roof?1.25:1),hit:Math.round(t.hit*[1,1.86,3.06][rank-1]),
    upgrade:Math.round(t.cost*(rank===1?1.2:1.8)),delay:t.delay*(last&&type===0?.67:1),slow:last?.40:.60,
    radius:last?2.45:1.7, jumps:last?5:3}
}
export class Game {
  constructor(index=0,onEvent=()=>{}){
    this.index=index;this.map=maps[index];this.route=pathFor(this.map)
    this.event=onEvent;this.wave=1;this.coins=350;this.lives=20
    this.state='ready';this.time=0;this.nextId=0;this.enemies=[];this.kills=0
    this.pads=this.map.pads.map(([x,z,y=0],i)=>({x,z,y,i,tower:null}))
    this.queue=[]
  }
  get preview(){return waves[this.wave-1]}
  get remaining(){return this.queue.length+this.enemies.length}
  get done(){return this.state==='won'||this.state==='lost'}
  build(i,type){
    const p=this.pads[i],t=towers[type]
    if(this.done||!p||p.tower||!t||this.coins<t.cost)return false
    this.coins-=t.cost
    p.tower={type,rank:1,invested:t.cost,cd:0,stats:specs(type,1,p.y>0),angle:0}
    this.event('build',p)
    return true
  }
  upgrade(i){
    const p=this.pads[i],a=p?.tower
    if(this.done||!a||a.rank>=3||a.stats.upgrade>this.coins)return false
    a.invested+=a.stats.upgrade
    this.coins-=a.stats.upgrade
    a.stats=specs(a.type,++a.rank,p.y>0)
    this.event('build',p)
    return true
  }
  refund(i){return Math.floor(this.pads[i].tower.invested*.75)}
  sell(i){
    const p=this.pads[i]
    if(this.done||!p?.tower)return false
    this.coins+=this.refund(i)
    p.tower=null
    this.event('sell',p)
    return true
  }
  start(){
    if(this.state!=='ready')return
    this.state='running'
    this.queue=[...this.preview]
    this.speaker=['b','h','v','r','s'].find(t=>this.preview.includes(t))
    this.spent=0;this.buff=0;this.used=false
    this.event('start')
    for(let i=4;i>=0;i--) this.spawn(i*1.4)
    this.wait=.55
  }
  rally(){
    if(this.state!=='running'||this.used)return false
    this.buff=6;this.used=true;this.event('buff');return true
  }
  spawn(d=0){
    const type=this.queue.shift(), stats=troops[type]
    const hp=Math.round(stats.hp*this.map.factor*(1+.102*(this.wave-1)+.0065*(this.wave-1)**2)*(type==='b'&&this.wave===5?.55:1))
    const e={id:this.nextId++,type,stats,hp,max:hp,d,slow:0,flash:0,...this.route.at(d)}
    this.enemies.push(e)
    if(this.speaker===type){this.speaker=null;this.event('quip',e)}
  }
  strike(p){
    const a=p.tower,t=a.stats
    let list=this.enemies.filter(e=>e.hp>0&&distance(e,p)<t.range)
    if(!list.length)return
    list.sort((a,b)=>b.d-a.d)
    const first=list[0]
    a.angle=Math.atan2(first.x-p.x,first.z-p.z)
    let hit=[first]
    if(a.type===1)hit=this.enemies.filter(e=>e.hp>0&&distance(first,e)<t.radius)
    if(a.type===2)hit=list
    if(a.type===3)while(hit.length<t.jumps){
      const last=hit.at(-1)
      const next=this.enemies.filter(e=>e.hp>0&&!hit.includes(e)&&distance(e,last)<3.35)
        .sort((a,b)=>distance(a,last)-distance(b,last))[0]
      if(!next)break
      hit.push(next)
    }
    for(const [j,e] of hit.entries()){
      e.hp-=a.type===3?t.hit*Math.pow(.84,j):t.hit
      e.flash=.095
      if(a.type===2){e.slow=1.48;e.mult=Math.min(e.mult||1,t.slow)}
    }
    a.cd=t.delay
    this.event('shot',{p,first,hit})
  }
  tick(dt){
    if(this.state!=='running')return
    this.buff=Math.max(0,this.buff-dt);this.time+=dt;this.spent+=dt
    this.wait-=dt
    if(this.queue.length&&this.wait<=0){this.spawn();this.wait=.76-this.wave*.026}
    for(const e of this.enemies){
      e.flash-=dt;e.slow-=dt
      if(e.slow<=0)e.mult=1
      e.d+=dt*e.stats.speed*e.mult
      Object.assign(e,this.route.at(e.d))
    }
    for(const p of this.pads)if(p.tower&&(p.tower.cd-=dt*(this.buff>0?2:1))<=0)this.strike(p)
    this.enemies=this.enemies.filter(e=>{
      if(e.hp<=0){this.coins+=e.stats.bounty;this.kills++;this.event('coin',e);return false}
      if(e.d>=this.route.length){this.lives=Math.max(0,this.lives-e.stats.cost);this.event('leak',e);return false}
      return true
    })
    if(!this.lives){this.state='lost';this.event('end');return}
    if(this.remaining)return
    if(this.wave===total){this.state='won';this.event('end');return}
    this.state='ready';this.buff=0
    this.wave++
    const bonus=55+this.wave*8
    this.coins+=bonus
    this.event('clear',bonus)
  }
}
