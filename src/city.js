import {PI,TAU,sin,cos,stone,gold,teal,ink,milk,red,green} from './kit.js'
import {wing,flag} from './buildings.js'
import {shadow} from './ground.js'

export function tree(k,x,z,s=1,y=0){
  const {tube,leaf,rand,place,pick,beam}=k
  const p=pick([['#28582d','#3a742b','#629634','#86b73b','#a1c941'],['#205234','#337738','#409333','#68a939','#88bc3b'],['#4b7121','#629222','#87ab2d','#9aba36','#b9ce41']])
  shadow(k,x,z,1.8*s,1.65*s,.66)
  place(x,y,z,rand()*TAU,()=>{
    tube('#5d3823',0,.87,0,.215,1.78,.116,8)
    for(let i=0;i<4;i++){
      const a=i*PI/2
      beam('#563b25',[0,.75+rand()*.45,0],[cos(a)*.75,2,sin(a)*.75],.096)
    }
    const tall=rand()>.79?1.44:1
    leaf(p[0],0,1.9,0,1.26,1.04*tall,1.27)
    for(let i=0;i<28;i++){
      const a=i*2.39,y=i/27,radius=Math.sqrt(1-y*y)*(.64+.46*rand()),w=.52+.35*rand()
      leaf(p[Math.min(4,Math.floor(y*3.2+rand()*1.95))],cos(a)*radius,1.62+y*tall*1.72,sin(a)*radius,w*.91,w*tall,w,rand()*3,rand()*4)
    }
  },s)
}
export function hedge(k,x,z,w,d,h=.48){
  const {box,rand,pick,leaf}=k
  shadow(k,x,z,w*.76+.45,d*.76+.45)
  box('#3a712c',x,h*.43,z,w,h*.86,d)
  box('#5a9129',x,h*.86,z,w+.04,h*.27,d+.04)
  for(let i=0;i<w*d*12;i++){
    leaf(pick(['#6fae2f','#68a329','#92b938']),x+(rand()-.5)*w,h,z+(rand()-.5)*d,.13,.084,.144,rand()*6)
  }
}
export function flowers(k,x,z,w,d,count){
  shadow(k,x,z,w*.6,d*.75,.34)
  for(let i=0;i<count;i++){
    const a=x+w*(k.rand()-.5),b=z+d*(k.rand()-.5)
    k.leaf(k.pick(['#60951a','#428333','#39803a']),a,.14,b,.14,.18,.15,k.rand()*5)
    k.leaf(k.pick(['#ff3541','#ff615b','#fff7db','#ffdd59']),a,.26+k.rand()*.13,b,.091,.087,.098)
  }
}
export function lamp(k,x,z,h=1.65){
  const {tube,oval}=k
  shadow(k,x,z,.33,.32,.52)
  tube(ink,x,.3,z,.096,.61,.081,8);tube(ink,x,h*.5,z,.055,h,.04,8)
  tube(ink,x,h-.18,z,.13,.11,.08);tube(ink,x,h,z,.089,.2,.213,6)
  tube('#ffedac',x,h+.19,z,.142,.34,.214,6)
  tube(ink,x,h+.415,z,.27,.15,.076,6)
  oval(gold,x,h+.55,z,.068)
}
export function statue(k,x,z,s=1){
  const {box,oval,tube,place,beam}=k,c='#34746b',b='#275856'
  shadow(k,x,z,2.45,1.65,.72)
  place(x,0,z,-.4,()=>{
    for(let i=0;i<3;i++)box(['#9d9685','#c6bdab','#d6c6ab'][i],0,.09+i*.18,0,2.71-.29*i,.18,1.9-.28*i)
    box('#837466',0,1.16,0,1.8,1.4,1.06)
    box('#a69a86',0,1.21,0,1.87,1.18,1.1)
    box(b,0,1.2,.567,.81,.62,.06)
    box('#d7b967',0,1.2,.607,.54,.11,.027)
    box(stone,0,1.94,0,2.1,.2,1.31)
    box(b,0,2.08,0,1.94,.11,1.05)
    oval(c,0,2.96,0,.838,.39,.33)
    oval(c,-.58,3.01,0,.298,.61,.235,0,0,.55)
    oval(c,-.91,3.4,0,.38,.182,.19,0,0,.46)
    for(let t of [-1,1]){
      tube(b,-.78+t*.051,3.66,t*.1,.078,.26,.007,6)
      beam(b,[.54,2.88,.18*t],[.64,2.57,.22*t],.096)
      beam(b,[.64,2.57,.22*t],[.57+t*.18,2.13,.21*t],.071)
      beam(b,[-.5,2.97,.18*t],[-.66+t*.22,2.61+.22*t,.18*t],.096)
      beam(b,[-.66+t*.22,2.61+.22*t,.18*t],[-.69,t===1?2.45:2.13,.18*t],.067)
      beam(c,[0,3.2,0],[-.19,2.79,t*.38],.093)
    }
    oval(b,.864,2.69,0,.123,.578,.132,0,0,.37)
    oval(c,.073,3.615,0,.22,.46,.244)
    beam(c,[.04,3.78,.14],[-.51,3.35,.17],.086)
    oval(c,.04,4.104,0,.18,.23,.184)
    oval(b,.05,4.27,0,.24,.084,.26)
    tube(c,.05,4.345,0,.16,.135,.13,8)
  },s)
}
export function bridge(k,x,z,l,w,ry=0,wood=false){
  const {place,box,oval}=k
  place(x,0,z,ry,()=>{
    if(!wood)box('#958779',0,-.55,0,l,.85,w+.1)
    if(wood)for(let i=-l/2;i<l/2;i+=.37)box('#af7744',i,-.16,0,.34,.29,w+.16)
    for(let s of [-1,1]){
      const col=wood?'#774622':'#d6c5a6'
      box(col,0,.048,s*w/2,l,.27,.32)
      box(wood?col:ink,0,.67,s*w/2,l,.091,.1)
      for(let j=0;j<=l/.34;j++)box(wood?col:ink,j*.34-l/2,.41,s*w/2,.054,.48,.054)
      for(let j=0;j<=4;j++){
        const a=l*j/4-l/2
        box(col,a,-.153,s*w/2,.33,1.88,.35)
        box(wood?col:'#f7e6bf',a,.8,s*w/2,.41,.13,.44)
        oval(ink,a,.98,s*w/2,.116)
      }
    }
  })
}
export function boat(k,x,z,a,color,scale=1){
  const {place,oval,box,roof,tube}=k
  place(x,-.815,z,a,()=>{
    oval('#12485f',0,.01,0,2.4,.046,.83)
    oval('#f9efcb',0,.13,0,2.18,.34,.745)
    oval(color,0,.28,0,2.14,.239,.704)
    oval('#cda475',0,.43,0,2.05,.13,.66)
    box('#fbe8c5',-.14,.75,0,2.77,.5,1.03)
    for(let i=0;i<6;i++)box('#27526a',-1.22+i*.447,.79,0,.348,.31,1.09)
    box(color,-.13,1.046,0,2.93,.137,1.25)
    box(milk,.945,1.26,0,.58,.35,.91)
    box('#3f6482',.945,1.3,0,.46,.2,.94)
    roof(color,.945,1.49,0,.72,.15,1.07,.72,.73)
    tube(ink,-1.2,1.22,0,.076,.54)
    for(let s of [-1,1])for(let i=0;i<4;i++)oval('#c0f6f0',-1.14-i*.51,.013,s*(.63+.2*i),.43,.037,.08,s*.4)
  },scale)
}
export function town(k,x,z,n,a=0){
  const {pick,rand}=k
  k.place(x,0,z,a,()=>{
    let p=0
    for(let i=0;i<n;i++){
      const w=3.9+rand()*3,d=4+rand()*2.2,h=2.7+rand()*2.55
      wing(k,p+w*.5,0,w,d,h,Math.round(w*.98),3,pick(['#d19542','#e9c27b','#c16849','#e9d8b8','#e6b365','#ce8a6e','#dbd5c0','#a64126']),pick(['#b3391b','#cc5025','#bd3d18','#ce512a','#985035','#47555e','#405c62']),0,1,1.35+rand()*.87)
      p+=w+.1
    }
  })
}
export function blocks(k,id){
  for(let s of [-1,1]){
    town(k,-37,s*(id===1?25:26),15)
    town(k,29*s,-27,11,-PI/2)
    for(let j=0;j<20;j++){
      if(id!==2||Math.abs(j*2.6-26)>3)tree(k,s*(24.23+k.rand()*1.46),j*2.6-26,.7+k.rand()*.64)
      tree(k,j*3-29,s*(22.74+k.rand()*1.55),.8+k.rand()*.67)
    }
    town(k,-40,s*34,16)
  }
}
export function slotsholmen(k){
  blocks(k,0)
  const {rand}=k
  for(let side of [-1,1]){
    for(let i=0;i<5;i++)tree(k,side*6.58,-10.97-i*2.67,.75)
    for(let i=0;i<4;i++)tree(k,side*14.42,-10.7-i*2.3,.65+rand()*.32)
  }
  for(const p of [[-14.88,-1.98,1],[-12.42,-2.64,.83],[-10.77,-2.63,.65],[-14.14,8.32,.68],[-12.25,9.45,.64],[-10.46,10.78,.65],[-7.07,11.58,.64],[-4.67,12.41,.7],[.39,12.48,.61],[3.77,12.24,.82],[7.54,12.16,.75],[11.4,12.21,.8],[14.68,10.37,.62],[15.79,9.63,.65],[16.58,.65,.9],[15.26,-1.21,.56],[10.61,-3,.76],[8.65,-2.91,.54],[-16.3,-9.6,.78]])tree(k,...p)
  for(const p of [[-6.46,-2.36,3.5,.57],[-1.64,1.94,2.06,.68],[-2.41,3.31,.57,2.15],[5.49,1.6,2.1,.53],[10.86,5.88,.62,3.18],[9.85,7.06,2.31,.75],[1.84,7.12,2.59,.66],[-8.26,10.13,4.32,.62],[-13.53,7.38,4.25,.78],[16.4,2.51,2.42,.71],[3.82,11.8,7.88,.58]])hedge(k,...p)
  for(const p of [[-10.08,8.83,1.16,1.12],[-2.1,2.84,1.55,.97],[9.3,6.29,1.53,.76],[1.88,6.36,2.06,1],[4.77,12.4,4,.78],[-12.88,7,3.35,.56],[16.24,2.9,2.06,.57],[-7.2,9.41,2.5,.69],[16,8.36,2.41,.64]])flowers(k,...p,36)
  for(let p of [[-15.67,2.42],[-15.67,6.63],[-22.7,2.85],[-22.7,6.6],[-11.91,-.43],[-6.19,6.51],[-2.51,11.41],[8.57,11.49],[14.29,8.85],[11.66,1.76],[-1.85,-1.88],[1.82,-2.27],[-1.53,4.12],[3.55,4.12]])lamp(k,...p)
  statue(k,1.03,4.05,.94)
  bridge(k,-19.35,4.7,6.9,3.53)
  bridge(k,18,14.83,10.71,3.75,PI/2-.21)
  k.box('#cabb9d',18,-.045,14.83,3.6,.092,10.75,-.21)
  flag(k,16.67,.02,8.97,4.48,1.79)
  flag(k,-11.05,.02,10.76,5.25,2.24)
  boat(k,-19.54,-2.93,PI/2+.24,'#df3825',1.07)
  boat(k,20.36,5.05,PI/2-.01,'#f3aa1e',1)
  boat(k,7.53,16.85,.02,'#c13724',1.19)
  boat(k,-16.3,13.88,-.54,'#ffffff',.87)
}

