import * as T from 'three'
import {PI,TAU,sin,cos,random,canvas,texture,stone,teal,ink,milk,red,gold} from './kit.js'

// Recesses, stone joints and window frames share a painted facade. Cornices,
// pilasters, dormers and parapets stand out from it and cast real shadows.
function facade(k,n,rows,hue,palace){
  const key=[n,rows,hue,palace].join(':')
  if(k.cache[key])return k.cache[key]
  let w=palace?96:48, h=1.5*w, W=n*w,H=h*rows,ctx=canvas(W,H),r=random(n*67+301)
  ctx.scale(w/100,w/100)
  function rect(c,x,y,width,height){ctx.fillStyle=c;ctx.fillRect(x,y,width,height)}
  function arch(c,x,y,width,height,a){
    ctx.fillStyle=c;ctx.beginPath()
    ctx.roundRect(x,y,width,height,[a,a,0,0]);ctx.fill()
  }
  rect(hue,0,0,n*100,rows*150)
  for(let j=0;j<rows*9;j++)for(let i=-1;i<n*2;i++){
    const a=palace?(j>17?.225:.123):.03
    rect(r()>.58?'rgba(255,244,215,'+r()*a*2+')':'rgba(55,28,21,'+r()*a+')',i*50+j%2*25,j*150/9,49,15.7)
    if(palace)rect('#271a1619',i*50+j%2*25,j*150/9+15.7,50,1)
  }
  for(let j=0;j<rows;j++){
    const main=palace&&j===rows-2
    for(let i=0;i<n;i++){
      ctx.save();ctx.translate(i*100,j*150)
      const y=main?25:22, win=main?103:(j===0&&palace?79:95), a=palace&&j===rows-1?20:main?17:2
      arch('#271a1938',17,y-5,69,win+17,a+3)
      arch(palace?'#dbc6a0':'#ffefd2',18,y-5,62,win+10,a)
      arch('#50463c',23,y,52,win,a)
      arch(['#273846','#344250','#435266','#263949','#3a4b56'][Math.floor(r()*5)],26,y+4,46,win-6,a)
      arch('#8cc1de5c',26,y+5,45,win*.36,a-1)
      if(r()<.1)rect('#ffbd617e',27,y+win*.36,44,win*.61)
      for(let f=1;f<(palace?4:2);f++)rect('#fff9ec',25+f*48/(palace?4:2)-1.5,y+5,2.55,win-6)
      for(let f=1;f<4;f++)rect('#fffaed',25,y+win*f/4,48,f===2?4:2.55)
      rect('#392f32a3',14,y+win+7,70,6);rect('#fff1ce',13,y+win+3,72,5)
      if(main){
        arch('#665346',14,0,72,35,32);arch(hue,21,6,58,27,25);arch('#e4d7b6',23,20,54,23,16);rect('#ead7ad',44,7,12,17)
      }else if(palace){
        rect('#38271b63',15,y-7,69,6);rect('#ebd5af',13,y-12,72,6)
      }
      ctx.restore()
    }
    const grad=ctx.createLinearGradient(0,j*150,0,j*150+32)
    grad.addColorStop(0,'#1f263962');grad.addColorStop(1,'#1f263900')
    rect(grad,0,150*j,n*100,32)
  }
  const shade=ctx.createLinearGradient(0,rows*150-55,0,rows*150)
  shade.addColorStop(0,'#29170c00');shade.addColorStop(1,'#36242388')
  rect(shade,0,rows*150-55,n*100,55)
  return k.cache[key]=new T.MeshLambertMaterial({map:texture(ctx)})
}
export function flag(k,x,y,z,h=3.9,w=1.95){
  k.tube('#fdf4d5',x,y+h/2,z,.05,h,.036,10)
  k.oval(gold,x,y+h+.035,z,.103)
  k.tube('#857964',x,y+.22,z,.13,.44,.105)
  k.flags.push({x,y:y+h-.1,z,w})
}
export function wing(k,x,z,w,d,height,n,rows,hue,metal,ry=0,mode=1,roofH=1.8){
  const {box,roof,place,panel,tube,rand}=k
  const pro=mode>=2,trim=pro?'#e4d3b2':'#f7e3c4',h=height
  place(x,0,z,ry,()=>{
    box(hue,0,h/2,0,w,h,d)
    box('#827563',0,.12,0,w+.18,.24,d+.18)
    box(trim,0,h+.016,0,w+.26,.16,d+.26)
    box('#63574e',0,h-.13,0,w+.13,.09,d+.13)
    for(let side=0;side<4;side++){
      const W=side%2?d:w,D=side%2?w:d,N=side%2?Math.max(2,Math.round(n*d/w)):n
      place(0,0,0,side*PI/2,()=>{
        panel(facade(k,N,rows,hue,pro),0,h/2,D*.5+.016,W,h)
        if(pro){
          for(let j=1;j<rows;j++)box(j===1?trim:'#c9b797',0,h*j/rows,D/2+.03,W+.1,j===1?.12:.057,.15)
          for(let i=0;i<=N;i++)if(i<1||i>N-1||mode===3&&i>=N*.28&&i<=N*.72||mode===2&&(i===4||i===N-4)){
            const a=(i/N-.5)*(W-.19)
            box('#cbbca2',a,h*.635,D/2+.05,.17,h*.66,.23)
            box(trim,a,h-.32,D/2+.09,.26,.24,.27)
            box(trim,a,h*.32,D/2+.09,.27,.12,.27)
          }
        }
        if(!roofH||side%2)return
        const count=pro?Math.max(2,Math.floor(N*.87)):Math.floor(N*.6)
        for(let i=0;i<count;i++){
          const a=((i+.5)/count-.5)*(W-.8),b=D/2-.14
          const dw=pro?.42:.39
          box(metal,a,h+.37,b-.2,dw,.59,.65)
          box(trim,a,h+.36,b+.141,dw*.73,.37,.036)
          box('#223747',a,h+.36,b+.166,dw*.56,.31,.03)
          if(pro)tube(metal,a,h+.592,b-.248,dw*.58,.724,dw*.58,10,0,PI/2);else roof(metal,a,h+.7,b-.13,dw+.14,.26,.88,.06,.91)
        }
      })
    }
    if(!roofH)return
    const mansard=mode===2,cut=Math.max(.08,1-d/w)
    if(mansard){
      roof(metal,0,h+.53,0,w+.28,.97,d+.28,.97,.74)
      roof(metal,0,h+1+(roofH-1)/2,0,w*.97,roofH-1,d*.74,cut,.065)
      box('#87a49a',0,h+.99,0,w*.97+.08,.075,d*.74+.14)
      for(let i=1;i<Math.floor(w*1.95);i++){
        const a=(i/(Math.floor(w*1.95))-.5)*(w*.96)
        for(let s of [-1,1])k.beam('#335355',[a,h+.96,s*d*.37],[a*cut/.96,h+roofH,s*d*.034],.02,4)
      }
    }else roof(metal,0,h+roofH*.5+.05,0,w+.24,roofH,d+.24,cut,.055)
    box(metal,0,h+roofH+.04,0,w*cut+.17,.115,.22)
    const chimneys=mode===0?0:Math.max(1,Math.floor(w/4.35))
    for(let i=0;i<chimneys;i++){
      const a=((i+.5)/chimneys-.5)*w*cut
      box(pro?'#b4a28a':hue,a,h+roofH+.08,-.28,.45,.87,.41)
      box('#766359',a,h+roofH+.54,-.28,.55,.13,.52)
    }
  })
}
function archway(k,x,z,y,w,h,ang=0){
  const {box,tube,place,oval}=k
  place(x,y,z,ang,()=>{
    const r=w/2,u=h-r
    for(let i=0;i<2;i++){
      const c=i?'#211e20':'#d9c7a6',a=i?r:r+.18,b=i?.13:.055
      tube(c,0,u,b,a,.18,a,22,0,PI/2)
      box(c,0,u/2,b,2*a,u,.18)
    }
    for(let s of [-1,1]){
      box('#ecd9b1',s*(r+.18),u/2,.12,.21,u,.33)
      box('#ffefce',s*(r+.18),u,.15,.37,.17,.43)
      box('#af9874',s*(r+.18),.17,.15,.37,.34,.43)
    }
    for(let j=0;j<=10;j++){
      const a=PI*j/10
      box(j===5?'#ffebbf':'#c6af8a',cos(a)*(r+.118),u+sin(a)*(r+.118),.19,j===5?.4:.24,r*.26,.16,0,0,a)
    }
  })
}
function urn(k,x,y,z,s=1,col='#786858'){
  k.place(x,y,z,0,()=>{
    k.box(col,0,.053,0,.242,.11,.24)
    k.tube(col,0,.162,0,.07,.131,.121)
    k.oval(col,0,.263,0,.142,.135,.142)
    k.tube(col,0,.358,0,.151,.069,.113)
    k.oval(col,0,.45,0,.055,.091,.055)
  },s)
}
function belfry(k,spire,x,z){
  const {box,oval,place,tube,add,beam}=k
  const brown='#654742',edge='#473239',vein='#a17661'
  place(x,0,z,0,()=>{
    // The stone shaft below the copper-clad lookout.
    box('#857868',0,3.54,0,3.32,7.08,3.26)
    for(let i=0;i<4;i++)place(0,0,0,i*PI/2,()=>{
      for(let j=0;j<11;j++)box('#b2a08a',j*.305-1.525,6.91,1.658,.175,.19,.207)
    })
    for(let [y,w,h,c] of [[6.94,3.59,.18,'#77695b'],[7.06,3.68,.105,stone],[7.21,3.41,.2,teal],[7.35,3.11,.16,brown],[7.51,2.84,.151,vein],[7.69,2.59,.16,edge],[9.78,2.63,.18,brown],[9.964,2.78,.17,edge],[10.082,2.88,.085,vein]]){
      box(c,0,y,0,w,h,w)
    }
    for(let i=0;i<4;i++)place(0,0,0,i*PI/2,()=>{
      for(let s of [-1,1]){
        box(brown,s*.782,8.743,1.022,.758,2.004,.34)
        for(let q of [.663,.983]){
          box('#835b50',s*q,8.786,1.217,.207,1.96,.144)
          for(let j=0;j<10;j++)box('#614645',s*q,7.914+j*.165,1.292,.207,.023,.02)
          box(vein,s*q,9.52,1.23,.247,.118,.165)
        }
        box('#ba8e70',s*.412,8.504,1.204,.079,1.49,.157)
      }
      box(brown,0,9.58,1.03,1.1,.37,.31)
      box(edge,0,7.89,1.02,1.12,.243,.31)
      for(let j=0;j<=12;j++){
        const a=PI*j/12
        box('#af7c67',cos(a)*.429,9.023+sin(a)*.429,1.233,.148,.14,.164,0,0,a)
      }
      for(let j=0;j<5;j++)box(teal,.142*j-.284,8.094,1.132,.033,.325,.043)
      box('#83beae',0,8.257,1.12,.794,.062,.093)
      oval('#493837',1.18,7.745,1.18,.139)
      urn(k,.944,10.06,.944,.926,edge)
      for(let j=-1;j<2;j++){
        const a=j*PI/6
        beam(vein,[sin(a)*1.003,10.653,cos(a)*1.003],[sin(a)*.966,11.169,cos(a)*.966],.027,6)
        beam(vein,[sin(a)*.966,11.169,cos(a)*.966],[sin(a)*.669,11.695,cos(a)*.669],.027,6)
      }
      tube('#88655a',0,11.082,.998,.219,.138,.219,16,0,PI/2)
      tube('#291e28',0,11.082,1.074,.136,.04,.136,16,0,PI/2)
    })
    const model=spire.clone()
    model.position.y=10.12;model.scale.set(10.24,12.88,10.24)
    model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}})
    add(model)
    for(let i=0;i<8;i++){
      const a=TAU*i/8
      oval('#ffbe3a',cos(a)*.416,13.665,sin(a)*.416,.119,.149,.119)
      oval('#9eceae',cos(a)*.412,14.286,sin(a)*.412,.058)
    }
    box('#428978',0,15.61,0,.055,.693,.055)
    box('#8acbaf',0,15.79,0,.373,.063,.071)
    box('#62a795',.289,15.619,0,.511,.178,.044,0,0,-.183)
    oval(gold,0,15.949,0,.058)
  })
}
// The two slightly convex ends of the facade on Slotspladsen.
function bowFront(k,x){
  const {box,panel,tube,place,roof}=k
  const h=4.72,base='#958773'
  for(let i=-2;i<=2;i++){
    const a=i*.146
    const xx=x+Math.sin(a)*7
    const z=-3.568-7*(1-Math.cos(a))
    place(xx,0,z,a,()=>{
      box(base,0,h*.5,-.495,1.048,h,.98)
      panel(facade(k,1,3,base,true),0,h*.5,0,1.027,h)
      for(let [y,w,c] of [[.186,.22,'#625654'],[1.57,.14,'#5e5045'],[1.69,.06,'#d0baa1'],[4.54,.12,'#665846'],[4.69,.16,'#c7b598']])box(c,0,y,0,1.05,w,.21)
      box('#b2a390',.492,3.13,.052,.109,2.81,.18)
      box('#cbb9a3',.492,4.384,.081,.172,.12,.194)
      box('#6a6051',0,4.886,.059,1.08,.079,.12)
      for(let j=0;j<5;j++)tube('#847666',-.42+.21*j,4.81,.054,.038,.16)
      if(Math.abs(i)===2)urn(k,i*.16,4.91,.068,.89)
    })
  }
  box('#6c695b',x,4.729,-4.312,3.19,.082,1.34)
  k.base.tube('#8e816f',x,4.924,-3.808,1.244,.363,1.201,24)
  roof('#466567',x,5.495,-5.347,5.19,1.464,2.18,.632,.15)
}

