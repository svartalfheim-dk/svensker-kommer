// De korte spil beholder deres oprindelige ruter, bølger og økonomi.
export const modes={
  quick:{name:'Hurtig',waves:10,lives:20,gold:350,speed:1,hp:1},
  easy:{name:'Let',waves:40,lives:20,gold:400,speed:1,hp:.73},
  normal:{name:'Mellem',waves:60,lives:12,gold:350,speed:1.06,hp:1},
  hard:{name:'Svær',waves:80,lives:8,gold:300,speed:1.105,hp:1.07}
}
export const longModes=['easy','normal','hard']
export const debut={s:1,r:2,h:3,v:4,k:5,i:7,b:10,c:12,m:15,l:18,f:22}
const blocked={k:[0],c:[1],i:[2],m:[3],l:[6,9],b:[10]}
export function canHit(type,e){
  return type!==4&&type!==5&&!blocked[e.type]?.includes(type)
}

export const visitors={
  k:{name:'Knækbrødsvagt',hp:144,speed:2.1,bounty:6,cost:2},
  c:{name:'Krebsegæst',hp:118,speed:2.65,bounty:5,cost:2},
  m:{name:'Midsommerdanser',hp:95,speed:3.05,bounty:5,cost:2},
  i:{name:'Vasaløber',hp:88,speed:4.08,bounty:5,cost:2},
  l:{name:'Luciabærer',hp:156,speed:2.4,bounty:7,cost:2},
  f:{name:'Fladpakke',hp:183,speed:1.88,bounty:6,cost:3}
}

// Lær figurerne at kende, før de optræder i vekslende kombinationer.
// De fire sidste r'er i en kongerunde er inkluderet i forhåndsvisningen.
const opening=[
  ['Brovagten','ssssssssss'],
  ['Overhalingen','ssssrsssrrss'],
  ['På hesteryg','sshssrrshsss'],
  ['Plads til skjolde','vssrrssvssss'],
  ['Knæk og bræk','kssshrrsssvss'],
  ['Madpakken','kksssvssshhrrr'],
  ['På ski til Danmark','isssshsskkrrsv'],
  ['Baghjul','vvkksssiisshrrr'],
  ['Vinterferien','hshsiiivvkkrrrr'],
  ['Kongens ankomst','bsssskhiihkrrrr'],
  ['Ski og skjolde','vvvsssiikkshhhrr'],
  ['Krebsegildet','csssshhvskkiissr'],
  ['Papirhatte','cccsssikkvviihhrr'],
  ['Et hul i rækken','vkkhhrrrvkkhhiicc',8],
  ['Små frøer','mhhssskiiikkvvssr'],
  ['Rundt om stangen','mmmhhrrrvvkksssic'],
  ['Den lange frokost','kkkccchhhmmvvvrrr'],
  ['Lys i mørket','lshhskviiissccmmr'],
  ['Før daggry','llvvvkiihhmmcckkssr',9],
  ['Kongens lysfest','lbllsshhmmiikkccrrrr'],
  ['Blåbærsuppe','iivvviikkiimmmhhrrcc'],
  ['Saml selv','fsshhccvvllmkkisrr'],
  ['Pakkeleg','fffrrssscchhvkkmmii'],
  ['Flere dele tilovers','fvfvfvhhiiccmmrrkkll',9]
]

