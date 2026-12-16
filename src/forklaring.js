import {beamLimit,queueLimit,trayLimit,bakeSeconds,initialPastries} from './nye-forsvar.js'

// Samme rækkefølge som i byggemenuen. Hold det praktiske råd adskilt
// fra replikken, så korte udgaver af kortet kan nøjes med virkningen.
const pct=f=>Math.round(f*100)+' %'
const dansk=n=>String(n).replace('.',',')
const forsvar=[
  {
    summary:t=>`Ét mål ad gangen. Hvert træf giver ${t.hit} skade. Der går ${dansk(+t.delay.toFixed(2))} sekund mellem skuddene. Knækbrødsvagter går fri.`,
    tip:'Stil garderen midt i et sving. Vælg Hurtigst, når Fikaløberne overhaler flokken.',
    joke:'Garderen må godt blinke. Bare helst med ét øje ad gangen.'
  },
  {
    summary:t=>`Hver svensker tæt på nedslaget mister ${t.hit} livspoint. Krebsegæster går fri.`,
    tip:'Lad Snedronningen bremse de forreste, så resten af flokken når med til braget.',
    joke:'Fri entré. Konfettien må du selv pille ud af overskægget.'
  },
  {
    summary:t=>`Hver frostbølge bremser alle i cirklen med ${pct(1-t.slow)} og giver ${t.hit} skade. Vasaløbere glider lige igennem.`,
    tip:'Stil hende lige før Livgarden. Så får garderen tid til flere træf.',
    joke:'H.C. Andersens bud på en helt almindelig dansk juni.'
  },
  {
    summary:t=>`Lynet rammer op til ${t.jumps} mål tæt på hinanden. Første mål mister ${t.hit} livspoint. Midsommerdansere går fri.`,
    tip:'Vælg et sving, hvor flokken går tæt. Lynet mister 16 % styrke for hvert spring. En Dalahest alene giver ingen spring.',
    joke:'Det kilder lidt i tandfyldningerne.'
  },
  {
    summary:t=>`Tårnene i cirklen angriber ${pct(t.aura)} hurtigere. Kun den stærkeste klokke tæller.`,
    tip:'Stil klokken mellem flere tårne. Se efter de grønne ringe om dem, der får hjælp.',
    joke:'Den eneste i byen, der gerne må ringe midt i en lur.'
  },
  {
    summary:(t,g)=>`Tjen ${t.income} guld pr. hel bølge. Bygger du midt i en bølge, tæller først den næste.${g.long?' Du må have én mønt.':''}`,
    tip:(t,g)=>`Gem de gode sving til andre tårne. På niveau 1 tager det ${Math.ceil(t.cost/g.specs(5).income)} hele bølger at tjene prisen hjem.`,
    joke:'Det klinger af guld. Og en lille smule af skattefar.'
  },
  {
    summary:t=>`Første træf giver ${t.hit} skade. Hvert nyt træf på samme mål giver ${dansk(t.hit/4)} mere, op til ${t.hit*(t.tier===3?3:2)}. Luciabærere går fri.`,
    tip:'Dæk en lang vejstrækning. Vælg Stærkest, når Kong Kanel er på vej. Strålen starter forfra, når den skifter mål.',
    joke:'Solgaranti. Også på en tirsdag i november.'
  },
  {
    summary:t=>`En rune tager ${t.hit} livspoint fra én svensker. I 3 sekunder giver dine tårne ${pct(t.rune)} mere skade mod den mærkede.`,
    tip:'Stil stenen lige før et sving, hvor flere andre tårne kan udnytte den samme rune.',
    joke:'Harald skrev det med småt. I granit.'
  },
  {
    summary:t=>`Vinden blæser de ${t.tier+2} forreste tilbage. Hver mister ${t.hit} livspoint. Kong Kanel tager skade, men står fast.`,
    tip:'Stil møllen lige efter Snedronningen, så de må gennem kulden igen.',
    joke:'Let brise, som de siger i Sønderjylland.'
  },
  {
    summary:t=>`Lysstriben rammer op til ${beamLimit({stats:t})} på række for ${t.hit} skade hver. Luciabærere går fri.`,
    tip:'Sæt fyret for enden af en lige vej, så det kan lyse gennem hele rækken.',
    joke:'Lange lys. Også i tæt trafik.'
  },
  {
    summary:t=>`De ${queueLimit({stats:t})} hurtigste i cirklen stopper i 0,7 sekund og mister ${t.hit} livspoint hver. Kong Kanel går forbi.`,
    tip:'Stil vognen ved andre tårne. Der går 4 sekunder, før en gæst kan stoppe ved en vogn igen.',
    joke:'Svenskerne kan ikke modstå en dansk pølse med ristede løg. Kongen har madpakke med.'
  },
  {
    summary:t=>`Hver kringle tager ${t.hit} livspoint fra én svensker. Bageren starter hver bølge med ${initialPastries}, bager én på ${dansk(bakeSeconds)} sekund og gemmer op til ${trayLimit({stats:t})}.`,
    tip:'Ved sidste sving når bageren at fylde bakken og kan kaste flere gange i træk. Løber han tør, må han bage først.',
    joke:'Det er ikke smørret, der gør dem tunge. Det er landingen.'
  }
]

