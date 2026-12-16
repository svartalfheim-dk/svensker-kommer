import {steder} from './steder.js'
import {modes} from './felttog.js'

export const quizGold=20
const plans=new WeakMap()
const limit=g=>g.long&&!g.trip?3:1

// Spred spørgsmålene over kampen. Et sent tilvalg giver stadig en chance.
// Kun udfaldet hører til i den gemte runde, også når man springer over.
function schedule(g,answered,random){
  const cards=[0,1,2].filter(i=>!answered.some(q=>q.card===i))
  const n=answered.length,total=modes[g.mode].waves
  const from=n===0?g.wave:Math.max(g.wave,answered.at(-1).wave+2,Math.floor(total*(n===1 ? .36 : .72)))
  const spread=n===0?Math.min(3,g.waveCount-from+1):Math.floor(total*.13)
  return {
    wave:from+Math.floor(random()*spread),
    after:2+random()*3,
    card:cards[Math.floor(random()*cards.length)]
  }
}

export function quizDue(g,random=Math.random){
  if(g.practice||g.state!=='running')return null
  const answered=g.quiz??[]
  if(answered.length>=limit(g)||answered.at(-1)?.wave===g.wave)return null
  if(!plans.has(g))plans.set(g,schedule(g,answered,random))
  const {wave,after,card}=plans.get(g)
  if(g.wave<wave||g.spent<after||g.fika>0||g.breakLeft>0||!g.enemies.length)return null
  return card
}

export function quizAnswer(g,card,answer){
  const answered=g.quiz??[]
  if(g.practice||g.state!=='running'||answered.length>=limit(g))return null
  if(answered.some(q=>q.card===card||q.wave===g.wave))return null
  if(![0,1,2].includes(card)||![0,1,2,null].includes(answer))return null
  const result={card,wave:g.wave,correct:answer===steder[g.index].kort[card].rigtigt}
  g.quiz=[...answered,result]
  if(result.correct)g.coins+=quizGold
  plans.delete(g)
  return result
}

// Hvert opslag har en kort forklaring til kamp. Nogle spørgsmål henviser
// til noget, man lige har læst i Bybogen, så de får også lidt kontekst.
export function quizCard(index,card){
  const q=steder[index].kort[card]
  const [explanation,question=q.sporgsmaal]=notes[q.titel]??[q.tekst]
  return {...q,question,explanation}
}