// Variationer i rækkefølge og tempo. Afstanden mellem grupper giver
// mulighed for at vente med en evne eller forberede en ny portion.
const formations=[
  ['Flyttedag','fffv','iikk','ccmm','Foran pakken er der ro. Gem plads til løberne bagefter.'],
  ['Efterfesten','cchc','hhrm','mmii','Krebs og dansere går fri af hver sit tårn.'],
  ['I lys og lue','llkv','vvlk','rrhh','Lad andet end sol og fyr dække optoget.'],
  ['Målstregen','iirh','imri','hhri','Sæt et forsvar ved sidste sving til de hurtigste.'],
  ['Knækbrød til alle','kkkk','hchv','mmff','Lad andre end garderne tage knækbrødet.'],
  ['Sild i tønde','vcfv','fvcc','kkll','Hold igen med evnerne til pakkerne åbner.'],
  ['Små grodorna','mmmm','iihi','mchh','Lyn springer danserne over. Dæk svinget med flere typer.'],
  ['Stille før stormen','vfvl','rrss','iiii','En langsom fortrop og en hurtig afslutning.'],
  ['Lucianat','llli','llff','mckk','Lysoptoget tiltrækker både pakker og løbere.'],
  ['To slags panser','kckc','ckck','ffmm','Send lyn gennem den forreste flok.'],
  ['Vinterbal','miim','immh','ccll','Lad ikke frost og lyn stå alene ved vejen.'],
  ['Bagagebåndet','lfkf','ifhf','vfcm','Pølsevognen kan standse løberne fra pakkerne.']
]
const royalNames=['Kongens bagage','Kronens vinterlege','Det store krebsegilde','Midnatssol','Guldbrylluppet','Kongens sidste dans']
const repeat=(text,n)=>text.repeat(Math.ceil(n/text.length)).slice(0,n)
export function longPlan(g,w){
  const royal=w%10===0,final=w===g.waveCount
  let name,queue,split=0,hint=''
  if(w<=opening.length)[name,queue,split=0]=opening[w-1]
  else{
    // Ni forskellige forløb mellem kongerunderne. Kortet bestemmer,
    // hvilken af de tre grupper der står forrest.
    const chapter=Math.floor((w-1)/10),n=w%10
    const f=formations[(chapter*5+n+g.index)%formations.length]
    name=f[0];hint=f[4]
    const count=Math.min(48,18+Math.floor(w*.26)+(n===9?5:n===1?-3:0))
    const third=Math.floor(count/3)
    const head=repeat(f[1],third),middle=repeat(f[2],third),tail=repeat(f[3],count-2*third)
    queue=head+middle+tail
    if(royal){
      name=royalNames[(chapter-2)%royalNames.length]
      const escort=repeat(f[1],Math.floor(count*.33))
      queue=escort.slice(0,3)+'b'+escort.slice(3)+repeat(f[3],Math.floor(count*.37))+'rrrr'
    }else if(n===4||n===8)split=third
  }
  const sprint=w>40&&[2,5,8,9].includes(w%10)
  const shell=w>60&&[3,6,9,0].includes(w%10)
  if(royal)hint=final?'Stop kongen, ellers falder byen.':'Ved halvt liv kalder kongen på fire løbere.'
  if(shell||sprint)hint=[royal?hint:'',shell?'De første fem har 60 % flere livspoint.':'',sprint?'45 % mere fart på sidste tredjedel.':''].filter(Boolean).join(' ')
  const pace=(w%10===4||w%10===8) ? .72 : w%10===3 ? 1.18 : 1
  const delay=Math.max(.31,(.92-.009*Math.min(60,w))*pace/modes[g.mode].speed)
  return {name,queue,hint,royal,split,gap:5,delay,sprint,shell}
}

// Voldene ved Kastellet og Trelleborg samt museumsgrunden i Odense
// giver færre gode placeringer end de oprindelige faste pladser.
const routeFactor={2:.80,10:.92,12:.95}
export function visitorStats(g,type,base,fragment){
  const w=g.wave,d=modes[g.mode],extra=Math.max(0,w-d.waves)
  const boss=type==='b',stage=Math.min(w,d.waves)
  const growth=g.mode==='hard' ? .094 : .084
  const scale=(1+growth*(stage-1))*d.hp
  const peak=boss?(w===d.waves?1.05:.75):1
  const armor=g.march.shell&&!fragment&&g.sent<=5?1.6:1
  const ramp=Math.min(1e8,1.065**extra)

  const terrain=routeFactor[g.index]??1
  const hp=Math.round(base.hp*terrain*g.map.factor*scale*armor*peak*ramp)
  const speed=base.speed*d.speed*(1+Math.min(.33,(stage-1)*.002))*Math.min(2,1+extra*.014)
  const bounty=fragment?0:boss?22:Math.max(1,Math.round(base.bounty/(2+w*.16)))
  return {...base,hp,speed,bounty}
}
export const longBonus=w=>Math.max(41,94-2*w)