export function royalSquare(k){
  blocks(k,1)
  statue(k,0,0,1.04)
  for(const s of [-1,1])for(const t of [-1,1]){
    lamp(k,s*1.52,t*1.35,1.36)
    lamp(k,s*10.34,t*6.58)
    for(let i=0;i<6;i++)tree(k,s*(18.06+k.rand()*1.92),t*(5.96+2.6*i),.76+k.rand()*.42)
    for(let i=0;i<5;i++)tree(k,s*(6.1+i*2.7),19.33*t,.85+k.rand()*.36)
    hedge(k,15.2*s,15.43*t,5.08,.87,.94)
    hedge(k,15.6*s,14.18*t,1.34,4.52,.83)
    flowers(k,s*14.1,t*13.8,1.41,1.33,46)
    if(t<0)hedge(k,s*9.23,t*7.06,2.02,.58)
    shadow(k,11.43*s,t*10,5.39,4.92,.52)
    shadow(k,s*13.3,t*4.4,2.87,2.25)
    shadow(k,s*4.5,t*13.1,3.8,2.1)
  }
  for(const x of [-11.64,-8.25,8.25,11.64]){
    lamp(k,x,-1.77);lamp(k,x,1.767)
  }
  for(let i=0;i<3;i++){
    tree(k,-3.93-i*1.374,-17.4,.74)
    tree(k,3.93+i*1.374,-17.4,.74)
  }
  for(let j of [-1,1])flag(k,j*2.4,0,11.94,3.39,1.93)
}
export function ramparts(k){
  blocks(k,2)
  bridge(k,-19.34,.4,11.37,3.29,0,true)
  k.place(0,.058,0,0,()=>bridge(k,18.42,.4,8.35,2.872,0,true))
  k.box('#80512b',18.42,-.19,.4,8.42,.384,2.79)
  for(let s of [-1,1]){
    for(let j=0;j<7;j++){
      if(s>0)tree(k,s*(18.52+j*.75),2.9+k.rand()*1.34,.69+k.rand()*.32)
      tree(k,s*(12.67+j*1.12),-16-k.rand()*2,.73+k.rand()*.69)
      tree(k,s*(3.66+j*1.09),17.08+k.rand()*2.2,.56+k.rand()*.57)
    }
    for(let i=0;i<5;i++){
      tree(k,s*(15.88+.66*i),-7.34-i*.116,.51+k.rand()*.29)
      tree(k,s*(10.98+.53*i),11.74+.40*i,.46+k.rand()*.23)
    }
    for(const z of [-2.54,1.3,4.96]){
      lamp(k,1.58*s,z)
    }
    for(let i=0;i<5;i++){
      if(i===0)tree(k,s*1.31,7.44,.37)
    }
    flowers(k,s*5.2,6.1,3.4,.46,23)
    shadow(k,s*5.4,4.7,4.1,1.796)
    shadow(k,s*5.4,1.73,4.2,1.51)
    shadow(k,s*5.49,-6.3,2.62,1.31)
  }
  for(let p of [[3.6,-12.5],[-.24,-14.53],[4.52,-10.98],[2.12,-13.68],[-14.64,-2.62],[13.8,-3.14]])tree(k,...p,.62)
  for(let p of [[-10.96,-4],[-16.29,2.87],[11.52,-4.32],[2.02,-4.1],[-2.02,-4.1],[12.7,3.77]])lamp(k,...p)
}