export function towerText(g,i,rank=1,path=0){
  const stats=g.specs(i,rank,false,path),{summary,tip,joke}=forsvar[i]
  return {summary:summary(stats,g),tip:typeof tip==='function'?tip(stats,g):tip,joke}
}

export function finalRankText(g,i){
  const t=g.specs(i,3)
  if(i===4)return 'Begge valg øger radius.'
  if(i===5)return `Vælger du Guldregn, giver mønten stadig ${g.specs(i,3,false,1).income} guld pr. hel bølge.`
  return `Begge valg giver ${t.hit} i grundskade ${i===11?'pr. kringle':i===6||i===3?'ved første træf':'pr. træf'}.`
}

// Rådene tager udgangspunkt i den blå evne, så de kan bruges fra første bølge.
const helte=[
  ['Vent, til flere er forbi dine tårne. Kæmpeskridt sender dem tilbage gennem svinget.',
    'Væk ham kun i yderste nød. Eller ved udsigt til kaffe.'],
  ['Brug Kvantespring, når mange er på vejen. Gem Lysspektrum til to stærke mål i cirklen.',
    'Han har helt styr på atomerne. Brillerne er en anden sag.'],
  ['Vent, til flokken står foran dine tårne. Ællingerne går langsomt og tager mere skade.',
    'Der var engang en svensker. Rap.'],
  ['Brug Stjernekort, lige inden en flok når dine tårne. Den ekstra rækkevidde giver dem en tidlig start.',
    'Han så det komme. Det stod skrevet i stjernerne.'],
  ['Lad Plovfuren holde de bageste tilbage, mens tårnene klarer de forreste. Kongen går fri.',
    'Sidst hun bare lige skulle pløje lidt, fik vi Sjælland.'],
  ['Gem plads ved vejen tæt på de forreste. Her kan Bronzekopi sætte et ekstra tårn resten af bølgen.',
    'Stå helt stille. Det er kun, til bronzen størkner.'],
  ['Tryk på Ny tegning, før du sælger et angribende tårn. Byg et nyt med rabat i samme bølge.',
    'Han har målt op. Der er lige plads til en stol.'],
  ['Brug Nådegaven, når en svensker er tæt på udgangen. Kun den næste, der slipper igennem, får nåde.',
    'Hun har et blødt punkt for folk, der er gået forkert.'],
  ['Vent med Solstrejf, til dine tårne næsten har klaret de forreste. Så kan du nå at tjene ekstra guld.',
    'Stå lige dér i lyset. Nej, lidt mere til venstre.'],
  ['Brug Ekko, når en stor flok nærmer sig dine tårne. Hver svensker skal rammes, før ekkoet gør skade.',
    'Hun kan mærke en Fikaløber tabe en sukkerknald i Malmö.'],
  ['Lad tre forskellige slags tårne dække samme sving. Brug Tre riger, når de alle kan ramme samme mål.',
    'Sverige er straks mere samarbejdsvilligt på papiret.'],
  ['Brug Kompasnålen, når den stærkeste har selskab. Tårne med målvalg sender gnister videre til naboerne.',
    'Han har en vis tiltrækningskraft. Især på bestik.'],
  ['Lad to af dine dyreste angribende tårne dække en lang strækning. Brug Paukeslag, når begge har mål.',
    'Alle i takt. Også dig med kanelbollen.']
]

export function heroText(i){
  const [tip,joke]=helte[i]
  return {tip,joke}
}

export const powerScope=[
  'Forrest på vejen','Forrest på vejen','Hele banen','Hele banen','Bagest på vejen',
  'Ved fronten','Byggeri','Ved udgangen','Forrest på vejen','Hele banen',
  'Ved fælles mål','Stærkeste mål','Hele banen'
]

export function pulseText(i,rank=1,crescendo=false){
  const targets=crescendo?'alle':rank>=2&&i===1?'op til fem':'op til tre'
  return `Hvert ${crescendo?'0,55':'1,65'} sekund rammer pulsen ${targets} i cirklen for ${3+3*rank} i grundskade hver.`
}
