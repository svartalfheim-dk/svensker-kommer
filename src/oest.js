import * as T from 'three'
import {paintedModel} from './kit.js'

import {PI,TAU,sin,cos,ink,milk,stone,gold,teal,canvas,texture} from './kit.js'
import {tree,flowers,lamp,boat,town,hedge} from './city.js'
import {wing,flag} from './buildings.js'
import {shadow} from './ground.js'
import {oestData} from './oest-data.js'
import pavilion from '../assets/oest-pavillon.glb'
import pylon from '../assets/oest-pylon.glb'
import hall from '../assets/oest-langhus.glb'
import spire from '../assets/oest-kirke.glb'
import observatory from '../assets/oest-rundetaarn.glb'
import chalk from '../assets/oest-kridt.glb'
import tower from '../assets/oest-mantel.glb'

const models=[]
// One vertex-coloured mesh per SolidCraft model, reused by all instances on the map.
export async function loadOest(){
  const shapes=await Promise.all([pavilion,pylon,hall,spire,observatory,chalk,tower].map(paintedModel))
  shapes.forEach((model,id)=>{models[id]=model})
}
function model(k,id,x=0,y=0,z=0,w=1,h=w,d=w,a=0){
  const obj=new T.Mesh(models[id],k.cache.oestPaint??=new T.MeshLambertMaterial({vertexColors:true}))
  obj.position.set(x,y,z);obj.rotation.y=a;obj.scale.set(w,h,d)
  obj.castShadow=obj.receiveShadow=true;k.add(obj)
}
const wood='#65412d',brick='#ab472c',clay='#b84422',glass='#35505c'
function trees(k,list){for(const p of list)tree(k,...p)}
function street(k,x,z,n,a=0){
  k.place(x,0,z,a,()=>town(k,0,0,n),.82)
}
function trim(k,x,z,n){
  flowers(k,x,z,n,.53,Math.ceil(n*6.7))
  for(let s of [-1,1])k.box('#cdbe97',x,.067,z+s*.361,n+.28,.142,.085)
}
function facade(k,x,y,z,w=1,h=1.2,c=milk){
  k.box(c,x,y,z,w,h,.102)
  k.box(glass,x,y,z+.065,w*.87,h*.87,.039)
  k.box(c,x,y,z+.1,w*.052,h*.88,.04)
  for(const s of [-1,1])k.box(c,x,y+s*h*.142,z+.1,w*.88,h*.034,.04)
  k.box(c,x,y-h*.51,z+.087,w+.103,.073,.206)
}
function arch(k,x,y,z,w,h,c=stone,fill='#273844',pointed=false){
  const r=w*.5, rise=pointed?w*.86:r, at=h-rise
  k.box(fill,x,y+at*.5,z,w,at,.104)
  if(pointed)k.roof(fill,x,y+at+rise*.5,z,w,rise,.104,.01,1)
  else k.tube(fill,x,y+at,z,r,.104,r,18,0,PI/2)
  for(let s of [-1,1]){
    k.box(c,x+s*(r+.048),y+at*.5,z+.02,.11,at,.146)
    let p=[x+s*(r+.05),y+at,z+.044]
    for(let i=1;i<=8;i++){
      const a=i/8*PI/2
      const q=[x+s*(r+.05)*(pointed?2*cos(a*.667)-1:cos(a)),y+at+(rise+.05)*(pointed?sin(a*.667)*1.155:sin(a)),z+.044]
      k.beam(c,p,q,.065,6);p=q
    }
  }
}
function terrace(k,p){
  const [x,z,y]=p
  // Corbelled galleries leave the facades visible beneath elevated plots.
  if(y>2){
    const h=Math.min(y-.08,y>4?1.87:.954)
    k.base.tube('#75665a',x,y-h*.5-.05,z,.661,h,1.166,16)
    k.base.tube('#85664c',x,y-.351,z,1.177,.194,1.198,16)
    if(y===4.71){
      k.base.tube('#3e7e74',x,y-.316,z,1.156,.22,1.203,18)
      k.base.tube('#dec590',x,y-.501,z,1.089,.107,1.131,18)
      k.base.tube('#a65740',x,y-1.312,z,.721,1.502,1.07,18)
    }
    for(let i=0;i<8;i++){
      const a=i*PI/4
      k.base.beam('#b9a27e',[x+.644*cos(a),y-h,z+.644*sin(a)],[x+1.12*cos(a),y-.361,z+1.12*sin(a)],.074)
    }
  }else k.base.tube('#8e755f',x,y*.5,z,1.29,y-.03,1.166,16)
  k.base.tube('#d3bc8c',x,y-.087,z,1.217,.174,1.22,16)
}
function skiff(k,x,z,ang,c,scale=1){k.place(0,.815,0,0,()=>boat(k,x,z,ang,c,scale))}
function hca(k){
  const {box,beam,tube,leaf,oval,roof,place}=k
  function pavilion(x,z,s,sy){
    shadow(k,x,z,s*5.4,s*5.4)
    place(x,0,z,0,()=>{
      model(k,0,0,0,0,s,sy,s)
      const top=2.98*sy, y=.21+top*.5
      for(let i=0;i<34;i++)place(0,0,0,i*TAU/34,()=>{
        box('#d7b078',0,y,3.54*s,.094,top,.19)
        box('#8b6950',0,top*.513,3.47*s,.16,top,.21)
        beam('#c6986a',[0,.131,3.66*s],[.656*s,top,3.613*s],.044)
        beam('#e5b583',[.656*s,.131,3.61*s],[0,top,3.66*s],.042)
        box('#566b65',0,top*.6,3.419*s,.667*s,.047,.061)
      })
      for(let i=0;i<111;i++){
        const a=i*2.39,b=s*Math.sqrt(i/111)*3.49
        leaf(k.pick(['#a5ae4a','#a68734','#89963f','#818441']),sin(a)*b,3.44*sy,cos(a)*b,.32*s,.046,.245*s,a)
      }
    })
  }
  pavilion(-8.57,-7.41,1.04,.986)
  pavilion(-1.85,-10.07,1.087,1.18)
  pavilion(3.21,-6.8,.917,.797)
  pavilion(-16.18,-10.26,.775,.815)
  pavilion(-14.63,-15.08,.87,.91)
  // Low curving hedge, threading between the museum galleries.
  for(const [x,z,r,a,b] of [[-8.58,-7.38,4.55,-.86,.97],[2.12,-6.4,4.087,-1.84,.77],[-.65,3.32,4.05,.076,.93],[-10.31,5.42,2.4,-1.48,-.62]]){
    const steps=Math.ceil((b-a)*r/.4)
    for(let i=0;i<steps;i++){
      const t=a+(b-a)*i/steps
      box('#396129',x+r*sin(t),.4,z+r*cos(t),.534,.8,.42,t)
      leaf('#7fae35',x+r*sin(t),.817,z+r*cos(t),.428,.168,.267,t)
    }
  }
  // The yellow corner house on Hans Jensens Stræde.
  place(11.62,0,-5.77,0,()=>{
    const yellow='#ebac3b',timber='#352d23'
    box(yellow,0,1.13,0,6.69,2.24,3.69)
    box(timber,0,.123,0,6.77,.246,3.78)
    box('#ffdd94',0,2.23,0,6.84,.178,3.86)
    roof(clay,0,3.119,0,6.97,1.728,3.92,.59,.041)
    box('#a13b17',0,3.974,0,4.18,.138,.184)
    for(let i=-13;i<=13;i++)for(let s of [-1,1])beam('#cf5d2f',[i*.247,2.29,1.945*s],[i*.147,3.984,.054*s],.033)
    for(let x of [-1.76,1.55]){
      box(yellow,x,4.014,0,.49,1.39,.53)
      box('#71332a',x,4.734,0,.627,.138,.661)
    }
    for(let i of [-2,-1,0,1,2]){
      let x=i*1.193+.23
      if(i!==-1)facade(k,x,1.255,1.844,.846,1.061,'#faf1d4')
      else{
        box('#f6e5bb',x,1.056,1.888,.974,1.908,.09)
        box('#38574a',x,1,1.951,.811,1.788,.076)
        for(let s of [-1,1])for(let t of [0,1])box('#597261',x+s*.173,.547+t*.747,2.005,.261,.62,.045)
        box(stone,x,.178,2.027,1.14,.214,.492)
        oval(gold,x+.27,.945,2.064,.055)
      }
    }
    for(let s of [-1,1])place(s*3.35,0,0,s*PI/2,()=>{for(const t of [-1,1])facade(k,t*.843,1.255,0,.8,1.06)})
  })
  // Pond, reeds, and the little swan from Andersen's story.
  place(-.45,0,3.4,.51,()=>{
    oval('#155a72',0,.023,0,.97,.021,.55)
    oval(milk,0,.259,0,.797,.394,.43)
    oval('#fff9ec',-.667,.336,0,.362,.27,.249,0,0,-.394)
    beam(milk,[.49,.33,0],[.711,1.009,0],.156)
    oval(milk,.674,1.006,0,.216,.295,.171)
    oval(milk,.851,1.221,0,.298,.205,.218)
    oval('#fb7924',1.148,1.179,0,.217,.092,.146)
    for(let s of [-1,1])oval('#291f17',.982,1.272,.172*s,.042)
  })
  for(let i=0;i<15;i++){
    const a=2.36*i,r=1.8+k.rand()*.9,x=-.44+r*sin(a),z=3.48+r*.725*cos(a)
    tube('#5d8d27',x,.044,z,.179,.023)
    if(i%3===0)oval('#f8afc3',x,.103,z,.084)
  }
  wing(k,16.319,-5.491,2.813,3.821,1.665,3,1,'#b67a46','#595e61',0,1,.626)
  street(k,-12.1,17,7);street(k,7,-11,4);street(k,-22,14.4,2)
  street(k,21.57,10.6,4,PI/2);street(k,-21.82,-5.88,2,PI/2)
  trees(k,[[-18.4,-4.76,.86],[-19.93,-.35,.76],[-18.08,8.35,.84],[-15,10.41,.91],[-10.95,10.786,.633],[-9.37,-3.91,.54],[-3.13,-3.48,.71],[5.41,-4.82,.48],[17.31,-2.14,.85],[17.56,8.57,.79],[14.93,11.06,.77],[10.23,13.42,.51]])
  for(const [x,z,w] of [[-9.85,4.24,3.31],[-16.44,7.66,3.85],[8.6,8.35,3.4],[2.39,8.13,2.2],[11.81,-8.13,4.86]])trim(k,x,z,w)
  for(const p of [[-12.31,2.92],[-3.91,2.21],[9.63,1.34],[14.87,1.1],[4.29,4.71]])lamp(k,...p)
  flag(k,18.127,0,-5.21,3.846,1.76)
}
function strait(k){
  const {box,beam,tube,oval,roof,place}=k
  const road=-4.45,lo=-10.89,hi=5.61
  for(const x of [lo,hi]){
    model(k,1,x,0,road)
    for(const s of [-1,1]){
      const z=road+s*2.35
      box('#f4f3e7',x,4.57,z+.339,.673,6.97,.047)
      for(const h of [3.71,6.75,9.29])box('#b0b3b0',x,h-.155,road,.689,.106,4.17)
    }
  }
  for(const sign of [-1,1]){
    const z=road+sign*2.327
    box('#b7c1bd',-8.19,.124,z,45.983,.264,.149)
    box('#505c6b',-8.19,.423,z,45.983,.117,.067)
    for(let x=-30;x<15;x+=1.02)box('#ada391',x,.292,z,.064,.466,.083)
    for(const [a,b,base,end,bend] of [[-20.19,lo,.74,9.69,3.49],[lo,hi,9.69,9.69,6.85],[hi,14.39,9.69,.75,3.49]]){
      const count=Math.ceil((b-a)/.727)
      const point=i=>{
        const f=i/count
        return [a+f*(b-a),base+(end-base)*f-bend*4*f*(1-f),z]
      }
      for(let i=0;i<count;i++){
        const p=point(i)
        beam('#edf0db',p,point(i+1),.093,8)
        if(i>0)beam('#cfd6dd',[p[0],.21,z],p,.041)
      }
    }
    for(const x of [-20.19,14.39])box('#a9b5b7',x,.556,z,1.977,1.059,.921)
  }
  // The red and yellow brick bands of Sprogø lighthouse and the lantern gallery.
  place(8.81,0,4.815,-.27,()=>{
    const buff='#e9b873'
    tube('#7d8345',0,.262,0,2.335,.56,1.56,18)
    for(let i=0;i<10;i++)tube(i%2?buff:brick,0,.55+.335*i,0,1.027-.009*i,.341,1.018-.009*i,32)
    tube('#7d3928',0,3.81,0,1.072,.22,1.07,32)
    tube(ink,0,4.013,0,1.281,.153,1.285,32)
    tube('#4e8d86',0,4.27,0,.756,.52,.756,16)
    tube('#e6f4f6',0,5.07,0,.633,1.08,.633,16)
    for(let i=0;i<16;i++)place(0,0,0,i*TAU/16,()=>{
      beam(ink,[0,4.01,1.21],[0,4.466,1.21],.032)
      beam(ink,[0,4.462,1.21],[.463,4.462,1.118],.037)
      beam('#38574e',[0,4.53,.633],[.237,5.526,.581],.029)
      if(i%2===0)beam('#38574e',[0,5.526,.633],[.237,4.53,.581],.029)
      box('#6f3a29',0,3.61,.948,.152,.323,.162)
    })
    tube('#284b47',0,5.59,0,.759,.175,.759,16)
    tube('#367361',0,5.873,0,.749,.454,.187,16)
    oval(gold,0,6.181,0,.123)
    box('#e59459',2.08,.981,-.143,2.587,1.92,2.481)
    for(const y of [.34,.87,1.55])box(brick,2.08,y,-.143,2.602,.219,2.503)
    roof('#485663',2.08,2.42,-.143,2.78,1.03,2.78,.036,.99)
    for(const x of [1.525,2.63])facade(k,x,1.079,1.101,.531,.722)
    box('#375043',-.773,.58,1.416,3.06,1.104,1.24)
    roof('#bc4627',-.773,1.485,1.416,3.22,.732,1.45,.89,.038)
  })
  flag(k,5.567,0,3.19,3.51,1.73)
  for(const p of [[-15.91,8.138,-.18,'#d72c19',1.167],[-6.47,10.856,.34,'#fdb834',.989],[-4.461,-13.1,.69,'#3471ab',.892],[21.52,-9.873,-.65,'#de571c',.906]])skiff(k,...p)
  trees(k,[[-2.63,8.016,.674],[1.624,12.436,.477],[16.203,11.769,.583],[20.846,3.211,.687],[20.72,6.198,.659],[21.576,4.982,.645],[17.71,-2.861,.492],[12.88,12.447,.616],[4.904,5.655,.464]])
  for(let i=0;i<70;i++){
    const a=TAU*i/70
    if(a>3.751&&a<4.521)continue
    k.leaf(k.pick(['#968d7e','#888771','#b3ac8f']),9.5+14.662*cos(a),.089,4.04+11.348*sin(a),.342,.19,.227,a)
  }
}
function trelleborg(k){
  const {box,place,tube,leaf,roof,beam}=k
  // The present monument. Four groups of curved post footprints, with four yards.
  for(let sx of [-1,1])for(let sz of [-1,1]){
    for(let i=0;i<4;i++)place(sx*4.44,0,sz*4.44,i*PI/2,()=>{
      box('#91a83f',0,.024,2.426,3.54,.04,1.193)
      for(let j=-5;j<=5;j++)for(let s of [-1,1]){
        const curve=.657-.206*(j/5)**2
        box('#d7d0bc',j*.359,.088,2.426+s*curve,.257,.174,.165,j*.027*s)
        box('#a2a19a',j*.359,.069,2.426+s*(curve+.295),.132,.141,.13)
      }
      for(let s of [-1,1])for(let j of [-1,0,1])box('#ddd5be',s*1.777,.089,2.426+.228*j,.171,.172,.158)
    })
    for(let i=0;i<24;i++){
      const a=i/24*PI/2
      leaf(k.pick(['#657c29','#93b23a','#8eaa34']),sx*(19.5+i*.15)*sin(a),.145,sz*18.424*cos(a),.314,.28,.433,a)
    }
  }
  for(let i=0;i<180;i++){
    const a=TAU*i/180
    if(Math.min(Math.abs(sin(a)),Math.abs(cos(a)))<.114)continue
    for(const [w,r,h,col] of [[2.531,14.95,.31,'#598031'],[2.171,14.993,.625,'#78a042'],[1.547,14.984,.91,'#88af44'],[.92,15.01,1.073,'#adc157']]){
      box(col,r*sin(a),h*.5,r*cos(a),.599,h,w,a)
    }
    const p=1+k.rand()
    leaf(k.pick(['#9abc46','#83aa38','#83a531']),14.3*sin(a),.57,14.3*cos(a),.49,.182*p,.343,a)
  }
  for(let i=0;i<4;i++)place(0,0,0,i*PI/2,()=>{
    for(let s of [-1,1]){
      for(let j=0;j<7;j++){
        box(wood,s*1.644,.528,14.052+j*.321,.237,1.056,.272)
        box('#b48e5e',s*1.644,1.083,14.052+j*.321,.233,.056,.268)
      }
    }
  })
  // Bowed timber frame of the reconstructed longhouse outside the original rampart.
  place(-18.71,0,-8.44,-1.035,()=>{
    model(k,2)
    for(let i=-11;i<=11;i++){
      const step=i/11, w=1.693-.512*step**2
      const x=step*3.48
      for(let s of [-1,1]){
        box(i%3?'#89613a':'#916844',x,.786,s*(w-.24),.337,1.523,.174)
        if(i%2===0)beam('#5d3925',[x,.052,s*(w+.38)],[x,1.721,s*(w-.042)],.096)
      }
      roof(i%3?'#846043':'#74563d',x,2.039,0,.341,1.294,w*2.159,.994,.063)
      box('#6f4528',x,2.714,0,.404,.169,.346)
    }
    for(let s of [-1,1]){
      box('#2c271f',s*3.434,.662,0,.132,1.324,.864)
      for(let v of [-1,1])beam('#533625',[3.523*s,1.383,v*1.312],[s*3.515,2.972,-v*.22],.101)
    }
  })
  flag(k,-15.61,0,-3.18,3.68,1.99)
  for(const p of [[-21.22,-14.5,.87],[-19.45,-13.07,.75],[-13.43,-13.7,.74],[-12.28,-14.82,.64],[-20.67,4.55,.61],[-21.74,7.44,.88],[19.68,2.38,.69],[20.71,2.99,.64],[18.88,-9.41,.84],[18.88,-11.99,.98],[12.68,12.12,.54]])tree(k,...p)
  // Trace the crescent of former houses outside the bank.
  for(let j=0;j<10;j++)place(0,0,0,.163+j*.138,()=>{
    for(let s of [-1,1])for(let i=-4;i<=4;i++)box('#bcb7a1',s*(.55-.18*(i/4)**2),.067,19.02+i*.435,.157,.142,.239)
  })
}
function masonry(k,w,h,z,c1,c2,size=.172,amount=.27){
  const {box,rand}=k
  const rows=Math.floor(h/size),across=Math.floor(w/(size*2))
  for(let i=0;i<rows;i++){
    for(let j=0;j<across-1;j++){
      if(rand()>amount)continue
      const x=w*((j+.8+(i%2)*.416)/across-.5)
      box(rand()>.46?c1:c2,x,(i+.5)*size,z,size*1.944,size*.92,.038)
    }
  }
}
function windowGothic(k,x,y,z,w,h){
  arch(k,x,y,z,w,h,'#8e3f2a','#292d35',true)
  k.box('#ca8753',x,y+h*.477,z+.073,.053,h*.946,.049)
  k.box('#896451',x,y+h*.33,z+.071,w,.045,.055)
  k.box('#8a6752',x,y+h*.59,z+.071,w,.045,.055)
  k.box('#da9d6c',x,y-.031,z,w+.14,.119,.182)
}
function roskilde(k){
  const {box,tube,beam,place,roof,oval}=k
  const tile='#563c3a',grout='#d19c72',pit='#473330',green='#55887a'
  shadow(k,.7,-8.47,11.44,8.52)
  place(-5.1,0,-4.42,-.828,()=>{
    // Nave and buttresses. The exterior changes from medieval brick to copper-roofed chapels.
    box(brick,0,3.35,-7.42,5.55,6.7,14.94)
    roof(tile,0,7.736,-7.42,5.954,2.299,15.16,.035,.843)
    for(const s of [-1,1]){
      box('#a14a36',s*3.375,1.984,-7.66,1.839,3.964,13.711)
      roof('#715149',s*3.51,4.244,-7.66,2.133,1.503,13.93,.176,.915)
      place(s*2.811,0,-7.327,s*PI/2,()=>{
        for(let i=-3;i<=3;i++){
          const x=i*1.811
          windowGothic(k,x,4.83,0,.846,1.489)
          windowGothic(k,x,1.038,1.52,.994,2.66)
          const b=x+.815
          box('#b5593f',b,2.06,1.685,.317,4.147,.482)
          roof('#547e71',b,4.375,1.685,.44,.501,.558,.167,.238)
          box('#b95735',b,5.433,.034,.26,2.195,.336)
          beam('#d4926c',[b,4.02,1.733],[b,5.541,0],.139,5)
        }
        box('#cf815a',0,6.546,0,13.72,.133,.195)
        for(let j=-16;j<=16;j++)box('#dc9c74',.423*j,6.711,.045,.16,.162,.13)
      })
    }
    tube(brick,0,3.25,-14.271,2.75,6.51,2.75,16)
    tube(tile,0,7.68,-14.27,2.913,2.196,.248,16)
    for(let i=-3;i<=3;i++)place(0,0,-14.27,PI+i*.391,()=>windowGothic(k,0,1.449,2.682,.704,4.683))
    for(let s of [-1,1]){
      place(s*2.566,0,0,0,()=>{
        model(k,3)
        roof('#584548',0,8.991,0,3.412,1.45,3.51,.445,.434)
        box('#639586',0,8.331,0,3.443,.105,3.558)
        for(let i=0;i<4;i++)place(0,0,0,i*PI/2,()=>{
          for(let j=-4;j<=4;j++)beam('#786365',[j*.403,8.316,1.762],[j*.181,9.713,.76],.022)
          for(let j=-1;j<2;j++)box('#604137',j*.723,7.805,1.676,.379,.114,.101)
        })
        for(let i=1;i<10;i++){
          const r=.782-i*.0704
          tube('#644f4c',0,9.33+i*.71,0,r,.032,r,16)
        }
        for(let i=0;i<4;i++)place(0,0,0,i*PI/2,()=>{
          masonry(k,2.845,7.97,1.507,'#bc5634','#9d3e2d',.142,.25)
          box('#b8593a',1.318,3.295,1.54,.316,6.547,.477)
          roof(green,1.318,6.929,1.55,.385,.856,.566,.031,.13)
          box('#438e7c',1.318,6.44,1.536,.548,.123,.646)
          oval('#73ac95',1.318,7.44,1.55,.091)
          box('#d9a377',1.318,6.461,1.554,.347,.081,.529)
          for(let j=-1;j<2;j++)windowGothic(k,.71*j,6.869,1.627,.394,.907)
          for(let j=-1;j<2;j++)box('#efd6ac',.814*j,8.056,1.676,.457,.148,.096)
          for(let j=-1;j<2;j++)windowGothic(k,j*.686,2.194,1.539,.29,3.828)
          for(let j=-4;j<=4;j++)box(pit,.328*j,8.268,1.702,.116,.094,.084)
        })
        for(let i=0;i<8;i++){
          const a=i*PI/4
          beam('#747271',[.786*cos(a),9.324,.786*sin(a)],[.085*cos(a),16.46,.085*sin(a)],.027)
        }
        box('#cba558',0,17.381,0,.063,.906,.048)
        box('#d6ab5c',.241,17.512,0,.55,.177,.05,0,0,.055)
      })
    }
    // West portal and rose window.
    box('#aa472b',0,3.348,.781,2.738,6.704,1.547)
    roof('#b45632',0,7.401,.887,2.772,1.772,1.451,.01,.923)
    arch(k,0,.11,1.63,1.335,2.143,'#c5885c','#2c3435',true)
    for(let s of [-1,1]){
      box('#b96739',s*.893,.984,1.714,.235,2.022,.32)
      beam(green,[s*1.064,2.076,1.715],[0,2.87,1.715],.126)
      box('#7f552d',s*.231,.869,1.711,.089,1.361,.042)
    }
    windowGothic(k,0,3.061,1.581,1.063,2.704)
    tube(grout,0,6.182,1.561,.417,.168,.417,16,0,PI/2)
    tube('#364448',0,6.182,1.654,.315,.046,.315,16,0,PI/2)
    for(let i=0;i<6;i++)box(grout,0,6.182,1.681,.041,.655,.038,0,0,i*PI/6)
    // Crossing spire and distinctive individual chapel rooflines.
    tube(pit,0,9.006,-10.851,.684,1.571,.456,8)
    tube(tile,0,11.051,-10.851,.664,2.961,.067,8)
    oval(gold,0,12.559,-10.851,.143)
    for(let s of [-1,1]){
      place(s*4.422,0,-10.014,s*PI/2,()=>{
        box('#c59166',0,1.662,0,4.199,3.333,3.786)
        roof(green,0,4.131,0,4.627,1.692,4.023,.652,.075)
        for(let j=0;j<3;j++)windowGothic(k,(j-1)*1.219,.55,1.926,.75,2.383)
        for(let j=0;j<8;j++)box('#ebcf9e',0,.54+j*.331,1.929,4.266,.072,.062)
      })
      place(s*4.325,0,-4.121,0,()=>{
        tube('#b7623d',0,1.73,0,2.049,3.441,2.049,12)
        for(let i=0;i<12;i++)place(0,0,0,i*TAU/12,()=>windowGothic(k,0,.902,2.008,.415,2.226))
        tube('#7e5543',0,3.576,0,2.134,.25,2.134,12)
        oval(tile,0,3.681,0,2.088,1.988,2.088)
        oval(gold,0,5.653,0,.124)
      })
    }
  })
  street(k,-22.85,17.956,9)
  street(k,21.384,10.11,5,PI/2)
  street(k,-23.124,-11.692,2)
  for(const x of [-18.39,-14.16,-10.41,-5.7,-1.3,1.87])tree(k,x,-16.84+k.rand()*.79,.94)
  for(const p of [[-20.08,1.741],[-18.33,4.291,.78],[-17.18,7.671,.95],[-14.73,10.864,.79],[-11.408,10.729,.784],[-14.404,-9.348,.829],[16.647,-9.313,.881],[13.93,-10.61,.91],[18.773,8.677,.77],[15.809,11.938,.73],[11.637,14.38,.827]])tree(k,...p)
  for(let x of [-3.61,2.694,7.17,11.92])lamp(k,x,2.434)
  for(let x of [1.341,7.369]){hedge(k,x,3.58,4.46,.591);trim(k,x,4.18,4)}
}