export function christiansborg(k,spire){
  const {box,tube,oval,roof,place}=k
  const wall='#948675',metal='#435c5d'
  wing(k,0,-6.43,23.8,4.5,4.72,23,3,wall,metal,0,2,2.05)
  for(let s of [-1,1]){
    wing(k,9.72*s,-14.08,11.1,4.35,4.7,12,3,wall,metal,PI/2,2,2)
    wing(k,11.12*s,-21.5,6.1,2.5,2.35,7,2,'#e1cba5',teal,PI/2)
    wing(k,s*14.64,-6.45,5.46,3,2.53,7,2,'#c7b497','#506262',0,1,.95)
    archway(k,s*14.5,-4.95,0,1.26,1.99)
    for(let j=0;j<2;j++)box('#b0a18a',s*(10.05+j*.55),2.44,-4.15,.22,4.56,.31)
    flag(k,s*2.35,0,-3.18,3.35,1.76)
    box(red,s*1.66,2.85,-3.86,.57,2.08,.08)
    box('#fffaf0',s*1.66,2.85,-3.807,.118,2.08,.05)
    box('#fffaf0',s*1.66,3.18,-3.805,.57,.14,.05)
  }
  belfry(k,spire,0,-7.76)
  box('#9c8c78',0,2.38,-4.09,2.95,4.75,.52)
  archway(k,0,-3.77,0,1.57,2.48)
  for(let i=-1;i<=1;i++)archway(k,i*.78,-3.78,2.85,.38,1.05)
  for(let s of [-1,1]){urn(k,s*1.14,3.01,-3.46);tube(stone,s*1.228,1.24,-3.605,.146,2.42,.142,12)}
  for(let i=0;i<7;i++)tube('#b7a481',i*.36-1.08,2.84,-3.44,.05,.38)
  box(stone,0,2.65,-3.72,2.64,.15,.94)
  box(stone,0,3,-3.43,2.67,.11,.13)
  for(let i=0;i<15;i++){const a=i*PI/14;box('#b29e88',cos(a)*1.37,4.32+sin(a)*.691,-3.61,.21,.313,.32,0,0,a)}
  tube('#80613c',0,4.63,-3.37,.33,.13,.33,18,0,PI/2)
  oval(gold,0,4.63,-3.28,.16,.23,.09)
  for(const x of [-8.45,8.45])bowFront(k,x)
  // Slotskirken
  place(20.3,0,-7.2,0,()=>{
    box('#fae7bc',0,2.06,0,6.2,4.12,8.6)
    box(stone,0,4.11,0,6.47,.27,8.9)
    roof('#527d78',0,4.57,0,6.56,.73,8.94,.55,.75)
    tube(stone,0,5,0,2.4,.85,2.4,32)
    oval('#536768',0,5.31,0,2.46,1.32,2.46)
    for(let i of [-1.95,-.68,.68,1.95]){
      tube('#ffefd1',i,1.56,5.13,.205,3.11,.18)
      box(milk,i,3.04,5.13,.55,.23,.53)
    }
    archway(k,0,4.3,0,1.4,2.51)
    box(stone,0,3.32,4.99,4.99,.52,1.68)
    roof('#fff0cd',0,4.06,4.98,5.1,1,1.77,.01,.98)
    for(let i=0;i<3;i++)box('#c5b699',0,.12*i,5.54-i*.32,5.35,.2,1.67)
  })
}

