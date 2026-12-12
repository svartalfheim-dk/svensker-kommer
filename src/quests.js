import {total} from './game.js'

// Extra objectives are voluntary. A temporary bronze copy cannot take the place of a purchase.
const challenges=[
  ['Slotsvagten','Sæt Livgarden på begge slottets tagpladser.',({roofs})=>roofs.filter(t=>t.type===0).length===2],
  ['Vagtskifte','Hav mindst tre tårne af typen Livgarden på niveau 2 eller 3.',({count})=>count(0,2)>=3],
  ['Vind på voldene','Hav mindst to tårne af typen Dybbøl Mølle på niveau 2 eller 3.',({count})=>count(8,2)>=2],
  ['Arkitektens plan','Vælg Arne Jacobsen som helt, og byg et tårn på hver af de to tagpladser.',({hero,roofs})=>hero===6&&roofs.length===2],
  ['Klokkespil','Byg mindst to af typen Rådhusklokken. Hver skal have et angribende tårn inden for rækkevidde.',({all})=>all.filter(t=>t.type===4&&t.neighbours>0).length>=2],
  ['Væk Holger','Brug Holger Danske som helt, og beskyt slottet med højst seks forsvar.',({hero,all})=>hero===0&&all.length<=6],
  ['Spejlbillede','Byg den samme slags forsvar på begge tagpladser. Begge skal være på niveau 3.',({roofs})=>roofs.length===2&&roofs[0].type===roofs[1].type&&roofs.every(t=>t.rank===3)],
  ['Lys i blæsten','Byg Solvognen og Dybbøl Mølle, begge på niveau 3.',({count})=>count(6,3)&&count(8,3)],
  ['Sølvtagene','Placér Solvognen på begge tagpladser.',({roofs})=>roofs.filter(t=>t.type===6).length===2],
  ['To sten','Hav mindst to tårne af typen Jellingstenen på niveau 2 eller 3.',({count})=>count(7,2)>=2],
  ['En fjer bliver til fem','Spil med H.C. Andersen og præcis fem permanente forsvar.',({hero,all})=>hero===2&&all.length===5],
  ['Broen er åben','Byg et tårn på hver af de fire hævede pladser ved broen.',({roofs})=>roofs.length===4],
  ['Fire porte','Brug præcis fire forskellige slags forsvar. Du må gerne have flere af hver.',({all})=>new Set(all.map(t=>t.type)).size===4],
  ['Tvillingespir','Hav mindst to tårne af typen Ørsteds lyn på niveau 3.',({count})=>count(3,3)>=2],
  ['Stjernekiggeren','Vælg Tycho Brahe som helt, og byg Solvognen på niveau 3.',({hero,count})=>hero===3&&count(6,3)],
  ['Kridt og is','Brug mindst to af typen Snedronningen. Undgå Tivolikanonen.',({count})=>count(2)>=2&&!count(1)],
  ['Sidste skanse','Hold ruinen med højst fem forsvar. Mindst ét skal stå højt.',({all,roofs})=>all.length<=5&&roofs.length>0]
]
export function mission(g){
  const [name,goal,check]=challenges[g.index]
  const pads=g.pads.filter(p=>p.tower&&!p.tower.copy)
  const all=pads.map(p=>p.tower),roofs=pads.filter(p=>p.y>0).map(p=>p.tower)
  const count=(type,rank=1)=>all.filter(t=>t.type===type&&t.rank>=rank).length
  return {name,goal,met:!!check({all,roofs,hero:g.hero,count})}
}
export function trackMission(game,event){
  if(game.wave!==total)return
  if(event==='start')game.challenge=mission(game).met
  if(game.challenge&&['build','sell','end'].includes(event))game.challenge=mission(game).met
  if(event==='end'&&game.state!=='won')game.challenge=false
}