function roundTower(k){
  const {box,beam,tube,oval,roof,place}=k
  // Trinitatis Kirke adjoins the tower on the far side of the street.
  place(5.166,0,-8.16,.386,()=>{
    const wall='#a85938',copper='#486e69'
    box(wall,0,2.699,0,15.46,5.398,5.955)
    roof(copper,0,6.693,0,15.89,2.756,6.349,.787,.047)
    box('#445a55',0,8.084,0,12.611,.118,.181)
    for(let s of [-1,1])place(0,0,0,s===1?0:PI,()=>{
      masonry(k,15.38,5.34,2.971,'#b4643f','#984627',.152,.289)
      for(let j=-4;j<=4;j++){
        const x=j*1.643
        windowGothic(k,x,.75,3.019,.981,3.583)
        box('#bd8051',x+.814,2.309,3.095,.297,4.605,.424)
        box('#e19456',x+.814,.232,3.127,.37,.467,.579)
        roof(copper,x+.814,4.846,3.129,.439,.493,.61,.88,.09)
        const z=2.478
        box(copper,x,5.998,z,.712,.86,.687)
        roof(copper,x,6.639,z,.852,.471,.803,.066,.949)
        facade(k,x,6.024,z+.34,.445,.501,'#bea47a')
      }
      for(let i=0;i<31;i++)beam('#355954',[(i-15)*.499,5.351,3.161],[(i-15)*.41,8.099,.028],.029)
    })
    tube('#4f827d',5.091,8.04,0,.605,1.81,.511,8)
    tube(copper,5.091,9.638,0,.696,1.66,.08,8)
    oval(gold,5.091,10.529,0,.111)
  })
  const x=-3.43,z=-4.677
  shadow(k,x,z,5.221,5.317)
  place(x,0,z,0,()=>{
    model(k,4)
    for(let i=0;i<12;i++){
      const a=i*TAU/12
      place(0,0,0,a,()=>{
        for(let side of [-1,1]){
          const u=side*.778
          box('#ab8c5c',u,4.793,3.002,.214,8.924,.164)
          box('#ddbc85',u,4.827,3.117,.151,8.912,.067)
        }
        // Paired arches following the incline of the spiral passage.
        for(let j=0;j<4;j++){
          let h=1.094+j*1.828+(i%6)*.228
          if(i===0&&j!==1||h>7.262)continue
          arch(k,0,h,3.049,.896,1.366,'#97714d','#947352',true)
          for(let d of [-1,1])arch(k,d*.212,h+.12,3.135,.257,.894,'#c9a478','#29404b')
          box('#765739',0,h-.049,3.062,1.135,.101,.287)
        }
        for(let j=-1;j<2;j++){
          const a0=j*.523
          for(let n=0;n<6;n++){
            const t=n*PI/6
            beam('#624539',[a0+.235*cos(t),8.797+.227*sin(t),3.12],[a0+.235*cos(t+PI/6),8.797+.227*sin(t+PI/6),3.12],.052)
          }
        }
        for(let j=0;j<13;j++){
          const radius=3.046,t=j*.652
          if(i!==0||j<5)box(j%3?'#ae9367':'#ceae79',.34*sin(t),.668+j*.622,radius,.293,.074,.044)
        }
      })
    }
    const a=canvas(288,564)
    a.fillStyle='#75522f';a.strokeStyle='#553319';a.lineWidth=7;a.textAlign='center'
    for(const [txt,y,font] of [['DOCTRINAM',71,43],['ET IVSTITIAM',128,35],['DIRIGE',193,54],['יהוה  IN',248,38],['♥',321,82],['♛',398,91],['16  C4  42',471,47]]){
      a.font='bold '+font+'px serif'
      a.strokeText(txt,144,y);a.fillStyle='#f8c654';a.fillText(txt,144,y)
    }
    k.panel(new T.MeshBasicMaterial({transparent:true,map:texture(a),alphaTest:.1}),0,6.69,3.193,1.63,3.788)
    arch(k,0,.09,3.154,1.39,2.44,'#846640','#242730')
    for(let j=0;j<13;j++){
      const a=j*PI/12
      box('#d7ba82',.824*cos(a),1.81+.815*sin(a),3.204,.166,.354,.191,0,0,a-PI/2)
    }
    for(let s of [-1,1])box('#cfb78c',.829*s,.871,3.168,.234,1.74,.312)
    // Wrought-iron gallery around the observatory.
    for(let j=0;j<48;j++)place(0,0,0,j*TAU/48,()=>{
      box(ink,0,10.417,3.214,.047,.856,.042)
      for(const y of [10.153,10.826])beam(ink,[0,y,3.214],[.42,y,3.186],.037)
      beam(ink,[0,10.153,3.214],[.42,10.816,3.186],.026)
      if(j%2===0)oval(gold,0,10.876,3.209,.057)
    })
    for(let i=0;i<12;i++)place(0,0,0,i*TAU/12,()=>{
      beam('#285554',[0,10.979,1.519],[0,11.685,1.214],.05)
      beam('#285554',[0,11.685,1.214],[0,12.149,0],.05)
      if(i%3===0)box('#2c3941',0,10.451,1.447,.441,.601,.063)
    })
    for(let d of [-1,1])beam('#1d4b52',[d*.255,10.989,1.517],[d*.255,12.086,.16],.059)
  })
  flag(k,-5.653,9.994,-4.437,2.982,1.743)
  street(k,-22.735,17.684,9)
  street(k,-24.86,-8.216,3)
  street(k,-17.02,-15.941,5)
  street(k,22.276,12.516,6,PI/2)
  for(const p of [[-20.42,-3.417],[-17.18,-3.816],[-8.542,-6.95],[-10.174,-8.352],[-19.71,7.867],[-18.26,9.313],[17.114,-7.511],[18.442,-10.567],[14.109,12.146]])tree(k,...p,.713)
  for(let x of [-10.31,-5.778,2.489,8.268])lamp(k,x,12.258)
  for(let x of [-17.32,-12.912,2.016,6.219])lamp(k,x,-.89)
  for(let x of [-11.91,-3.66,6.22])trim(k,x,13.191,5.5)
}

