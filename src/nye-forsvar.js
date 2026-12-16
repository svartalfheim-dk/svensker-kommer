export const newTowers=[
  {name:'Grisetåodde Fyr',cost:150,range:8,hit:42,delay:1.4,color:'#fff08c',
    role:'Lys på række',origin:'Det stribede fyr ved Oddesund lyser over Limfjorden.',
    desc:'En lysstribe gennem det valgte mål rammer op til fire på række. Luciabærere går fri.',
    max:'Lyset kan ramme seks på række.'},
  {name:'Pølsevognen',cost:75,range:4.8,hit:17,delay:2,color:'#ff865a',
    role:'Stopper de hurtige',origin:'De første pølsevogne rullede ud i København i 1921.',
    desc:'De to hurtigste stiller sig i kø i 0,7 sekund. Hver gæst venter 4 sekunder før næste køb. Kong Kanel går forbi.',
    max:'Tre ad gangen kan stille sig i kø.'},
  {name:'Kronkringlen',cost:100,range:5,hit:45,delay:.2,color:'#ffb940',
    role:'Hurtige kast',origin:'En kringle med krone er Københavns Bagerlaugs gamle kendetegn.',
    desc:'Hver kringle tager 45 livspoint fra én svensker. Starter med to, bager én på 1,6 sekund og gemmer op til fire.',
    max:'Natbageren får plads til seks kringler på bakken.'}
]
export const newSkills=[
  {second:'78 skade pr. træf og længere rækkevidde.',master:'Langt lys',active:'Fjordlys',
    activeDesc:'Et glimt fra lanternen rammer op til ti i området for 95 skade hver. Luciabærere går fri.'},
  {second:'32 skade pr. gæst og længere rækkevidde.',master:'Ristede løg',active:'Med det hele',
    activeDesc:'Stop op til seks købeklare gæster i 3 sekunder og giv hver 65 skade.'},
  {second:'84 skade pr. kringle og længere rækkevidde.',master:'Natbagning',active:'Søndagsåbent',
    activeDesc:'De fire forreste i cirklen får hver 90 skade. Bakken fyldes straks. Tryk, når bakken er tom og en flok er tæt på.'}
]

export const beamLimit=t=>t.stats.tier===3?6:4
export const queueLimit=t=>t.stats.tier===3?3:2
export const trayLimit=t=>t.stats.tier===3?6:4
export const initialPastries=2
export const bakeSeconds=1.6

export function resetBaker(t){
  t.pastries=initialPastries
  t.baking=0
  t.cd=0
}

export function tickBaker(t,dt,rate){
  const max=trayLimit(t)
  if(t.pastries>=max)return
  t.baking+=dt*rate
  while(t.baking>=bakeSeconds-1e-8&&t.pastries<max){
    t.pastries++
    t.baking-=bakeSeconds
  }
  if(t.pastries===max)t.baking=0
}

// Besøgstiden gælder alle vogne på banen. De hurtigste i køen vælges
// efter grundfart, så et kort øjeblik med frost ikke skjuler en løber.
export function guests(list){
  return list.filter(e=>!(e.served>0)).sort((a,b)=>b.stats.speed-a.stats.speed||b.d-a.d)
}
export function serve(e,duration){
  e.stop=Math.max(e.stop,duration)
  e.served=4
}

// Spillets mål er allerede sorteret og filtreret for immunitet og radius.
// Strålen fortsætter forbi det valgte mål, men aldrig bag om fyret.
export function newHits(g,p,list,first){
  const t=p.tower
  if(t.type===10)return guests(list).slice(0,queueLimit(t))
  if(t.type===11)return t.pastries>0?[first]:[]
  const dx=first.x-p.x,dz=first.z-p.z,len=Math.hypot(dx,dz)
  if(!len)return [first]
  const hit=[first]
  for(const e of list){
    if(e===first)continue
    const x=e.x-p.x,z=e.z-p.z
    if(x*dx+z*dz>0&&Math.abs(x*dz-z*dx)<=.5*len)hit.push(e)
    if(hit.length===beamLimit(t))break
  }
  return hit
}
export function onNewHit(g,p,e){
  if(p.tower.type===10)serve(e,.7)
  if(p.tower.type===11)p.tower.pastries--
}