export function amalienborg(k){
  const {box,place,tube,oval,roof,beam}=k
  const copper='#53a093',hue='#debf95',tile='#39414c'
  for(let sx of [-1,1])for(let sz of [-1,1]){
    let a=Math.atan2(-sx,-sz)
    const h=sz<0?4.06:3.58
    place(sx*11.74,0,sz*11.74,a,()=>{
      wing(k,0,0,11.88,4.56,h,11,3,hue,tile,0,3,1.92)
      // The central three bays are recessed behind paired columns. Each
      // tall window has an arched head and a short wrought iron balcony.
      const face=2.49
      box('#d7bb93',0,h*.5,2.369,4.331,h,.24)
      for(let j=-1;j<=1;j++){
        const x=j*1.229
        const pane=(y,w,u,c,metal)=>{
          tube(c,x,y+u,face+.046,w*.5,.087,w*.5,16,0,PI/2)
          box(c,x,y+u*.5,face+.048,w,u,.087)
          tube(metal,x,y+u,face+.102,w*.403,.043,w*.403,16,0,PI/2)
          box(metal,x,y+u*.5,face+.102,w*.808,u,.043)
        }
        pane(.07,h*.202,h*.249,milk,j===0?'#ab591e':'#8c4b26')
        pane(h*.401,h*.199,h*.332,milk,'#658099')
        box(stone,x,h*.336,face+.178,1.257,.161,.55)
        box(stone,x,h*.922,face+.073,.168,.126,.126)
        for(let l=-1;l<=1;l++)box(milk,x+l*.148,h*.606,face+.132,.031,h*.382,.038)
        for(let l=0;l<6;l++)box(milk,x,h*(.42+.061*l),face+.146,.606,.022,.021)
        for(let l=-3;l<=3;l++)box(ink,x+l*.118,h*.403,face+.356,.028,.253,.03)
        box(ink,x,h*.433,face+.358,.755,.028,.03)
      }
      for(let i of [-1,1])for(let j of [.499,.743,1.896]){
        tube('#f2dcbc',i*j,h*.669,2.746,.11,h*.61,.095)
        box(stone,i*j,h-.195,2.746,.238,.179,.291)
        box(milk,i*j,h*.385,2.746,.266,.241,.287)
      }
      for(let i=-5;i<=5;i++){
        box('#b89b72',i*1.097,h+.202,2.288,.191,.411,.182)
        if(i%2)urn(k,i*1.097,h+.379,2.287,1.025,'#6d6251')
      }
      for(let j=-36;j<=36;j++)tube('#a48b6a',j*.159,h+.2,2.316,.034,.32)
      box(stone,0,h+.39,2.289,11.774,.093,.132)
      box(milk,0,h,2.694,4.425,.209,.676)
      box(stone,0,h+.29,2.698,4.384,.451,.599)
      for(let j of [-1,1]){
        k.beam('#d8ba91',[j*.197,h+1.106,2.891],[j*.933,h+.517,2.89],.153)
        oval('#a9916c',j*.787,h+.641,2.889,.177)
        urn(k,2*j,h+.472,2.633,.84)
      }
      oval('#d7c1a0',0,h+.9,2.886,.493,.564,.174)
      oval('#725a42',0,h+.902,3.019,.348,.425,.078)
      oval(gold,0,h+.931,3.071,.223,.315,.063)
      urn(k,0,h+1.37,2.791,.713,gold)
      if(sz===-1)flag(k,11.74*sx,h+1.85,sz*11.74,2.97,1.84)

    })
    for(let i of [0,1]){
      const x=sx*(i?14.97:4.973),z=sz*(i?4.973:14.97)
      place(x,0,z,Math.atan2(i?-sx:0,i?0:-sz),()=>{
        wing(k,0,0,5.1,3.33,2.67,5,2,'#dabb95',tile,0,1,1)
        archway(k,0,1.76,0,1.08,1.56)
        for(let s of [-1,1])oval('#b49c79',s*1.93,2.97,1.59,.097,.22,.11)
      })
    }
    if(sz<0&&sx>0)k.base.tube('#655e50',12.22,4.06,-7.874,1.391,.864,1.3,16)
  }
  for(const [x,z] of [[-13.44,-4.42],[13.44,4.42]])k.base.tube('#6e6759',x,2.938,z,1.344,1.21,1.307,16)
  for(let s of [-1,1]){
    for(let t of [-1,1])place(s*7.37,0,t*10.99,s>0?-.63:.63,()=>{
      box('#68141a',0,.12,0,.91,.24,.82)
      box('#c81625',0,1.027,0,.821,1.83,.744)
      box('#4f1d22',0,.928,.38,.561,1.65,.038)
      box(milk,0,1.95,0,.89,.074,.803)
      roof('#ee2233',0,2.27,0,1.061,.618,.952,.03,.69)
      tube(gold,0,2.198,.476,.133,.067,.135,9,0,PI/2)
      for(let x of [-.35,.35])box(milk,x,1,.393,.049,1.82,.044)
    },.73)
  }
  // The colonnade and the vista up Frederiksgade towards the Marble Church.
  for(let s of [-1,1])for(let i=-3;i<=3;i++){
    tube(stone,i*.735,1.28,14.95+s*.7,.112,2.55,.09)
    box(milk,i*.735,2.57,14.95+s*.7,.29,.26,.27)
  }
  box(stone,0,2.9,14.99,5.21,.5,2.03)
  roof(copper,0,3.36,14.99,5.24,.51,2.12,.81,.11)
  place(0,0,-18.54,0,()=>{
    tube(stone,0,1.6,0,4.21,3.14,4.21,24)
    tube(milk,0,3.21,0,4.46,.24,4.47,32)
    tube('#d7ccbd',0,4.34,0,3.4,2.18,3.4,32)
    for(let j=0;j<16;j++)place(0,0,0,j*PI/8,()=>{
      tube('#fff1d2',-.507,4.43,3.38,.132,2.04,.13)
      archway(k,.12,3.378,3.89,.478,1.126)
      box('#a2947f',0,3.83,4.123,.217,1.05,.216)
      oval(stone,0,4.404,4.12,.15)
    })
    for(let j=0;j<16;j++)place(0,0,0,PI*j/8,()=>{
      tube(gold,0,5.932,3.63,.213,.137,.213,14,0,PI/2)
      tube(ink,0,5.932,3.725,.147,.072,.147,14,0,PI/2)
      oval(gold,0,6.204,3.6,.062)
    })
    tube(milk,0,5.43,0,3.69,.251,3.69,32)
    oval(copper,0,5.51,0,3.68,3.61,3.68)
    for(let i=0;i<16;i++){
      const angle=i*PI/8
      const step=j=>[cos(angle)*3.687*cos(j*PI/20),5.51+3.625*sin(j*PI/20),sin(angle)*3.687*cos(j*PI/20)]
      for(let j=0;j<10;j++)beam('#d4a243',step(j),step(j+1),.048)
    }
    tube(gold,0,9.08,0,.82,.16,.82,16)
    tube('#518679',0,9.51,0,.526,.71,.526,12)
    oval(copper,0,9.97,0,.58,.444,.58)
    box(gold,0,10.64,0,.094,.9,.09);box(gold,0,10.79,0,.58,.09,.09)
    for(let i=-2;i<=2;i++){if(i)tube(milk,.852*i,1.05,4.29,.165,2.1,.139)}
    roof('#eee1c8',0,2.664,4.32,4.91,1.179,1.64,.015,.96)
  },.812)
}
// The long red rows, their small white windows and brick gables are visible from the ramparts.
function barracks(k,x,z,width,n){
  const redwash='#ac3428', tile='#b34223'
  const {box,roof,place,panel}=k
  place(x,0,z,0,()=>{
    box(redwash,0,.68,0,width,1.36,1.42)
    box('#746454',0,.072,0,width+.05,.14,1.48)
    roof(tile,0,1.831,0,width+.12,.96,1.61,.999,.041)
    box('#94331b',0,2.31,0,width+.15,.068,.134)
    for(let side of [-1,1]){
      place(0,0,0,side>0?0:PI,()=>{
        panel(facade(k,n,2,redwash,false),0,.682,.728,width,1.36)
        box('#ffe6c1',0,1.345,.721,width+.12,.082,.084)
        const a=width*.496
        panel(facade(k,3,2,redwash,false),.5*width+.014,.68,0,1.42,1.36,PI/2)
        roof(redwash,a,1.804,0,.101,.94,1.42,1,.04)
        box(milk,a+.05,1.733,0,.065,.34,.29)
        box('#2c3435',a+.089,1.736,0,.022,.281,.227)
        for(let i of [-1,1]){
          const d=width*.28*i
          box('#77231d',d,1.627,.48,.316,.399,.399)
          roof(tile,d,1.9,.467,.386,.216,.516,.04,1)
          box(milk,d,1.636,.697,.234,.316,.041)
          box('#463737',d,1.636,.733,.194,.255,.041)
        }
        box('#f7dbb2',0,.425,.742,.51,.851,.062)
        box('#424433',0,.404,.78,.398,.812,.062)
        box(redwash,width*.351,2.223,-.099,.266,.66,.295)
        box('#e5946a',width*.351,2.565,-.099,.332,.076,.353)
      })
    }
  })
}
function mill(k){
  const {tube,box,oval,place,beam}=k
  const timber='#413029',rail='#312326'
  // Octagonal gallery with diagonal braces and white casements.
  place(-3.17,.05,-13.1,.37,()=>{
    tube('#ad3422',0,.65,0,1.28,1.31,1.212,8)
    tube('#683a29',0,.063,0,1.32,.128,1.32,8)
    tube(timber,0,1.266,0,1.792,.125,1.792,16)
    tube('#594536',0,1.492,0,1.134,.41,1.005,8)
    tube(timber,0,2.873,0,1.02,2.417,.661,8)
    tube('#221f21',0,4.04,0,.785,.145,.765,12)
    oval('#3b3030',0,4.118,0,.815,.437,.815)
    tube('#534133',0,4.491,0,.452,.458,.046,10)
    oval(gold,0,4.731,0,.071)
    for(let i=0;i<16;i++)place(0,0,0,i*PI/8,()=>{
      beam(rail,[0,.318,1.12],[0,1.263,1.739],.047)
      box(rail,0,1.473,1.742,.044,.414,.043)
      for(let y of [1.357,1.661])beam(rail,[0,y,1.75],[.668,y,1.617],.039)
      beam(rail,[0,1.337,1.75],[.668,1.667,1.617],.021)
      if(i%2===0){
        beam('#85654b',[0,1.681,1.028],[0,4.059,.658],.023)
        return
      }
      for(let [y,z] of [[.701,1.167],[1.928,.925],[2.872,.797],[3.644,.69]]){
        if(y>3&&i%4===1)continue
        box('#f1e4c4',0,y,z,.281,.393,.065)
        box('#292323',0,y,z+.04,.211,.319,.032)
        box('#eedbb9',0,y,z+.06,.027,.325,.025)
        box('#eedbb9',0,y,z+.06,.221,.035,.025)
      }
    })
    tube('#7f6d54',0,3.985,.941,.137,1.14,.137,12,0,PI/2)
    tube('#bba778',0,3.985,1.561,.183,.212,.158,9,0,PI/2)
  },1.15)
  // Open lattice sails. A single instanced mesh turns about the hub.
  const blades=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),4*20)
  let index=0
  for(let i=0;i<4;i++){
    const a=PI*i/2
    function slat(x,y,w,h,d,col){
      const m=new T.Matrix4().makeRotationZ(a).multiply(new T.Matrix4().makeTranslation(x,y,0)).scale(new T.Vector3(w,h,d))
      blades.setMatrixAt(index,m)
      blades.setColorAt(index++,new T.Color(col))
    }
    slat(0,1.875,.121,3.761,.139,'#855539')
    for(let j=1;j<=3;j++)slat(.142*j,2.301,.043,2.854,.063,'#513528')
    for(let j=0;j<16;j++)slat(.153,.9+.187*j,.624,.053,.061,'#a47950')
  }
  const rotor=new T.Group()
  rotor.position.set(-2.532,4.633,-11.456);rotor.rotation.y=.37;rotor.add(blades)
  k.mills.push(blades)
}
export function kastellet(k){
  const {box,place,tube,oval,roof}=k
  for(let s of [-1,1]){
    barracks(k,s*5.16,1.58,6.91,11)
    barracks(k,s*5.16,4.56,6.91,11)
    barracks(k,s*5.385,-6.44,4.06,7)
    for(let d of [-1,1]){
      wing(k,s*14.23,.35+1.94*d,1.29,1.73,1.53,2,1,'#a63829','#303f49',PI/2,1,.81)
      box('#efdbac',s*14.23,1,.35+1.34*d,.88,2.01,.22)
      tube('#dad2ad',s*14.23,2.027,.35+1.309*d,.352,.211,.35,8)
      oval('#eed3a5',s*14.23,2.222,.35+1.31*d,.155)
    }
    flag(k,s*13.53,0,-1.536,3.29,1.79)
  }
  // The yellow Kommandantgård with a central pediment and red hip roof.
  const yellow='#ecac47',tile='#b24423'
  wing(k,0,-6.27,5.866,3.06,2.42,7,2,yellow,tile,0,0,1.58)
  for(let s of [-1,1]){
    for(let x of [1.23,2.86]){
      box('#ffedc5',s*x,1.27,-4.716,.182,2.283,.208)
      box(milk,s*x,2.327,-4.695,.251,.129,.232)
    }
    box(yellow,s*1.521,3.679,-6.427,.37,1.28,.431)
    box('#ffedc5',s*1.521,4.363,-6.427,.48,.131,.5)
    box('#a1371e',s*1.521,4.469,-6.427,.44,.114,.463)
  }
  roof(milk,0,2.947,-4.883,3.126,.925,1.377,.01,1)
  roof(yellow,0,2.897,-4.25,2.676,.697,.161,.01,1)
  tube('#fae3ba',0,2.82,-4.15,.297,.102,.297,12,0,PI/2)
  tube('#955a3a',0,2.82,-4.099,.21,.115,.218,12,0,PI/2)
  archway(k,0,-4.64,.148,.751,1.224)
  for(let i=0;i<3;i++)box(stone,0,.063+i*.101,-4.021-i*.177,2.12,.128,.585)
  for(let [x,z,y] of [[-3.78,1.58,2.443],[-6.65,4.56,2.443],[2.126,-5.7,3.95]]){
    k.base.tube('#864231',x,y-.543,z,1.09,.944,1.12,12)
    k.base.tube('#c9b394',x,y-.111,z,1.237,.225,1.237,12)
  }
  flag(k,0,3.79,-6.236,3.58,2.31)
  k.base.tube('#98856a',-13.65,.018,4,1.49,1.92,1.31,8)
  k.base.tube('#e4d3ad',-13.65,.97,4,1.37,.14,1.37,8)
  mill(k)
}