function mon(k){
  const {box,beam,leaf,oval,place,rand,pick,roof,tube}=k
  const chalk=['#fff5dc','#f9e9d8','#e7e0ca','#f5eede','#d8ccbb']
  const calcit=['#e6d4ba','#c8b394','#a89d94','#7e736d','#a69b84','#e8dece','#fbf1db']
  // Weathered flutes and flint seams. Reuse the SolidCraft strata at individual scales.
  for(let i=-16;i<=16;i++){
    const x=i*1.581
    const slot=x>-.25&&x<5.53
    const z=-9.22+1.23*sin(i*.655)+.649*cos(i*1.177)-(slot?4.7:0)
    const h=7.21+.811*cos(i*.87)+1.08*sin(i*1.461)+rand()*.927
    const w=1.19+rand()*.29, d=1.381+rand()*.25
    model(k,5,x,0,z,w,h/6.7,d,i*.82)
    box('#e9e3ce',x,3.126,z-2.565,1.695,6.259,5.13)
    box('#6e9a34',x,6.31,z-3.206,1.742,.253,5.033)
    for(let j=0;j<7;j++){
      const a=j*PI/6-PI/2
      const xx=x+w*1.302*sin(a), zz=z+d*1.319*cos(a)
      const lh=h*(.51+rand()*.341)
      k.tube(pick(chalk),xx,lh*.5,zz,.301+rand()*.23,lh,.061+rand()*.211,7)
      leaf(pick(['#688c2c','#a0b438','#7ba238']),xx,h-.19,zz-.315,.377,.317,.36)
    }
    for(let j=0;j<31;j++){
      const s=rand()**3*.353+.063
      leaf(pick(calcit),x+(rand()-.5)*2.65,s*.342,z+(slot?1.86:2.73)+rand()*.897,s*1.234,s,s*.91,rand()*TAU)
    }
    tree(k,x,z-.587,.586+rand()*.438,h-.139)
    if(i%2===0)tree(k,x+.828,z-2.871,1.107,6.39)
  }
  for(let x=-24;x<=24;x+=2.17)tree(k,x,-18.244,.961+rand()*.615,1.585)
  // The actual 497 steps are compressed into four sloping sections with landings.
  const path=[[2.45,.06,-4.88],[3.77,1.671,-6.653],[1.457,3.213,-8.011],[3.643,4.695,-9.873],[1.551,6.58,-11.684]]
  for(let i=1;i<path.length;i++){
    const [x,y,z]=path[i-1],[u,v,w]=path[i]
    const len=Math.hypot(u-x,w-z)
    place(x,y,z,Math.atan2(u-x,w-z),()=>{
      box('#795230',0,.01,0,1.298,.162,1.134)
      for(let j=0;j<12;j++){
        box('#ad8154',0,(v-y)*j/12,len*j/12,1.097,.102,len/11)
        if(j%3===0)for(let s of [-1,1])box('#6f4628',s*.477,(v-y)*j/12+.227,len*j/12,.084,.625,.081)
      }
      for(let s of [-1,1]){
        beam(wood,[s*.496,.546,0],[s*.496,v-y+.546,len],.056)
        beam('#6e4a31',[s*.496,-.083,0],[s*.496,v-y-.083,len],.113)
      }
    })
  }
  const rocks=[[1,1,-7.65,4.87],[3.364,1.653,-8.85,4.26],[1.548,2.073,-10.07,5.76],[4.342,2.686,-11.14,6.44],[2.133,3.115,-12.14,6.66]]
  for(const [x,y,z,h] of rocks)leaf('#577839',x,y-.831,z,1.918,h*.5,1.763)
  for(const [x,z,r] of [[-19.96,-2.61,1.313],[-17.77,-2.979,.866],[19.71,-2.765,1.43],[14.54,-5.474,.775],[5.843,-4.128,.51]])leaf('#5b7f38',x,.207,z,r,r*.999,r*.925)
  for(let i=0;i<623;i++){
    const x=rand()*50-25
    const z=x<-14?6.981:x<-6?7.465:x<8?10.414:x<18?6.989:5.601
    const s=.044+rand()**3*.186
    leaf(pick(calcit),x,.024,z+rand()*.956,s*1.431,s*.67,s,rand()*TAU)
  }
  // Enlarged fossil on the beach, with five pale rays on a domed test.
  place(14.913,0,5.915,.373,()=>{
    oval('#795844',0,.077,0,.941,.69,.916)
    oval('#b4956f',0,.162,0,.911,.69,.886)
    for(let i=0;i<5;i++)place(0,0,0,i*TAU/5,()=>{
      for(let j=1;j<=7;j++){
        const a=j*.173
        oval(milk,0,.161+.698*cos(a),.894*sin(a),.079,.054,.091,0,a)
      }
    })
    for(let j=0;j<28;j++){
      const a=j*.219
      leaf(pick(calcit),1.25*cos(a),.055,1.09*sin(a),.211,.107,.173,a)
    }
  })
  for(let j=0;j<3;j++){
    const x=-12.181+4.25*j,z=14.75-1.09*j
    place(x,0,z,.356,()=>{
      oval('#155a72',0,.01,0,1.973,.038,.721)
      oval('#f5e4ce',0,.139,0,1.886,.413,.682)
      oval(j%2?'#b93223':'#1c5f9e',0,.319,0,1.768,.227,.645)
      tube(wood,.278,2.013,0,.046,3.613)
      roof(milk,-.455,2.013,0,1.313,2.777,.064,.019,.96)
      roof('#efce89',.735,1.691,0,.76,1.999,.064,.01,1)
      box('#d41731',.051,3.657,0,.469,.246,.057)
    },.736+j*.143)
  }
  skiff(k,13.441,13.594,-.51,'#e69719',1.117)
}
function hammer(k){
  const {box,place,leaf,rand,pick,tube}=k
  const fieldstone=['#a4886b','#776756','#996f4d','#c9ad8b','#c4a683','#ceb995','#b19875','#b9ac92']
  function wall(x,z,u,v,h=1.347,d=.672){
    const l=Math.hypot(u-x,v-z)
    place((x+u)*.5,0,(z+v)*.5,Math.atan2(z-v,u-x),()=>{
      const count=Math.ceil(l/.49)
      for(let i=0;i<count;i++){
        const a=(i+.5)*l/count-l/2,height=h*(.894+rand()*.22+.14*sin(i*.535))
        box('#988064',a,height*.5,0,l/count+.046,height,d)
        for(let j=0;j<height/.232;j++){
          box(pick(fieldstone),a+(j%2)*.154,.1+j*.231,0,l/count*.929,.218,d+.026+rand()*.145)
        }
        if(rand()<.38)leaf('#889332',a,height+.032,0,.272,.103,.288,i)
      }
    })
  }
  function curtain(points,h,d){for(let i=1;i<points.length;i++)wall(...points[i-1],...points[i],h,d)}
  model(k,6,-2.674,0,-5.781)
  shadow(k,-2.65,-5.841,4.99,4.335)
  place(-2.674,0,-5.781,0,()=>{
    for(let i=0;i<4;i++)place(0,0,0,i*PI/2,()=>{
      const w=i%2?4.756:5.559,z=i%2?2.798:2.39
      for(let j=0;j<14;j++){
        const step=w/10
        for(let b=0;b<10;b++){
          let x=(b-4.55+(j%2)*.272)*step
          if(!i&&Math.abs(x)<.943&&j<7)continue
          box(pick(fieldstone),x,.15+.295*j,z,.927*step,.291,.071+rand()*.116)
        }
      }
      place(0,4.18,0,0,()=>masonry(k,w,3.786,z,'#973d24','#b45636',.139,.495))
      for(let j=0;j<10;j++)box('#904329',w*((j+.5)/10-.5),7.889,z-.193,w*.119,.112+rand()*.395,.492)
      for(const row of [1.667,3.22,5.531,7.049]){
        for(let j=-1;j<2;j++){
          if((row<2&&j===0)||row===5.531&&j===-1)continue
          const x=j*1.491+.127
          box(row<4?'#6c4d34':'#782f21',x,row,z+.076,.522,.891,.091)
          box('#2c2622',x,row,z+.128,.366,.711,.074)
          box(row<4?'#d3b99a':'#ae623d',x,row-.397,z+.146,.462,.093,.122)
        }
      }
    })
    arch(k,0,.071,2.506,1.229,2.116,'#75533c','#262728')
  })
  curtain([[-5.33,-7.769],[-5.09,-12.397],[-14.248,-12.691],[-14.276,-3.334],[-5.45,-3.901]],2.42,.746)
  wall(-14.069,-7.691,-5.273,-7.726,1.89)
  wall(-9.937,-12.489,-9.96,-7.724,1.294)
  wall(-11.49,-7.761,-11.242,-4.009,1.202)
  wall(-7.988,-7.61,-7.771,-4.094,.891)
  for(let i=0;i<4;i++){
    const z=-11.686+i*1.935
    box('#a99376',-13.948,1.327,z,.79,2.65,.712)
    box('#bca085',-13.948,2.701,z,.951,.213,.873)
  }
  curtain([[-17.784,9.239],[-18.596,-.119],[-17.837,-13.457],[-6.038,-14.634],[7.267,-12.771],[17.602,-6.261]],1.136)
  curtain([[17.622,-2.377],[17.263,8.35],[13.336,13.244],[-9.136,13.442],[-17.719,9.111]],.976)
  curtain([[6.289,-7.147],[2.423,-8.886],[1.269,-4.393],[6.06,-3.484],[6.289,-7.147]],1.458)
  for(const [x,z,r] of [[-17.962,-12.512,1.317],[-15.103,11.169,1.293],[15.682,9.865,1.689],[6.7,-10.982,1.251]]){
    tube('#816851',x,.12,z,r,.233,r,18)
    for(let i=0;i<18;i++)place(x,0,z,i*TAU/18,()=>{
      for(let j=0;j<(i%4?7:6);j++)box(pick(fieldstone),0,.136+j*.274,r,.42*r,.282,.431)
    })
  }
  for(let i=0;i<16;i++){
    const x=16.09+i*.461
    for(const s of [-1,1]){
      box('#8d7057',x,.199,-4.15+s*1.642,.481,.442,.361)
      box(stone,x,.456,-4.15+s*1.642,.438,.137,.427)
    }
  }
  flag(k,-6.86,0,-11.541,6.131,2.719)
  for(let i=0;i<96;i++){
    const along=i<48
    const x=along?-20.106+rand()*1.732:i*.729-52.362
    const z=along?i*.489-13.181:-15.254+rand()*1.067
    const r=rand()*.664+.389
    leaf(pick(['#5f6361','#8c8774','#90877d','#aaa79a']),x,-.052,z,r*1.266,r*1.289,r*1.231,i)
  }
  trees(k,[[19.78,-8.061],[17.71,-10.515],[14.048,-11.855],[11.339,-13.81],[19.781,2.491],[20.995,6.833],[19.28,7.927],[18.226,10.715],[11.38,15.657,.772],[-4.291,15.673,.625]])
  for(const p of [[-12.039,3.68,2.934],[1.787,12.328,4.611],[7.11,-8.645,2.261],[12.879,7.738,2.762]])flowers(k,p[0],p[1],p[2],.619,26)
}
export function drawOest(k,id){
  const n=id-10
  const scene=[hca,strait,trelleborg,roskilde,roundTower,mon,hammer][n]
  scene(k)
  for(const p of oestData[n].pads)if(p[2])terrace(k,p)
}
