// Omgruppér kun de figurer, der allerede er betalt for i bølgens budget.
const lessons=[
  ['På broen','Følg Blåfrakkerne gennem første sving.','s',0,1.04],
  ['Den første overhaling','Hold øje med den ensomme løber.','sssrssss',0,.85],
  ['Skjoldvagten','Lad Solvognen holde fokus.','vssssssv',0,.86],
  ['Rytterparaden','Brems rytterne ved broen.','hshshshshv',0,.81],
  ['Kongens forbesøg','Gem lidt til følget.','ssvssbssss',0,.69],
  ['Kapløbet','Løberne indhenter rytterne i svinget.','hhhhhvshhhhh',0,.52],
  ['To optog','9 først, så 15. Gem en evne til det sidste optog.','ssvvhhrrsvvvvvhhhs',9,.43],
  ['Efternølere','En tæt flok og et sent løb.','hhhhhhvvvvvvsssshhhh',20,.39],
  ['Den tunge fortrop','Hold fokus på kongen. Løberne kommer sidst.','vvvvbvvvvvhhhhhhhhhhss',22,.57],
  ['Kongens fikapause','Ved halvt liv kalder kongen på fire løbere.','bvvvvhhhh',0,.55]
]
export function parade(index,wave,base){
  let queue=base
  if(wave===10){
    const last=queue.lastIndexOf('b')
    queue=queue.slice(0,last)+queue.slice(last+1)
  }
  const [name,hint,prefix,split,delay]=lessons[wave-1]
  if(index===0){
    for(const id of prefix)queue=queue.replace(id,'')
    queue=prefix+queue
    return {queue,name,hint,split,gap:wave===7?8:5,delay}
  }
  if(index===1&&wave>=6&&wave<=9){
    const fast=[...queue].filter(c=>c==='r'||c==='h').join('')
    return {queue:queue.replace(/[rh]/g,'')+fast,name:'Tværs over pladsen',hint:'Vælg en plads, der dækker vejen to gange.',delay:.58}
  }
  if(index===2&&wave>=4&&wave<9)return {queue,name:'Voldene',hint:'To optog med en lang pause. Fordel dit forsvar.',split:Math.floor(queue.length/2),gap:9}
  return {queue}
}

export function prepareMarch(g){
  g.boss=null
  g.fika=null
  g.reserve=0
  g.breakLeft=0
  g.leaks=[]
  g.march=g.practice?{}:g.plan
  g.queue=[...(g.march.queue??g.preview)]
  if(!g.practice&&(g.long?g.march.royal:g.wave===10)){
    for(let i=0;i<4;i++)g.queue.splice(g.queue.lastIndexOf('r'),1)
    g.reserve=4
  }
  g.sent=0
}
export function marchTick(g,dt){
  if(g.fika>0){
    g.fika=g.fika-dt<1e-8?0:g.fika-dt
    if(!g.fika){
      g.queue.unshift(...Array(g.reserve).fill('r'))
      g.reserve=0
      g.wait=0
      g.event('relief')
    }
  }
  g.breakLeft=Math.max(0,g.breakLeft-dt)
  g.wait-=dt
  if(g.queue.length&&g.wait<=0){
    g.spawn()
    g.wait=g.march.delay??(.76-g.wave*.026)
    if(g.sent===g.march.split)g.breakLeft=g.wait=g.march.gap
  }
}
export function summon(g){
  if(!g.reserve||g.fika!==null||!g.boss)return
  if(g.boss.hp<=g.boss.max/2||g.boss.d>=g.route.length){
    g.fika=3
    g.event('fika')
  }
}