export function outskirts(k){
  const {box,roof,pick,rand}=k
  for(let j=0;j<4;j++)k.place(0,0,0,j*PI/2,()=>{
    for(let d=0;d<3;d++){
      const side=40+d*9.44
      const color=pick(['#91aa57','#859944','#a0b159'])
      box(color,0,-.583,side,2*side+5,1.08,12)
      box('#bbafa5',0,-.017,side+3.68,side*2,.051,2.77)
      for(let x=-side+3.2;x<side-5;x+=5.32){
        const h=3+rand()*2.9
        if(rand()<.09)continue
        const hue=pick(['#dfa765','#b59375','#deae79','#c2825d','#d5aa8b','#cfc0a3'])
        const tile=pick(['#b44b25','#b05432','#aa572c','#566268','#3c5a5a'])
        box(hue,x,h*.5,side,5.25,h,4.35)
        roof(tile,x,h+.91,side,5.39,1.85,4.55,.47,.02)
        box(stone,x-.83,h+1.63,side+.35,.55,.81,.56)
        for(let i=0;i<5;i++)for(let r=1;r<4;r++)box('#40475a',x-2+i,h*r/3-.64,side,.446,.754,4.39)
        for(let i=0;i<2;i++){
          let a=x-1.28+i*2.7
          k.leaf(pick(['#458330','#6d9632','#537d2b']),a,1.77,side-3.23,1.36,1.69,1.29,rand()*4)
        }
      }
    }
  })
}

