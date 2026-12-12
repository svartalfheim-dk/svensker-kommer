import * as T from 'three'
import {paintedModel} from './kit.js'

import {PI,TAU,sin,cos,stone,gold,teal,ink,milk,red,canvas,texture} from './kit.js'
import {tree,hedge,flowers,boat,lamp,town} from './city.js'
import {flag,wing} from './buildings.js'
import {shadow} from './ground.js'
import {vestData} from './vest-data.js'
import aarhus from '../assets/vest3.glb'
import ribe from '../assets/vest4.glb'
import kronborg from '../assets/vest5.glb'
import egeskov from '../assets/vest6.glb'
import rubjerg from '../assets/vest7.glb'
import utzon from '../assets/vest8.glb'
import jelling from '../assets/vest9.glb'

const mainBuildings=[]
const verdigris='#5a9283',lead='#4c6066',cream='#ecdfc5',roofRed='#a54124',brick='#ad603e'
export async function loadVest(){
  const shapes=await Promise.all([aarhus,ribe,kronborg,egeskov,rubjerg,utzon,jelling].map(paintedModel))
  shapes.forEach((model,id)=>{mainBuildings[id]=model})
}
export function drawVest(k,id){
  const n=id-3
  const mesh=new T.Mesh(mainBuildings[n],new T.MeshLambertMaterial({vertexColors:true}))
  mesh.castShadow=mesh.receiveShadow=true;k.add(mesh)
  const details=[townHall,cathedral,royalCastle,waterCastle,lighthouse,waterfront,monuments]
  details[n](k)
  for(const [x,z,height] of vestData[n].pads){
    if(height){
      const base=k.base
      const hue=['#afb8ad','#ae6448','#bba58b','#ab5a3b','#b89c6e','#989d97','#947a61'][n]
      if(n===4||n===6){
        base.tube(hue,x,height*.467,z,1.58,height*.934,1.312,14)
      }else{
        base.tube(hue,x,height-(n===2?.778:.49),z,1.32,n===2?1.39:.81,1.265,16)
      }
      base.tube('#62564a',x,height-.166,z,1.28,.136,1.28,18)
      base.tube(cream,x,height-.067,z,1.33,.127,1.33,18)
    }else shadow(k,x,z,1.46,1.46,.24)
  }
}
// Shared scene details are instanced by kit, and scaled to suit each landmark.
function walks(k,points){
  for(const [x,z,h] of points)lamp(k,x,z,h)
}
function avenue(k,x,z,dx,dz,count,scale=.84){
  for(let i=0;i<count;i++)tree(k,x+i*dx,z+i*dz,scale*(.86+k.rand()*.29))
}
function pondBoat(k,x,z,a,colour,scale=1){
  k.place(0,.84*scale,0,0,()=>boat(k,x,z,a,colour,scale))
}
function planters(k,rows){
  for(const [x,z,w,d] of rows){
    if(!d)hedge(k,x,z,w,.57,.45)
    else flowers(k,x,z,w,d,Math.round((w+d)*6))
  }
}
function facades(k,x,z,w,d,each){
  for(let i=0;i<4;i++)k.place(x,0,z,i*PI/2,()=>each(i%2?d:w,(i%2?w:d)*.5,i))
}
function pane(k,x,y,z,w,h,style=0,c=cream){
  const {box,tube}=k
  box(c,x,y,z+.033,w+.114,h+.12,.104)
  box('#283844',x,y,z+.092,w,h,.031)
  if(style===1||style===2){
    tube(c,x,y+h*.5,z+.036,w*.5+.056,.11,w*.5+.056,12,0,PI/2)
    tube('#23323a',x,y+h*.5,z+.094,w*.5,.034,w*.5,12,0,PI/2)
  }
  if(style===2)return
  box(k.pick(['#405875','#4b6071','#4a6674','#648390','#355370']),x,y+h*.214,z+.114,w*.936,h*.386,.012)
  box(c,x,y,z+.132,.031,h,.041)
  box(c,x,y-h*.017,z+.132,w,.039,.037)
  if(style===3)return
  box(c,x,y-h*.5-.056,z+.077,w+.19,.064,.186)
  if(style===1)box(c,x,y+h*.479,z+.131,w,.031,.021)
}
function door(k,x,z,h=1.79,w=1.23,c=cream){
  const {box,tube}=k
  const u=h-w*.5
  for(let [r,offset,col] of [[w*.5+.21,.13,c],[w*.5,.217,'#392328']]){
    box(col,x,u*.5,z+offset,2*r,u,.214)
    tube(col,x,u,z+offset,r,.219,r,16,0,PI/2)
  }
  for(let a of [-1,1]){
    box(c,x+a*(w*.5+.117),u-.16,z+.135,.31,.16,.44)
    box('#6e4733',x+a*w*.244,u*.49,z+.337,w*.452,u*.96,.037)
    for(let i=0;i<3;i++)box('#4b2c25',x+a*w*(.11+i*.116),u*.48,z+.36,.014,u*.91,.014)
    k.oval(gold,x+a*.104,u*.45,z+.396,.049)
  }
  box(c,x,h+.13,z+.175,.217,.322,.31)
}
// Pale joints pick out individual blocks without hundreds of tiny brick meshes.
function masonry(k,x,z,w,d,h,colour,bh=.183,bw=.376){
  const ctx=canvas(768,384)
  const rows=Math.max(2,Math.round(h/bh)),cols=Math.max(3,Math.round(w/bw))
  const sx=768/cols,sy=384/rows
  ctx.fillStyle=colour;ctx.fillRect(0,0,768,384)
  for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
    ctx.fillStyle=k.pick(['#fff9e50c','#ffffff1a','#46160917','#460c0a08','#efba8b18'])
    ctx.fillRect((i+j%2*.5)*sx,j*sy,sx,sy)
    ctx.fillStyle='#ffefd245'
    ctx.fillRect((i+j%2*.5)*sx,j*sy,sx,sy*.067)
    ctx.fillRect((i+j%2*.5)*sx,j*sy,sx*.04,sy)
  }
  const mat=new T.MeshLambertMaterial({map:texture(ctx)})
  facades(k,x,z,w,d,(size,D,i)=>{
    if(i%2&&d/w<.57)return
    k.panel(mat,0,h*.5,D+.009,size,h)
  })
}
function crest(k,x,h,z,s=1){
  k.tube(gold,x,h+.36*s,z,.029*s,1.09*s,.024*s,7)
  k.oval(gold,x,h+.089*s,z,.135*s)
  k.box(gold,x,h+.54*s,z,.57*s,.066*s,.066*s)
}
function tiles(k,x,z,w,d,y,h,c,cut=.988){
  k.roof(c,x,y+h*.5,z,w,h,d,cut,.016)
  k.box(c,x,y+h,z,w*cut+.103,.096,.178)
  for(let s of [-1,1]){
    k.box('#55433c',x,y,z+s*d*.48,w,.095,.135)
    const n=Math.ceil(w/.446)
    for(let i=1;i<n;i++){
      const a=i/n-.5
      k.beam(c==='#a54124'?'#873a25':'#30545b',[x+a*w,y+.015,z+s*d*.5],[x+a*w*cut,y+h+.031,z],.017,4)
    }
  }
}
function topiary(k,x,z,s=1){
  shadow(k,x,z,s*1.26,s*1.26,.59)
  k.tube('#654429',x,.93*s,z,.129*s,1.93*s,.105*s,9)
  for(let i=0;i<14;i++){
    const a=TAU*.382*i
    k.leaf(k.pick(['#39702d','#678d26','#5d8526','#87a236']),x+.303*s*cos(a),s*(1.585+i*.215),z+.354*s*sin(a),.633*s,.99*s,.653*s,a)
  }
}
function townHall(k){
  const {box,tube,place,beam}=k
  const grey='#dedcd1',wind='#365971'
  for(const [x,z,w,d,h,rows] of [[-5.3,-11.33,4.38,6.96,4.88,5],[-4.9,-6.27,16.5,4.52,4.13,4],[8.86,-6.02,11.02,4.86,2.8,2]]){
    shadow(k,x,z,w*.67,d*.81)
    masonry(k,x,z,w,d,h,'#c9c7bc',.42,.79)
    box('#637b78',x,h+.047,z,w+.148,.118,d+.148)
    box('#728682',x,h+.122,z,w-.157,.061,d-.157)
    for(let i=1;i<w/.35;i++)box('#526b68',x+i*.35-w*.5,h+.159,z,.016,.029,d)
    facades(k,x,z,w,d,(W,D,i)=>{
      box('#8b8272',0,.169,D,W+.018,.334,.148)
      box(milk,0,h-.049,D,W+.124,.104,.158)
      const count=Math.floor(W/.867)
      for(let j=0;j<count;j++){
        const a=((j+.5)/count-.5)*(W-.485)
        if(x<0&&rows===4&&!i&&a>4.22){
          box(wind,a,2.103,D+.02,.842,3.98,.094)
          box(grey,a-.43,2.103,D+.11,.084,4.06,.08)
          for(let t=0;t<6;t++)box(grey,a,.674*t+.459,D+.087,.86,.036,.041)
        }else for(let t=0;t<rows;t++)pane(k,a,.269+(h-.246)*(t+.48)/rows,D,.583,(h-.396)/rows*.58,3,'#f1e8d5')
      }
    })
  }
  for(let i=0;i<4;i++)box('#c5bdae',1.64,.046+.086*i,-3.39-.2*i,4.56-i*.216,.089,1.26-.13*i)
  box('#617875',1.71,1.784,-3.31,4.83,.148,1.782)
  box('#2c4553',1.7,.929,-3.895,2.73,1.72,.361)
  for(let i=0;i<5;i++)box('#bba271',.36+.67*i,.962,-3.702,.065,1.68,.083)
  for(let s of [-1,1])tube('#adaca4',1.71+2.01*s,.87,-2.61,.086,1.74)
  // The concrete frame encloses the core. The clock stands proud of its uprights.
  for(let i=0;i<4;i++)place(1.2,0,-5.7,i*PI/2,()=>{
    box(grey,0,13.512,1.696,3.55,.14,.144)
    for(let x of [-.769,.769])box('#797774',x,8.29,1.188,.073,8.115,.033)
    for(let h of [6.91,9.87,12.58]){
      for(let j=0;j<=12;j++)box('#646664',j*.274-1.644,h+.222,1.558,.024,.422,.024)
      box('#737971',0,h+.441,1.55,3.19,.027,.039)
    }
    const y=7.433
    tube('#65706a',0,y,1.86,1.333,.245,1.333,48,0,PI/2)
    tube('#ede9d1',0,y,2.008,1.276,.065,1.276,48,0,PI/2)
    for(let j=0;j<60;j++){
      const a=TAU*j/60,large=j%5===0,r=large?1.06:1.168
      box('#313b39',sin(a)*r,y+cos(a)*r,2.059,large?.065:.021,large?.269:.065,.038,0,0,-a)
    }
    beam(ink,[0,y,2.11],[-.595,y+.331,2.11],.063)
    beam(ink,[0,y,2.107],[.784,y+.56,2.107],.046)
    tube('#2c3435',0,y,2.159,.088,.071,.088,12,0,PI/2)
  })
  box('#606461',1.2,12.856,-5.7,2.238,.484,2.238)
  for(let i=0;i<6;i++)topiary(k,-15.08+i*2.39,-1.47,.81+k.rand()*.154)
  for(let s of [-1,1]){
    avenue(k,18*s,-14,.45*s,2.2,6)
    avenue(k,s*5.56,15.8,s*2.38,.05,8,.886)
  }
  avenue(k,-15,-15.82,2.64,.01,13,1.09)
  avenue(k,-22,6.44,1,1.42,5,1.02)
  planters(k,[[-7.5,-.35,12.88],[-6.74,2.1,3.3,.73],[-5.65,8.31,3.6,.64],[2.5,10.75,4.1],[9.69,11.95,6.7],[18.54,8.19,3.31,.86],[-13.44,11.2,3.8,.66]])
  walks(k,[[-14.64,-.925],[-7.13,8.04],[3.32,1.85],[12.97,-2.35],[17.71,8.88]])
  flag(k,4.89,0,-2.42,4.8,2.1)
  flag(k,-.76,0,-2.441,4.8,2.1)
}
function cathedral(k){
  const {box,roof,tube,place,beam}=k
  const tuff='#bea687',verd='#79a893'
  shadow(k,-1.7,-6.83,13.8,6.52)
  masonry(k,-9.52,-8.8,3.1,3.07,10.43,'#a55b3d')
  masonry(k,-9.54,-4.58,2.57,2.62,6.83,'#b9a082',.235,.47)
  masonry(k,-.78,-7.12,16.35,4.5,5.08,tuff,.274,.54)
  tiles(k,-.78,-7.12,16.49,4.709,5.081,2.387,lead)
  place(5.38,0,-7.12,PI/2,()=>tiles(k,0,0,8.52,3.35,5.11,2.389,verd))
  for(let s of [-1,1]){
    place(5.38,0,-7.12+s*4.08,s===1?0:PI,()=>{
      roof(tuff,0,6.272,0,3.14,2.358,.18,.01,.999)
      for(let j=-4;j<=4;j++){
        const h=1.859-Math.abs(j)*.406
        box('#927561',.316*j,5.319+h*.5,.13,.106,h,.14)
      }
      for(let x of [-1.36,1.36])box('#a78666',x,2.56,.075,.22,5.13,.263)
      for(let x of [-.69,0,.69])pane(k,x,3.131,.064,.378,1.94,1)
      door(k,0,.099,1.966,1.104)
    })
    for(let i=0;i<5;i++){
      const x=-6.325+i*2.243
      place(x,0,-7.12+s*3.554,s===1?0:PI,()=>{
        roof(brick,0,2.969,0,2.217,1.233,.148,.01,.97)
        roof(verd,0,2.967,-.762,2.315,1.303,1.77,.013,.999)
        box('#754d38',0,.19,.021,2.31,.327,.15)
        for(let side of [-1,1]){
          box('#9c533e',side*1.024,1.29,.047,.262,2.61,.326)
          box(tuff,side*1.02,2.56,.048,.332,.14,.338)
        }
        pane(k,0,1.445,.061,.738,1.402,1,'#c89471')
        pane(k,0,4.231,-1.245,.639,.73,1,'#edd3a9')
        box(tuff,0,4.975,-1.28,2.34,.192,.288)
      })
    }
  }
  door(k,-5.06,-3.35,2.23,1.25)
  roof(verd,-5.06,2.461,-3.42,2.25,.676,.956,.012,.98)
  box(tuff,-5.06,2.13,-3.331,2.08,.16,.716)
  for(let j=0;j<7;j++)place(7.54,0,-7.12,j*PI/6,()=>{
    pane(k,0,2.433,2.018,.552,1.413,1,'#d7c09d')
    tube('#aa8e71',.508,2.014,1.96,.102,4.026)
  })
  // Terracotta Borgertårn with pale stringcourse, high belfry and flat lookout.
  facades(k,-9.52,-8.8,3.1,3.07,(w,d)=>{
    for(let y of [2.019,5.121,7.99,10.238])box(y===5.121?verd:'#8d4836',0,y,d,w+.135,.143,.199)
    for(let y of [3.359,6.329])for(let x of [-.701,.701]){
      pane(k,x,y,d,.483,1.618,2,'#b97b63')
      for(let j=0;j<9;j++)box('#563d37',x,y-.68+.171*j,d+.121,.495,.059,.084)
    }
    for(let j=-2;j<=2;j++)box('#c48058',j*.514,9.174,d,.122,2.083,.116)
    tube(cream,0,8.953,d+.07,.413,.18,.413,24,0,PI/2)
    tube(ink,0,8.953,d+.172,.313,.056,.313,24,0,PI/2)
    for(let j=0;j<12;j++)box(gold,.278*sin(j*PI/6),8.953+.278*cos(j*PI/6),d+.206,.024,.059,.031,0,0,-PI*j/6)
    box(milk,.051,9.059,d+.209,.036,.276,.047,0,0,-.453)
    box(milk,-.084,8.949,d+.219,.155,.037,.04)
    for(let j=0;j<12;j++)box(ink,j*w/12-w*.5,10.685,d,.041,.533,.041)
    box(ink,0,10.944,d,w+.065,.061,.058)
  })
  box(lead,-9.52,10.447,-8.8,3.151,.103,3.17)
  flag(k,-9.52,10.465,-8.8,2.373,1.527)
  // Narrow pointed Mariatårn and the little spire over the crossing.
  facades(k,-9.54,-4.58,2.57,2.62,(w,d)=>{
    for(let y of [.27,2.97,4.86,6.814])box('#89705d',0,y,d,w+.096,.102,.171)
    for(let x of [-1.122,1.122])box('#d0b596',x,3.363,d,.156,6.68,.176)
    for(let i of [-1,0,1])for(let y of [1.731,3.805,5.849])pane(k,i*.637,y,d,.298,1.086,2,'#d6b995')
    for(let j=-2;j<=2;j++)pane(k,j*.423,6.621,d,.177,.211,2,'#d9b795')
  })
  roof('#3c524f',-9.54,8.193,-4.58,2.84,2.786,2.84,.008,.008)
  crest(k,-9.54,9.626,-4.58)
  tube('#2c454b',5.38,7.514,-7.12,.552,1.312,.378,8)
  for(let j=0;j<8;j++){
    const a=PI*j/4
    beam(verd,[5.38+.538*cos(a),6.957,-7.12+.538*sin(a)],[5.38+.399*cos(a),8.205,-7.12+.399*sin(a)],.052)
  }
  tube(verd,5.38,9.41,-7.12,.615,2.604,.026,8)
  crest(k,5.38,10.737,-7.12,.691)
  // Rows of tiny merchants' houses and coloured awnings around Torvet.
  for(const [x,z] of [[-14,-4.3],[13.88,-2.61]]){
    wing(k,x,z,3.92,2.63,2.153,4,2,'#e1a239',roofRed,0,1,.843)
    door(k,x,z+1.336,1.29,.746)
  }
  for(const s of [-1,1]){
    town(k,s*19.817,-14.5,2,-PI/2)
    town(k,-23.5,s===1?19.54:-17.47,9)
    avenue(k,-21.6,10.22,2.146,1.03,4,.63)
  }
  avenue(k,15.28,10.7,1.81,-.542,6,.778)
  for(const [x,z,col] of [[-.31,12.58,'#cf3129'],[-3.48,12.884,'#f3a528'],[11.35,-4.685,'#167681']]){
    for(let s of [-1,1])for(let t of [-1,1])box('#694e31',x+s*1.103,.814,z+.557*t,.082,1.64,.082)
    box('#a5642e',x,.458,z,2.406,.835,1.384)
    for(let i=-4;i<=4;i++)roof(i%2?milk:col,x+i*.282,1.776,z,.29,.558,1.74,.989,.014)
  }
  walks(k,[[-12.02,-1.58],[1.108,-1.44],[8.49,-1.226],[-11.36,7.753],[19.444,4.764]])
  planters(k,[[-1.95,-2.662,2.619,.894],[8.318,-2.83,2.7,.818],[4.318,13.07,4.217,.61]])
}
// Copper domes, open lanterns and the little golden finials above the palace.
function lantern(k,x,z,b,size=1,cap=false){
  const {tube,oval}=k
  k.place(x,b,z,0,()=>{
    tube('#346958',0,.074,0,1.028,.168,1.032,12)
    oval(verdigris,0,.255,0,1.076,.65,1.076)
    tube('#356f62',0,.842,0,.649,.178,.617,12)
    if(!cap){
      tube('#1b353b',0,1.475,0,.459,1.156,.482,8)
      for(let j=0;j<8;j++)tube('#7db69d',.487*cos(j*PI/4),1.52,.487*sin(j*PI/4),.079,1.27,.063,8)
      tube('#327262',0,2.152,0,.646,.197,.704,12)
      oval('#55977f',0,2.377,0,.649,.581,.649)
      tube('#438574',0,3.404,0,.351,1.752,.027,10)
    }else tube('#388473',0,1.196,0,.377,.681,.038,12)
    const y=cap?1.64:4.29
    oval(gold,0,y,0,.125)
    tube(gold,0,y+.282,0,.028,.575)
    k.box(gold,.221,y+.427,0,.428,.178,.039,0,0,.136)
  },size)
}
function dutchGable(k,x,y,z,scale=1){
  const {box,oval}=k
  k.place(x,y,z,0,()=>{
    for(let [w,h,b] of [[1.82,.81,0],[1.549,.224,.81],[1.178,.599,1.034],[.856,.36,1.632],[.472,.225,1.992]]){
      box('#d7ba92',0,b+h*.5,0,w,h,.417)
      box(cream,0,b+h,.038,w+.14,.077,.486)
    }
    for(let s of [-1,1]){
      pane(k,s*.312,.422,.206,.321,.516,0)
      for(const [x,y] of [[.829,.986],[.53,1.743],[.302,2.201]])oval(cream,x*s,y,.03,.127)
    }
    pane(k,0,1.37,.209,.312,.31,1)
    oval('#e3d3b4',0,2.39,0,.11)
  },scale)
}
function royalCastle(k){
  const {box,place,tube,roof}=k
  shadow(k,0,-5.48,12.77,3.711)
  shadow(k,0,-11.06,13.76,5.12)
  for(let i=0;i<4;i++){
    const side=i%2,w=side?8.21:16.64,depth=2.98
    const x=[0,8.75,0,-8.75][i],z=[-5.76,-9.6,-13.86,-9.6][i]
    place(x,0,z,PI*i*.5,()=>{
      tiles(k,0,0,w,3.237,4.313,2.209,'#486366',.94)
      for(let s of [-1,1]){
        place(0,0,0,s===1?0:PI,()=>{
          for(let h of [.214,1.644,4.17,4.271])box(h<.5?'#846c56':cream,0,h,1.5,w-.32,.11,.214)
          const count=side?8:15
          for(let j=0;j<count;j++){
            let a=(j-(count-1)*.5)*.939
            for(let row=0;row<3;row++)if(row===2||i||s<0||Math.abs(a)>1.161)pane(k,a,.872+1.297*row,1.498,.435,.832,0)
            if(j%2===0)box('#486365',a,4.586,1.079,.407,.78,.681)
          }
          for(let j=-1;j<=1;j++)dutchGable(k,j*(side?2.45:5.683),4.268,1.405,side?.656:.903)
        })
      }
      for(let j of [-1,1]){
        const a=w*.22*j
        box('#b99c76',a,6.229,0,.473,1.46,.52)
        box(cream,a,6.962,0,.586,.17,.654)
      }
    })
  }
  for(let s of [-1,1])for(let z of [-5.78,-13.36]){
    const x=8.75*s,w=z===-5.78?3.12:3.2
    facades(k,x,z,3.08,w,(W,D,i)=>{
      if(s===1&&i===3||s===-1&&i===1)return
      for(let n=0;n<3;n++)for(let a of [-.615,.615])pane(k,a,.932+n*1.381,D,.53,.894,0)
      for(let y of [.29,1.635,4.965])box(cream,0,y,D,W+.143,.163,.163)
      for(let j=0;j<15;j++)for(let t of [-1,1])box(cream,t*(W*.5-.149),j*.306+.224,D,.31+j%2*.16,.243,.088)
    })
    if(s===-1&&z< -10){
      roof(lead,x,6.245,z,3.332,2.5,3.349,.038,.045)
      crest(k,x,7.591,z,.811)
    }
  }
  for(const [x,z,h,sc] of [[-8.75,-5.78,7.61,.936],[8.75,-13.36,7.22,.847],[-7.2,-11.67,6.32,.82],[8.75,-5.78,5.82,.968]]){
    for(let y of [5.247,h-.117])tube(cream,x,y,z,1.406,.178,1.424,16)
    for(let j=0;j<10;j++)place(x,0,z,j*PI/5,()=>pane(k,0,h-.896,1.307,.406,.78,1))
    lantern(k,x,z,h+.531,sc,h<6)
  }
  door(k,0,-4.146,2.166,1.745)
  tube('#be9c68',0,2.604,-3.997,.413,.253,.414,13,0,PI/2)
  tube(gold,0,2.612,-3.833,.312,.093,.316,12,0,PI/2)
  flag(k,0,6.36,-5.76,3.394,2.135)
  // Banks follow the angular shoreline around the moat.
  const boundary=[[-20,-13],[-17,-10],[-18,9],[-10,13],[11,14],[18,10],[16,-6],[18,-17]]
  for(let i=1;i<boundary.length;i++){
    let [x,z]=boundary[i-1],[a,b]=boundary[i]
    const len=Math.hypot(x-a,z-b)
    place((x+a)/2,0,(z+b)/2,Math.atan2(a-x,b-z),()=>{
      for(let t=-len/2+.189;t<len/2;t+=.36){
        if(i===2&&Math.abs(t-4.46)<1.76)continue
        box('#af6a45',0,.309,t,.562,.612,.371)
        box('#65982f',0,.641,t,.669,.119,.371)
      }
    })
  }
  for(let s of [-1,1]){
    box('#75513a',-20.51,.398,4+s*1.649,6.36,.108,.13)
    for(let j=0;j<11;j++)box('#684335',-23.55+j*.62,.226,4+s*1.648,.133,.711,.157)
  }
  for(const [x,z] of [[-14.4,-5.35],[13.35,-6.47],[-14.3,8.085],[7.25,12.926]])tree(k,x,z,.737)
  for(let i=0;i<3;i++)pondBoat(k,21.31+i%2*1.66,-10.07+i*9,.824+i*.5,[red,'#f3b92b',teal][i],.798)
  walks(k,[[-11.66,-3.466],[2.666,-2.508],[-2.612,-2.42],[13.16,-2.31],[10.281,11.697]])
  planters(k,[[2.04,3.26,4.44],[2.19,3.998,4,.676],[-13.65,7,3.17,.69],[6.253,12.045,4.49]])
}
function waterCastle(k){
  const {box,place,tube,roof,beam,oval}=k
  shadow(k,0,-8,13.3,6.98)
  masonry(k,0,-8,15.4,6.98,4.83,'#b66546')
  // Double ridge and crenellated gable ends.
  for(let side of [-1,1]){
    const z=-8+side*1.75
    tiles(k,0,z,15.5,3.546,4.847,2.38,roofRed,.997)
    for(let s of [-1,1])place(s*7.7,0,z,s*PI*.5,()=>{
      for(let j=0;j<6;j++){
        const w=3.538-.547*j
        box('#bd6843',0,4.972+j*.427,0,w,.46,.294)
        box('#823720',0,5.197+j*.427,0,w+.049,.084,.368)
      }
      for(let j of [-1,1])box('#bf6b44',j*.336,7.36,0,.218,.647,.336)
      for(let i=0;i<3;i++)pane(k,(i-1)*.579,5.32,.157,.266,.647,2,'#d58b68')
      for(let i=0;i<4;i++)for(let row=0;row<3;row++)pane(k,(i-1.5)*.8,.838+row*1.452,.06,.381,.762,0,'#e1ac88')
    })
    for(let x of [-4.949,3.56])for(let s of [-1,1]){
      box('#bb714e',x+s*.248,7.084,z,.388,1.47,.412)
      box('#783e2d',x+s*.248,7.844,z,.431,.113,.503)
    }
    place(0,0,-8+3.5*side,side===1?0:PI,()=>{
      for(let y of [.244,1.634,4.316])box(y===.244?'#724133':'#ce8664',0,y,0,15.412,y===.244?.366:.128,.19)
      for(let j=-6;j<=6;j++){
        const a=j*1.134
        for(let r=0;r<3;r++)pane(k,a,.942+r*1.398,.036,.549,.743,0,'#d9aa87')
        if(j%2===0&&j){
          box('#b46742',a,5.101,-.298,1.198,.974,.871)
          roof('#b3603e',a,6.012,-.279,1.317,.942,.863,.02,.999)
          for(let s of [-1,1])beam('#823720',[a+.682*s,5.548,.175],[a,6.509,.175],.058)
          pane(k,a,5.213,.162,.462,.719,1,'#e2af8d')
        }
        for(let l=0;l<3;l++)box('#cb8060',a+(l-1)*.316,4.585,.067,.126,.371,.181)
      }
    })
    const x=side*7.7,zc=-8+side*2.7
    for(let [y,r,c] of [[.171,1.726,'#774838'],[1.711,1.679,'#ca8258'],[4.714,1.714,'#d38b68'],[5.331,1.732,'#9b5539']])tube(c,x,y,zc,r,.169,r,20)
    for(let j=0;j<23;j++){
      const a=j*TAU/23
      box('#cf835c',x+sin(a)*1.639,5.08,zc+cos(a)*1.639,.115,.437,.116,a)
      beam('#3c7168',[x+sin(a)*1.748,5.435,zc+cos(a)*1.748],[x+sin(a)*.081,9.369,zc+cos(a)*.081],.022)
    }
    for(let j=0;j<9;j++)place(x,0,zc,TAU*j/9,()=>{
      for(let y of [1.052,2.303,3.828])pane(k,0,y,1.604,.437,.618,0,'#e5b292')
    })
    crest(k,x,9.418,zc,.91)
  }
  for(let j=0;j<8;j++)place(.15,0,-4.76,j*PI/4,()=>{
    if(j)for(let y of [1.14,2.646,4.131,5.79])pane(k,0,y,1.555,.426,.714,1,'#e2ad87')
  })
  for(let y of [2.985,6.44,6.663])tube('#da9270',.15,y,-4.76,1.627,.131,1.67,16)
  door(k,.15,-3.22,2.307,1.5)
  crest(k,.15,9.999,-4.76)
  // Low red forecourt buildings, brick piers and a bridge over the pond.
  for(let [x,z] of [[-3.83,-3.62],[4.86,-3.58]]){
    box('#a45537',x,.942,z,3.29,1.884,2.426)
    box('#6d493e',x,.268,z,3.386,.535,2.513)
    box('#b44927',x,1.93,z,3.46,.193,2.617)
    for(let s of [-1,0,1])pane(k,x+s*.977,1.087,z+1.229,.486,.713,1,'#dcac83')
  }
  for(let s of [-1,1]){
    const a=1.878*s+.314
    box('#866444',a,.31,-1.428,.128,.116,3.86)
    for(let j=0;j<8;j++)box('#7c5035',a,.215,-2.99+j*.494,.113,.474,.114)
    avenue(k,s*16.36,-14.056,s*.377,1.692,6,.935)
    avenue(k,2.54*s,-18,2.633*s,.142,7,1.178)
    avenue(k,2.55*s,17.68,s*2.46,.109,8,.846)
    for(let i=0;i<4;i++)topiary(k,(16.466+i*2.057)*s,13.332,.69)
    for(let j of [-1,1]){
      hedge(k,9.226*s+j*2.91,13.851,.663,4.455,.713)
      hedge(k,9.226*s,13.851+j*1.86,5.917,.63,.694)
    }
    flowers(k,s*9.226,13.817,4.46,2.173,57)
    for(let i=0;i<26;i++){
      const x=s*(10.027+k.rand()*2.9),z=-7.46+(k.rand()-.5)*6.87
      tube('#79a646',x,.013,z,.083+.161*k.rand(),.022,.135,7)
      if(i%5===0)oval('#fffbc9',x,.092,z,.113,.117,.154)
    }
  }
  planters(k,[[-2.045,.996,4.271,.38],[3.673,1.121,4.157,.405],[-11.481,8.059,3.71],[.397,11.06,5.088],[.557,10.38,4.631,.523]])
  walks(k,[[-13.43,1.13],[13.31,5.852],[-2.71,7.316],[3.466,7.717]])
  flag(k,-5.24,0,.65,4.67,2.164)
}
function lighthouse(k){
  const {box,tube,place,oval,beam,leaf,pick,rand}=k
  shadow(k,0,-6.72,4.447,4.248)
  const plaster='#f4e9cf',sandstone='#ccaa7a'
  masonry(k,0,-6.72,4.12,4.12,9.371,'#ebd7b4',.195,.372)
  facades(k,0,-6.72,4.12,4.12,(w,d,i)=>{
    box('#ad9270',0,.337,d,4.33,.677,.167)
    for(let h of [9.44,10.35])box(sandstone,0,h,d+.153,4.47,.157,.192)
    for(let a of [-1,1]){
      box(plaster,1.94*a,4.9,d,.215,8.923,.16)
      for(let j=0;j<19;j++)box('#efdabe',1.827*a,.793+j*.456,d+.064,.391,.205,.117)
    }
    for(let h of [2.95,5.713,8.275])pane(k,0,h,d+.052,.378,1.137,2,'#d6b989')
    for(let j=-2;j<=2;j++)pane(k,j*.772,9.936,d+.156,.362,.28,2,plaster)
    box('#673c2e',0,11.272,2.204,4.556,.07,.07)
    for(let j=0;j<10;j++)box('#4c433c',.452*j-2.26,10.947,2.193,.035,.732,.042)
    if(i===2)pane(k,0,1.15,d,.447,1.036,2)
  })
  door(k,0,-4.628,2.041,1.206,'#d3b88a')
  for(let i=0;i<4;i++)box('#a8987b',0,.071+i*.098,-3.764-.165*i,1.967-i*.156,.142,.554)
  for(let j=0;j<12;j++)place(0,0,-6.72,j*PI/6,()=>{
    if(j<=3||j>=9){
      box('#74352b',0,11.574,1.426,.069,1.916,.072)
      beam(j%2?'#4c6877':'#eff8ff',[0,10.691,.081],[0,12.434,1.044],.026)
    }
    if(j>2&&j<9)box('#b24334',.355,11.556,1.329,.753,1.934,.178,PI/12)
    box('#bb4838',.355,10.773,1.36,.742,.299,.127,PI/12)
  })
  tube('#8e2c22',0,12.475,-6.72,1.646,.178,1.646,32)
  tube('#ba4132',0,13.557,-6.72,.114,.606,.037,12)
  oval('#7b2c2a',0,13.96,-6.72,.171)
  // The shoreline uses several ridges. Dune grass and darker heather grow in clumps.
  function grass(x,z,s){
    for(let j=0;j<16;j++){
      const a=rand()*TAU,r=rand()*.444*s,h=(.239+rand()*.566)*s
      beam(pick(['#858333','#a89944','#6d812e','#d1b764']),[x+r*cos(a),0,z+r*sin(a)],[x+(r+h*.65)*cos(a),h,z+(r+h*.65)*sin(a)],.024*s,3)
    }
  }
  const banks=[[-9,-13,4.48,2.143],[-3,-14,5.112,1.747],[5,-12.63,5.122,1.365],[10,-12.12,5.39,2.11],[15.385,-10.26,5.367,1.416],[20.6,-7.2,5.223,2.312],[-12.047,-6.727,2.718,1.595],[-13.957,-3.791,2.695,.72],[-9.32,14.555,3.273,1.69],[-3.29,15.845,5.32,2.145],[3.75,16.67,6.033,2.678],[12.691,15.483,6.718,1.62],[20.83,11.7,4.324,2.528],[20.66,6.63,3.951,.749],[5.663,-6.456,3.914,1.213]]
  for(let [x,z,r,h] of banks){
    shadow(k,x,z,r*1.435,r,.28)
    for(let j=0;j<7;j++){
      const a=rand()*TAU,w=r*(.45+.35*rand())
      oval(pick(['#e4c78b','#edd399','#f5e1b5','#ebcd95']),x+cos(a)*r*.455,-.089,z+sin(a)*r*.32,w,h*(.45+.53*rand()),w*.711,-.14)
    }
    for(let j=0;j<8;j++){
      const a=rand()*TAU,xx=x+cos(a)*r*.89,zz=z+sin(a)*r*.682
      grass(xx,zz,.69+rand()*.861)
      if(j%4===0)leaf(pick(['#b07571','#7b8c2f','#9da546']),xx,.225,zz,.73,.407,.559)
    }
  }
  for(let [x,z] of [[-9.78,.716],[-3.39,-3.267],[9.772,-3.137],[15.49,.71],[5.92,1.942],[1.113,9.42],[-.571,8.76],[-8.724,1.841],[-3.779,1.753],[17.013,7.452]]){
    grass(x,z,1.131)
    for(let j=0;j<9;j++)leaf(pick(['#736353','#ad8664','#aa9a7e']),x+rand()*1.41-.709,.091,z+rand()-.5,.19,.15,.167,rand()*3)
  }
  for(let [x,z,w] of [[-15.112,-4.878,6.27],[-16.855,-.624,4.58],[-17.492,4.515,5.67],[-17.33,8.482,3.92]]){
    for(let j=0;j<15;j++){
      leaf(k.pick(['#c19965','#cda876','#e3b777']),x+rand()*1.026,.155,z+(j/14-.5)*w,.58,.317+rand()*.354,.645)
    }
  }
  // Timber-lined path and blue rowing boat.
  for(let i=0;i<10;i++){
    box('#a98350',6.82+i*.441,.05,-4.612,.372,.106,1.803)
    for(let s of [-1,1])if(i%3===0)box('#795937',6.82+i*.441,.291,-4.612+s*.873,.097,.642,.138)
  }
  for(let s of [-1,1])box('#8e683c',8.774,.58,-4.612+s*.873,4.039,.082,.084)
  pondBoat(k,-20.215,-5.406,-1.27,'#1b75c6',1.164)
  pondBoat(k,-22.53,7.66,1.73,red,.712)
  for(let [x,y,z] of [[-8.415,6.837,-7],[-10,7.71,-7.2],[-11.358,6.94,-8.32],[-3.52,5.42,-6.332]]){
    for(let s of [-1,1])beam('#fdf7e4',[x,y,z],[x+s*.371,y+.141,z+.049],.041)
  }
}
// A silver roof consists of narrow curved courses. Tall end windows admit
// light from the inner court. The smaller repeated skylights face the fjord.
function silverRoof(k,x,z,width,depth,base,h,angle){
  k.place(x,base,z,angle,()=>{
    const {box,beam}=k
    const light='#edf3f1',seam='#8d9897'
    const n=19
    function line(i){
      const a=i/n*PI/2
      return {z:depth*(.5-sin(a)),y:h*(1-cos(a))}
    }
    for(let i=0;i<n;i++){
      const a=line(i),b=line(i+1)
      const rz=(a.z+b.z)*.5,ry=(a.y+b.y)*.5
      box('#d7dcde',0,ry,rz,width,.123,Math.hypot(a.z-b.z,b.y-a.y)+.034,0,Math.atan2(b.y-a.y,a.z-b.z))
      for(let j=0;j<=16;j++){
        const d=(j/16-.5)*width
        beam(j===0||j===16?light:seam,[d,a.y+.059,a.z+.038],[d,b.y+.059,b.z+.038],j===0||j===16?.073:.015,4)
      }
      box('#bfc9c9',0,ry*.5-.04,rz,width-.087,ry+.041,a.z-b.z+.014)
    }
    for(let s of [-1,1]){
      const x=s*width*.5
      box('#2f4d5c',x,h*.416,-depth*.443,.114,h*.834,.123*depth)
      for(let a of [-.5,-.38])box(light,x,h*.419,a*depth,.162,h*.842,.07)
      for(let i=1;i<5;i++)box('#bcc8c1',x,i*h*.155,-depth*.443,.137,.041,.123*depth)
    }
    box('#496374',0,h*.5,-depth*.5,width,h,.119)
    for(let j=0;j<=9;j++)box(light,width*(j/9-.5),h*.5,-depth*.5-.07,.058,h,.096)
    for(let i of [0,.5,1])box(light,0,h*i,-depth*.5-.07,width+.09,.142,.197)
  })
}
function skylight(k,x,z,y,w){
  const {box,roof}=k
  roof('#b4bfc3',x,y+.445,z,w,.876,1.803,.653,.41)
  box('#eff1e9',x,y+1.251,z,w*.645,.866,.794)
  box('#658393',x,y+1.261,z+.413,w*.559,.707,.063)
  box('#abcfdf',x,y+1.378,z+.456,w*.522,.372,.026)
  box('#d7dedd',x,y+1.741,z,w*.71,.112,.896)
}
function waterfront(k){
  const {box,place,tube,beam}=k
  const glass='#3f5b69',aluminium='#d0d5d4'
  shadow(k,0,-7.113,14.2,6)
  function ribbon(x,z,w,d,y){
    facades(k,x,z,w,d,(W,D)=>{
      box(glass,0,y*.5,D+.028,W-.153,y*.771,.042)
      const n=Math.max(2,Math.round(W/.89))
      for(let i=0;i<=n;i++)box('#fdf6e3',(i/n-.5)*(W-.219),y*.51,D+.095,.123,y-.083,.144)
      box(aluminium,0,y*.787,D+.071,W-.192,.064,.107)
      box('#b7c8c0',0,.113,D,W+.071,.225,.171)
    })
    box(aluminium,x,y+.015,z,w+.32,.105,d+.32)
    box('#f3f5ec',x,y+.075,z,w+.154,.053,d+.154)
    for(let i=1;i<w/.306;i++)box('#8d9da2',x-w*.5+i*.306,y+.119,z,.023,.063,d+.126)
  }
  for(const s of [-1,1]){
    ribbon(7.67*s,-7.65,5.91,8.23,1.965)
    ribbon(5.34*s,-10.07,7.85,3.77,2.65)
  }
  ribbon(0,-4.51,9.81,1.95,1.553)
  ribbon(0,-9.92,4.46,2.77,1.75)
  silverRoof(k,-5.43,-10.045,7.656,3.803,2.828,3.934,0)
  silverRoof(k,5.469,-10.027,3.829,7.795,2.847,4.451,PI/2)
  for(let i=0;i<2;i++)for(let j of [1,-1]){
    for(let s of [1,-1])skylight(k,s*(6.266+2.86*i),-5.878+1.066*j,2.086,2.388)
  }
  // The promenade, the waterside steps and small tables under white parasols.
  box('#75675e',0,.093,-13.304,51,.177,.428)
  for(let i=-16;i<=16;i++)tube('#5b6b72',i*1.586,.247,-13.25,.126,.52,.153,9)
  for(let i=0;i<4;i++)box('#b5a68c',.66,.08+i*.073,-2.712-.168*i,7.211-.248*i,.143,.47)
  box('#a2afb0',0,1.713,-3.048,3.486,.144,1.499)
  for(let x of [-1.537,1.537])tube('#e3e3da',x,.889,-2.539,.062,1.702)
  for(let i of [-1,1]){
    for(let j=0;j<2;j++){
      const x=i*(13.696+j*3.1),z=-8.33+j*1.117
      tube('#af7750',x,.417,z,.803,.116,.803,14)
      tube('#6b5144',x,1.055,z,.058,2.123)
      tube(j?'#ffd554':milk,x,2.14,z,1.563,.487,.074,8)
      for(let a=0;a<4;a++)place(x,0,z,a*PI*.5,()=>{
        box(lead,0,.197,1.012,.326,.399,.296)
        box(stone,0,.449,1.032,.472,.114,.47)
      })
    }
    for(let j=0;j<3;j++){
      const x=i*2.675,z=-7.122+j*.671
      tube('#ac7145',x,.488,z,.471,.106,.47,8)
      tube(ink,x,.216,z,.076,.431)
    }
    avenue(k,i*20.851,-10,.332*i,1.818,6,.912)
    avenue(k,i*4.137,16.088,2.342*i,-.135,8,.846)
    topiary(k,17.04*i,11.419,.822)
    topiary(k,19.667*i,10.775,.781)
    flag(k,12.25*i,0,-4.554,3.425,1.94)
  }
  for(let [x,z,r,c] of [[15.741,-16.019,-.05,red],[-17,-16,.172,'#217792'],[2.512,-17.623,-.143,'#e29723']])pondBoat(k,x,z,r,c,1.186)
  for(let [x,z] of [[-2.025,-3.053],[3.984,-3.094],[-5.976,2.666],[4.406,10.411],[-6.445,11.816],[12.736,12.226],[-20.266,8.661]]){
    flowers(k,x,z,3.214,.767,26)
    hedge(k,x,z-.613,3.95,.653,.458)
  }
  walks(k,[[-18.828,-5.431],[-12.681,7.819],[7.514,-1.936],[13.162,8.236],[18.715,6.724]])
}
function runestone(k,x,z,w,h,ang){
  const {box,roof,place,beam}=k
  place(x,0,z,ang,()=>{
    box('#8e8a7b',0,.129,0,w*1.384,.267,w*.925)
    box('#d8d1bd',0,.273,0,w*1.278,.121,w*.836)
    const ochre=w>1.5?'#b18e68':'#9f8c71'
    roof(ochre,0,h*.512+.247,0,w*.951,.867*h,.461*w,.823,.942)
    roof(ochre,0,.942*h+.249,0,w*.794,h*.194,w*.431,w>1.5?.291:.71,.54)
    // Narrow incisions evoke weathered runes, without guessing an inscription.
    for(let j=0;j<3;j++){
      const xx=(j-1)*.19*w
      for(let n=0;n<5;n++){
        const y=h*(.289+n*.13)
        const z=w*(.239-n*.0024)
        beam('#715338',[xx,y,z],[xx+.019,y+h*.094,z],.013)
        const s=(j+n)%2?1:-1
        beam('#70543f',[xx,y+.049*h,z],[xx+s*.072*w,y+.092*h,z],.013)
        if(j===1||n===4)beam('#76543f',[xx,y+.035*h,z],[xx-s*.043*w,y+.075*h,z],.014)
      }
    }
    const a=1.35*h
    const glass=new T.MeshLambertMaterial({color:'#78d6e7',transparent:true,opacity:.118,depthWrite:false,side:T.DoubleSide})
    for(let s of [-1,1]){
      for(let t of [-1,1])box('#414846',s*.626*w,a*.5,t*w*.381,.032,a,.032)
      k.panel(glass,0,a*.5,s*.381*w,w*1.25,a)
      k.panel(glass,s*.626*w,a*.5,0,w*.762,a,PI/2)
    }
    box('#414144',0,a,0,w*1.282,.136,w*.796)
    box('#5a676b',0,a+.061,0,w*1.201,.041,w*.744)
  })
}
function monuments(k){
  const {box,place,roof,tube,beam,leaf,rand}=k
  shadow(k,0,-7.928,7.832,3.316)
  const wall='#fff9dc',slate='#6d7880'
  for(let [x,z,w,d,y,h] of [[-.55,-8.53,7.72,3.36,2.77,1.542],[4.26,-8.53,2.55,2.7,2.264,1.222],[-4.46,-8.53,1.68,3.39,4.09,1.549]]){
    box('#998775',x,.177,z,w+.074,.351,d+.091)
    tiles(k,x,z,w+.184,d+.174,y+.022,h,slate,.998)
    for(let s of [-1,1]){
      roof(wall,x+w*.5*s,y+h*.5,z,.186,h,d+.013,.987,.015)
      if(w>3)for(let i=0;i<4;i++)place(x-2.747+i*1.818,0,z+s*d*.5,s>0?0:PI,()=>pane(k,0,1.736,0,.483,.842,1,wall))
      else if(x>0)place(x,0,z+s*d*.5,s>0?0:PI,()=>pane(k,0,1.355,0,.359,.588,1,wall))
      else place(x,0,z+s*d*.5,s>0?0:PI,()=>pane(k,0,3.324,0,.384,.562,2,wall))
    }
  }
  place(-.97,0,-6.15,PI*.5,()=>tiles(k,0,0,2.16,2.071,1.909,.962,slate))
  roof(wall,-.97,2.397,-5.295,1.944,.999,.146,.011,.984)
  door(k,-.97,-5.262,1.523,.803,'#e8dbc1')
  crest(k,-4.416,5.666,-8.53,.843)
  runestone(k,-1.82,-3.654,1.478,1.78,-.154)
  runestone(k,.717,-3.839,1.996,2.685,.234)
  for(let s of [-1,1]){
    const x=12.22*s,z=-6.57,h=s>0?3.77:3.47
    shadow(k,x,z,6.813,6.382,.57)
    flag(k,x,h-.18,z,4.35,2.237)
    const levels=[[1,0],[.88,.275],[.68,.632],[.48,.875],[.27,.977],[.12,1]]
    const height=rad=>{
      for(let j=1;j<levels.length;j++){
        const [u,a]=levels[j-1],[v,b]=levels[j]
        if(rad>=v)return h*(a+(b-a)*(u-rad)/(u-v))
      }
      return h
    }
    for(let j=0;j<400;j++){
      const a=rand()*TAU,r=Math.sqrt(rand())*.972
      const xx=x+5.59*r*sin(a),zz=z+5.59*r*cos(a)
      if(Math.abs(xx-x)<.626&&zz>z)continue
      leaf(k.pick(['#84a732','#97ac3c','#76a22c','#97b440']),xx,height(r)+.002,zz,.097+.07*rand(),.046+.042*rand(),.091,rand()*3)
    }
    for(let j=0;j<24;j++){
      const r=1-.0388*j,y=height(r)
      box('#806147',x,y+.056,z+r*5.59,1.045,.132,.231)
      box('#dab284',x,y+.119,z+r*5.59,.979,.057,.204)
      if(j%3===0)for(let t of [-1,1]){
        box('#77542e',x+t*.487,y+.354,z+r*5.59,.072,.77,.081)
        if(j<22){
          const q=r-.1164
          beam('#928373',[x+t*.487,y+.687,z+r*5.59],[x+t*.487,height(q)+.687,z+q*5.59],.037)
        }
      }
    }
    // The light paving stones recall the great ship outline on the grass.
    if(s===1)for(let j=0;j<43;j++){
      const a=PI*j/42
      box('#eee7cd',20.545*cos(a),.049,-6.7-sin(a)*8.138,.706,.107,.319,-a*.397)
    }
    avenue(k,20.724*s,-13.96,.144*s,2.009,7,.926)
    avenue(k,s*1.547,-18.669,2.348*s,.07,10,.88)
    avenue(k,1.791*s,17.372,2.537*s,-.035,9,.734)
    for(let i=0;i<4;i++){
      const px=5.923*s,zz=-6.817-1.719*i
      hedge(k,px,zz,1.487,.38,.438)
      flowers(k,px,zz+.62,1.377,.497,12)
    }
    for(let i=0;i<5;i++){
      const px=s*(1.138+i*1.701)
      hedge(k,px,-12.932,1.476,.399,.494)
      box('#b0a090',px,.474,-12.475,.543,.72,.24)
    }
  }
  walks(k,[[-4.961,-2.644],[4.691,-2.61],[-13.397,8.415],[11.467,8.381],[19.17,4.677]])
  planters(k,[[-2.702,4.444,3.367,.811],[3.347,11.94,4.678,.709],[-12.39,11.044,4.42],[-12.56,11.686,4.6,.797],[7.335,13.314,5.187]])
}
