import {exceptions} from './modtraek.js'
import {troops,arrivalStats} from './game.js'
import {debut} from './felttog.js'

// Rækkefølgen følger det første møde i de lange spil.
export const visitors=Object.keys(debut)
export const quickDebut={s:1,r:2,v:3,h:4,b:5}
const descriptions={
  s:['Blå trekantet hat med gul kant','Marcherer tæt sammen med de andre.','En tæt flok giver mange træf pr. brag i et sving.',[1,3],'Har øvet sig i at gå i takt. Mest med sig selv.'],
  r:['Kanelbolle på huen','Overhaler de andre.','Vælg Hurtigst hos Livgarden, så garderen skifter mål, når løberen kommer forbi.',[0,2,10],'Har hørt, at der kun er én bolle tilbage.'],
  h:['Rød træhest','Rytteren er både hurtig og sej.','Brems hesten tidligt på et langt vejstykke, så flere tårne kan nå den.',[2,8],'Den eneste i feltet, der må parkere i en legetøjsbutik.'],
  v:['Rundt skjold med gult kors','Har mange livspoint.','Skjoldet giver ingen immunitet. Lad Solvognen holde fokus med målvalget Stærkest.',[6,7,11],'Bag skjoldet gemmer sig en helt almindelig madpakke.'],
  k:['Stort rundt knækbrød',exceptions.k.rule,'Dæk samme sving med lyn eller konfetti, også når der kommer en hel række vagter.',[3,1],'Smuldrer først, når man har støvsuget.'],
  i:['Ski og kvast på huen',exceptions.i.rule,'Møllen kan blæse løberen baglæns, og Pølsevognen får selv en skiløber til at vente.',[8,10],'Har smurt skiene med smør. Det var på tilbud.'],
  b:['Guldkrone og rød kappe',exceptions.b.rule,'Ved halvt liv kalder han fire løbere frem i Hurtigs finale og på hver tiende bølge i de lange spil. Gem en evne til dem. I en lang finale koster han alle resterende liv ved passage.',[6,7,11],'Hans Majestæt ønsker først og fremmest en større kaffekop.'],
  c:['Røde kløer og festhat',exceptions.c.rule,'Sæt en garder der, hvor gæsterne går ind i svinget.',[0,6],'Klør sig i nakken. Meget forsigtigt.'],
  m:['Blomsterkrans',exceptions.m.rule,'Lad dem danse tæt sammen, og ram hele flokken med konfetti.',[1,0],'Kan danse som en lille frø hele vejen til København.'],
  l:['En krans af lys',exceptions.l.rule,'Lynet kan stadig springe mellem flere i optoget.',[3,0],'Har lyskilder nok derhjemme, tak.'],
  f:['Papkasse med blå bånd','Når kassen går i stykker, slipper to Fikaløbere ud.','Dæk det sidste sving, så der også er plads til at fange dem.',[0,8,11],'Indeholder to løbere og en umbrakonøgle. Vejledning mangler.']
}

export const profiles=Object.fromEntries(Object.entries(descriptions).map(([id,[look,rule,detail,counters,joke]])=>
  [id,{look,rule,detail,counters,joke,find:rule+' '+detail}]))

// Del beregningen med kampen. En forstærket fortrop kan have andre livspoint
// end de efterfølgende figurer af samme slags.
export function waveFacts(g,id,wave){
  const march=g.practice?{queue:g.preview}:g.planFor(wave)
  const here=wave===g.wave&&g.state==='running'
  const alive=here?g.enemies.filter(e=>e.type===id&&e.hp>0):[]
  const places=Array.from(march.queue,(type,i)=>type===id?i+1:0).filter(Boolean)
  const hp=new Set(alive.map(e=>e.max))
  for(const sent of places)hp.add(arrivalStats({wave,long:g.long,mode:g.mode,map:g.map,index:g.index,sent,march},id).hp)
  const loss=g.long&&wave===g.waveCount&&id==='b'?'Alle':troops[id].cost
  return {count:places.length,hp:[...hp].sort((a,b)=>a-b),loss,alive:here?alive.length:null}
}