// Keep the skyline specific to each location, including beyond the normal camera frame.
export function landscape(k,id){
  const sea=(x,z)=>id===11||id===5&&x>18||id===7&&(x<-16||Math.abs(z)>18&&x<-9)||id===8&&z<-13||
    id===15&&z>6||id===16&&(z<-16||x<-20)
  const urban=[3,4,8,10,13,14].includes(id)
  const {rand,pick,box}=k
  const gap=urban?2.45:1.75
  if([5,7,8,11,15,16].includes(id))box('#238ea6',0,-.52,0,180,1,180)
  for(const s of [-1,1]){
    for(let i=-31;i<32;i+=gap){
      for(const [x,z] of [[i,s*(20.8+rand()*2.2)],[s*(26+rand()*1.7),i]]){
        if(!sea(x,z)&&rand()>.14&&!(Math.abs(z)<3&&Math.abs(x)>23)){
          let scale=.79+rand()*.65
          if(id===7&&x<-6)scale*=.42
          tree(k,x,z,scale)
        }
      }
    }
    if(urban){
      if(!sea(0,s*26))town(k,-26,s*26,10)
      town(k,30*s,id===8?-9:-28,id===8?7:11,-PI/2)
    }
  }
  if(urban&&id!==8){outskirts(k);return}
  for(let x=-66;x<=66;x+=4)for(let z=-66;z<=66;z+=4){
    if((Math.abs(x)<34&&Math.abs(z)<34)||sea(x,z))continue
    box(pick(['#7baa4d','#89ac4d','#9db24f']),x,-.55,z,4.01,1.04,4.01)
    const s=1+rand()*2.4
    if(rand()<.7)k.leaf(pick(['#37773e','#63913d','#416b46','#70a03c']),x,1.1,z,s,s*1.1,s,rand()*3)
  }
}