const notes={
  'Der manglede to kroner':['I 1928 rakte pengene kun til én krone på spiret, så de sidste to kom først på i 1934.'],
  'Kongen på hesten':['Rytterstatuen foran slottet minder om den 5. juni 1849, da Frederik 7. underskrev Danmarks første grundlov.',
    'Hvad skrev Frederik 7. under på her i 1849?'],
  'En balkon med en opgave':['Den 14. januar 2024 blev Frederik 10. udråbt som konge fra balkonen over den store port.'],

  'Fire huse, én plads':['De fire palæer rundt om Frederik 5. til hest indrammer en ottekantet plads.'],
  'Den skjulte vej over gaden':['I Kolonnadens løngang kunne man gå fra Schacks til Moltkes Palæ, mens trafikken fortsatte nedenunder.',
    'Hvad gemmer sig over søjlerne mellem to palæer?'],
  'En kuppel på tolv piller':['Kuplen spænder 31 meter og hviler på tolv piller.',
    'Hvad bærer Marmorkirkens grønne kuppel?'],

  'Møllens fem etager':['På tredje etage i Kastelsmøllen ligger kværnloftet med tre kværne til at male korn.'],
  'Hvor mange stokke?':['Bygmester Henrik Rüse ville have bygget 16 stokke på Kastellet, men det blev kun til seks.',
    'Hvor mange lange røde huse, kaldet stokke, blev der bygget?'],
  'Huset med det høje tag':['Man genbrugte en gammel smedje på stedet som sidefløj til den gule Kommandantgård.',
    'Hvad var Kommandantgårdens første sidefløj oprindeligt?'],

  'Uret stod ikke på tegningen':['Først efter debat i byen fik rådhuset sit 60 meter høje tårn.',
    'Hvad manglede på vindertegningen til rådhuset?'],
  'Fra puds til marmor':['Rådhuset fik sin lyse marmorbeklædning, fordi byrådet ville have huset til at træde tydeligere frem.'],
  'Tre forskudte huse':['Arne Jacobsen og Erik Møller vandt arkitektkonkurrencen i 1937 med tre forskudte blokke.',
    'Hvor mange bygningsblokke var der i vinderforslaget til rådhuset?'],

  'En by med et pejlemærke':['Det 50 meter høje tårn med den flade top kan ses langt ud over marsken omkring Ribe.'],
  'Engang var de tvillinger':['Kirken havde to ens tårne, indtil det nordlige styrtede sammen julemorgen i 1283.'],
  'Klokken fik nyt liv':['Stormklokken faldt ned med en del af Borgertårnet og kom tilbage i 1599.',
    'Hvilken klokke faldt ned i 1594 og måtte støbes om?'],

  'Renæssancens spir':['Mellem 1574 og 1585 lod Frederik 2. den gamle borg bygge om til et slot med tårne og spir.',
    'Hvem fik middelalderborgen bygget om til et renæssanceslot?'],
  'En sal på 60 meter':['Bag murene på Kronborg ligger en 60 meter lang riddersal.'],
  'Hvem sover under slottet?':['I eventyret fra 1846 lod H.C. Andersen kæmpen sove under Kronborg.',
    'Hvem skrev eventyret om Holger Danske i 1846?'],

  'To huse i ét':['De to tagrygge afslører, at Egeskov består af to lange huse helt tæt sammen.'],
  'Tømmer under vandet':['Pælene og det kraftige egetømmer under slottet holder sig, så længe søens vand dækker dem.',
    'Hvor skal slottets bærende træpæle stå for at holde sig?'],
  'Svenskeren bag spirene':['Svenskerne kom os i forkøbet på Egeskov, hvor arkitekten Helgo Zettervall gav tårnene højere kobberspir.',
    'Hvor kom arkitekten bag ombygningen i 1880’erne fra?'],

  'Et lys på kysten':['I julen 1900 lyste fyret for første gang, og lyset kunne ses mere end 42 kilometer væk.'],
  'Et fyr flytter hjemmefra':['Havet gnavede sig ind i kysten, så i 2019 flyttede man hele fyret længere ind i landet.'],
  'Lyset vender indad':['Et prisme sender dagslyset ned i fyret gennem en skakt med spejle.',
    'Hvor sender kunstværket øverst i fyret dagslyset hen?'],

  'Læ midt i huset':['Jørn Utzon tegnede en gård i læ for vinden ved Limfjorden og lod en glasgang løbe hele vejen rundt.'],
  'Far og søn tegnede sammen':['Centret i Aalborg blev Jørn Utzons sidste værk, tegnet sammen med sønnen Kim.',
    'Hvem tegnede Jørn Utzon centret sammen med?'],
  'På havnen som barn':['Faderens tegninger af sejlbåde inspirerede Jørn Utzon til at arbejde med former.',
    'Hvad tegnede Jørn Utzons far Aage?'],

  'To sten med en historie':['Den store og den lille runesten i Jelling fortæller om Danmark og om, hvordan danskerne blev kristne.'],
  'En plads til verdensarven':['I 1994 blev monumenterne i Jelling det første danske sted på UNESCOs verdensarvsliste.',
    'Hvornår kom Jelling på UNESCOs verdensarvsliste?'],
  'Før stenkirken':['Før stenkirken fra 1000-tallet stod der en bygning af træ mellem højene.',
    'Hvad var bygningen på stedet lavet af før stenkirken?'],

  'Det gule hjørnehus':['Den 2. april 1805 blev H.C. Andersen født i et af de små værelser i det gule hjørnehus.'],
  'En have med huse':['Kengo Kuma og hans tegnestue lod haven og de runde pavilloner hænge sammen i museet fra 2021.'],
  'Eventyr på papir':['På museet kan du se H.C. Andersens egne papirklip og tegninger.',
    'Hvad lavede H.C. Andersen ud over at skrive eventyr?'],

  'Højt over vandet':['De to 254 meter høje tårne hedder pyloner og blev støbt på stedet fire meter ad gangen.',
    'Hvor høje er Østbroens to store tårne?'],
  'Et langt spring':['Midt mellem tårnene spænder broen over 1.624 meter, mens spændet på hver side er 535 meter.',
    'Hvor langt er der mellem Østbroens to tårne?'],
  'Øen der voksede':['Sprogø, hvor broerne møder tunnelen, voksede til omkring fire gange sin oprindelige størrelse.',
    'Hvor stor blev Sprogø under byggeriet i forhold til før?'],

  'Porte som et kompas':['De fire porte i volden vender omtrent mod nord, syd, øst og vest.'],
  'Huse tegnet i græsset':['Fire kvarterer med fire langhuse i hvert gav seksten huse inden for volden.'],
  'De buede vægge':['Vikingernes langhuse var omkring 29 meter lange med buede langsider.'],

  'Tvillinger over byen':['I 1635 satte Christian 4. spir på de to tårne, så de kom op i 82,5 meters højde.'],
  'En pote i tegl':['En hund satte poten i det bløde ler, formentlig helt tilbage i 1100-tallet.',
    'Hvad efterlod et aftryk i en af kirkens røde teglsten?'],
  'En hel tidsrejse':['Som kongelig gravkirke har domkirken fået mange kapeller, der tilsammen viser 800 års arkitektur.'],

  'Kongens gåde':['Christian 4. tegnede selv en skitse til de gyldne tegn på tårnet.',
    'Hvem tegnede en skitse til billedgåden på facaden?'],
  'Rundt og rundt':['Efter syv og en halv omgang om den hule kerne skal man stadig op ad de sidste trapper.',
    'Hvor mange gange snor Sneglegangen sig om tårnets kerne?'],
  'En kuppel til stjernerne':['Observatoriet øverst på tårnet rummer en stor linsekikkert.',
    'Hvad står under kuplen på toppen af tårnet?'],

  'Hvidt over blåt':['Den hvide væg af kridt rejser sig op til 128 meter over havet.'],
  'Trappen til stranden':['Fra GeoCenter Møns Klint går du 497 trin ned til stranden, og så skal du jo også op igen.'],
  'Havets gamle gæster':['I kridtet findes fossiler af søpindsvin fra et hav, der var her for 70 millioner år siden.'],

  'Højt over Østersøen':['Middelalderens bygmestre lagde Hammershus på en klippeknold 70 meter over vandet.'],
  'Hvem skrev på borgen?':['I det store firkantede Manteltårn holdt man styr på borgens sager i en skriverstue.'],
  'En kirke på borgen':['Kirkefløjen har navn efter det kapel, der lå i det nordvestlige hjørne af Mantelgården.']
}
