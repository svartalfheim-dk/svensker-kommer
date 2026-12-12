// The same order as the first seven journeys in udflugter. All addresses are
// optional reading. The quiz and illustration work without network access.
const aar=['Aarhus Stadsarkiv','https://stadsarkiv.aarhus.dk/nyheder/2019/hvad-var-byraadets-bedste-beslutning-i-1940-erne']
const dac=['Dansk Arkitektur Center','https://dac.dk/magazine/steder/aarhus-radhus-funktionalistisk-fyrtarn-444']
const ribe=['Ribe Domkirke','https://www.ribe-domkirke.dk/besoeg/borgertaarnet']
const slot=['Slots- og Kulturstyrelsen','https://slks.dk/omraader/slotte-og-ejendomme/slotte-og-anlaeg/kronborg-slot-og-faestningsanlaeg']
const holger=['Kronborg','https://kronborg.dk/viden/holger-danske']
const ege=['Egeskov','https://egeskov.dk/oplevelser/slottet/slottets-arkitektur']
const fyr=['Naturstyrelsen','https://naturstyrelsen.dk/find-et-naturomraade/naturguider/thy-og-vendsyssel/rubjerg-knude-og-rubjerg-klitplantage/oplevelser']
const flyt=['Naturstyrelsen','https://naturstyrelsen.dk/nyheder/2019/november/nu-bliver-rubjerg-knude-fyr-genaabnet']
const utzon=['Utzon Center','https://utzoncenter.dk/bygningen-93']
const jelling=['Slots- og Kulturstyrelsen','https://slks.dk/omraader/kulturarv/verdensarv/jelling-monumenterne']
function kort([kilde,url],titel,tekst,sporgsmaal,svar,rigtigt){
  return {titel,tekst,kilde,url,sporgsmaal,svar,rigtigt}
}
function water(ctx,points){
  ctx.save()
  const color=ctx.createLinearGradient(-18,-16,10,7)
  color.addColorStop(0,'#1f7696'); color.addColorStop(.58,'#2294aa');color.addColorStop(1,'#41b4b1')
  ctx.beginPath()
  points.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z))
  ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.clip()
  for(let [w,c] of [[2.3,'#1485a8'],[1.23,'#69c5c6'],[.47,'#c4f2dc']]){
    ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()
  }
  let seed=501
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<4700;i++){
    ctx.fillStyle=r()<.5?'#14528533':'#dfffff50'
    ctx.beginPath();ctx.ellipse(62*r()-31,56*r()-28,.13+.52*r(),.016+.056*r(),-.1,0,Math.PI*2);ctx.fill()
  }
  ctx.restore()
}
function square(ctx,mat,x,z,w,d,r=.3){
  ctx.save();ctx.fillStyle=mat||'#c4b8a4'
  ctx.beginPath();ctx.roundRect(x,z,w,d,r);ctx.fill()
  ctx.strokeStyle='#e2d6ae';ctx.lineWidth=.11;ctx.stroke();ctx.restore()
}
export const vestData = [
  {name:'Aarhus Rådhus',subtitle:'Hold stand i Rådhusparken.',angle:-.23,pitch:.755,view:36.4,panY:-.7,width:51,factor:1.04,terrain:'vest',
    route:[[-23.2,1.3],[-13.6,1.3],[-9.6,9.85],[-1.85,9.85],[-1.85,3.8],[5.47,3.8],[6.68,10.2],[15.2,7.23],[15.2,-.26],[1.66,-.26],[1.66,-4.06]],
    pads:[[-16.4,4.35],[-9.34,4.14],[-5.76,6.1],[2.19,7.11],[10.61,6.31],[11.41,2.32],[18.1,3.1],[-2.65,-3.93,4.32],[9,-3.69,2.98]],
    intro:'Byens store ur manglede på vindertegningen.',
    focus:[[1.2,9.1,-5.7,14,.32],[9.05,1.52,-3.597,10,.21],[0,2.8,-7,31,.7]],
    kort:[
      kort(dac,'Uret stod ikke på tegningen','Det store ur sidder på et 60 meter højt tårn. Vindertegningen til rådhuset havde slet intet tårn. Efter debat i byen kom det med, omkranset af et åbent skelet af søjler.','Hvad manglede på den første tegning?',['Rådhustårnet','Hoveddøren','Vinduerne'],0),
      kort(aar,'Fra puds til marmor','Se på facadens lyse felter. Da byrådet ønskede at gøre det nye rådhus mere markant, fik det både sit tårn og den beklædning af marmor, som præger huset i dag.','Hvad er facaden beklædt med?',['Kobber','Marmor','Egetræ'],1),
      kort(dac,'Tre forskudte huse','Følg tagene fra den ene ende af rådhuset til den anden. De tre forskudte blokke var med, da Arne Jacobsen og Erik Møller vandt arkitektkonkurrencen i 1937.','Hvor mange blokke var der i forslaget?',['Én','To','Tre'],2)],
    paint(c,m){
      square(c,m,-18,-12,37,12.5);square(c,m,-2,-4,7,9)
      square(c,m,-19,12,39,1.55)
      square(c,m,-21,-15,2.3,36)
    }},
  {name:'Ribe Domkirke',subtitle:'Pas på domkirken og de små gader i Ribe.',angle:-.22,pitch:.772,view:36.6,panY:-1.14,width:50,factor:1.02,terrain:'vest',
    route:[[23.5,2.3],[13.2,2.3],[10.92,9.32],[2.76,10.8],[-1.82,5.4],[-7.42,10.52],[-15.72,7.87],[-15.72,.35],[-5.06,.35],[-5.06,-3.96]],
    pads:[[16.23,5.53],[9.55,4.87],[4.12,7.01],[.4,2.41],[-6.71,5.56],[-12.21,4.3],[-18.64,4.12],[13.88,-1.62,3.07],[-14,-3.34,3.07]],
    intro:'To meget forskellige tårne viser vej gennem marsken.',
    focus:[[-9.52,5.73,-8.8,14.4,.32],[-9.6,5.6,-6.43,15.2,.65],[-9.52,9.12,-8.8,9,.44]],
    kort:[
      kort(ribe,'En by med et pejlemærke','Se det firkantede Borgertårn med den flade top. Det rager 50 meter op over byen og kan ses på lang afstand over det flade landskab i marsken omkring Ribe.','Hvor højt er Borgertårnet?',['25 meter','50 meter','100 meter'],1),
      kort(ribe,'Engang var de tvillinger','Mariatårnet har spir, mens Borgertårnet har en flad top. Før havde kirken to ens tårne. Det nordlige styrtede sammen julemorgen i 1283 og blev afløst af Borgertårnet.','Hvornår styrtede det gamle nordtårn sammen?',['Påskedag','Nytårsaften','Julemorgen'],2),
      kort(ribe,'Klokken fik nyt liv','I Borgertårnet hænger Mariaklokken og Stormklokken. I 1594 faldt Stormklokken ned sammen med en del af tårnet. Den blev støbt om og kom tilbage i 1599.','Hvilken klokke måtte støbes om?',['Stormklokken','Mariaklokken','Rådhusklokken'],0)],
    paint(c,m){
      square(c,m,-25,-15,50,31)
      for(let j=0;j<3;j++)square(c,'#b4a893',-10.6-j*.45,-3.95+j*.36,17+j*.9,.39,0)
      for(let s of [-1,1])square(c,'#9b795a',s*19,-15,.16,30)
    }},
  {name:'Kronborg',subtitle:'Hold slotsgården fri i Helsingør.',angle:.23,pitch:.76,view:37.85,panY:-1.42,width:53,factor:1.1,terrain:'vest',
    route:[[-23,4],[-16,4],[-13.1,-1.22],[-7.3,-1.22],[-7.3,7.61],[-2.13,11.38],[12.25,8.83],[15.14,2.4],[10.1,.07],[0,.07],[0,-4.22]],
    pads:[[-16.23,.25],[-11.47,3.22],[-4.24,2.95],[-2.54,7.18],[4.47,7.03],[8.51,3.65],[15.63,7.23],[-3.97,-4.09,5.63],[3.97,-4.09,5.63]],
    intro:'Fra renæssancens grønne spir til Holger Danskes sagn.',
    focus:[[-8.75,6.7,-6,16,.47],[.1,4.23,-8.31,23,.9],[0,1.59,-4.2,9,.31]],
    kort:[
      kort(slot,'Renæssancens spir','Se de mange spir over Øresund. Her lå først en middelalderborg. Mellem 1574 og 1585 lod Frederik 2. den bygge om til et renæssanceslot med tårne og spir.','Hvem fik borgen bygget om?',['Christian 4.','Frederik 7.','Frederik 2.'],2),
      kort(slot,'En sal på 60 meter','Følg de lange fløje rundt om slotsgården. Inde på Kronborg Slot ligger en 60 meter lang riddersal. Hele slottet kom på UNESCOs verdensarvsliste i år 2000.','Hvor lang er riddersalen?',['60 meter','16 meter','6 meter'],0),
      kort(holger,'Hvem sover under slottet?','Under slottet sover Holger Danske ifølge sagnet. Historien har franske rødder, men H.C. Andersen gav kæmpen en plads under Kronborg i et eventyr fra 1846.','Hvem skrev eventyret fra 1846?',['Saxo','H.C. Andersen','Ludvig Holberg'],1)],
    paint(c,m){
      water(c,[[17,-32],[33,-32],[33,33],[18,33],[18,17.2],[11,17.4],[-11,16.9],[-22,10],[-22,-13],[-20,-13],[-17,-10],[-18,9],[-10,13],[11,14],[18,10],[16,-6],[18,-17]])
      square(c,m,-10,-14,20,10);square(c,m,-1.95,-5,3.9,5.4)
      square(c,'#b39071',-24,2.4,7,3.2)
    }},
  {name:'Egeskov Slot',subtitle:'Beskyt vandborgen på Fyn.',angle:-.365,pitch:.747,view:36.42,width:52,factor:1.06,terrain:'vest',
    route:[[-23,-.68],[-17,-.68],[-15.45,8.44],[-6.83,10.43],[-4.27,3.17],[4.98,3.17],[7.17,10.3],[15.74,9.43],[16.27,-1.32],[.4,-1.32],[.4,-4.49]],
    pads:[[-19.77,3.05],[-12.12,4.41],[-8.23,6.3],[.08,6.79],[10.72,6.37],[12.71,1.8],[19.1,4.43],[-3.83,-3.62,2.17],[4.86,-3.58,2.17]],
    intro:'Et dobbelt hus står på pæle midt i søen.',
    focus:[[0,4.32,-8,24,.98],[-7.44,2.13,-6.23,11,.4],[7.7,5.35,-5.3,14,.38]],
    kort:[
      kort(ege,'To huse i ét','Se de to tagrygge bag de takkede gavle. Egeskov er bygget som et dobbelthus efter nederlandsk forbillede. To lange, rektangulære huse står helt tæt sammen.','Hvor mange langhuse udgør slottet?',['To','Tre','Fire'],0),
      kort(ege,'Tømmer under vandet','På Egeskov bærer pæle og kraftige stykker egetømmer de tunge mure. De skjulte trædele er afhængige af søen. De skal blive under vandoverfladen for at holde sig.','Hvor skal træet være?',['I solen','Under vandet','På loftet'],1),
      kort(ege,'Svenskeren bag spirene','En svensker har allerede været på Egeskov! Arkitekten Helgo Zettervall stod for en ombygning i 1880’erne. Hjørnetårnene fik højere, slanke spir af kobber.','Hvor kom arkitekten fra?',['Norge','Finland','Sverige'],2)],
    paint(c,m){
      water(c,[[-14,-6],[-15,-14],[-9,-17],[10,-17],[14.5,-13],[14.1,-3.41],[4.216,-3.16],[2.26,.158],[-10,.58],[-14,-2]])
      square(c,m,-2.14,-6.63,5.16,7.45)
      for(let s of [-1,1])square(c,'#b6ce64',s*9.22-2.85,11.95,5.7,3.75)
    }},
  {name:'Rubjerg Knude Fyr',subtitle:'Følg klitkanten ved Vesterhavet.',angle:.143,pitch:.782,view:36.7,panY:-1.46,width:50,factor:.98,terrain:'vest',
    route:[[23.56,-2],[14.39,-1.39],[11.64,4.14],[13.52,10.31],[5.52,10.55],[2.66,4.06],[-3.56,6.17],[-7.77,10.8],[-13.52,7.47],[-12.2,-1.09],[0,-1.14],[0,-4.65]],
    pads:[[17.28,1.78],[8.31,2.2],[8.55,7.32],[-1.1,1.74],[-5.33,3.03],[-9.34,6.48],[-15.34,3.59],[3.77,-4.41,1.28],[-8.23,-4.24,1.46]],
    intro:'Vind, lys og et helt fyr på flyttefod.',
    focus:[[0,6.83,-6.72,16.3,.37],[-5,3.58,-5.83,26,.76],[0,11.1,-6.72,9,.38]],
    kort:[
      kort(fyr,'Et lys på kysten','I julen 1900 lyste fyret ved Rubjerg Knude for første gang. På det tidspunkt lå tårnet cirka 200 meter fra havet. Lyset kunne ses mere end 42 kilometer væk.','Hvornår lyste fyret første gang?',['I 1700','I 1900','I 2000'],1),
      kort(flyt,'Et fyr flytter hjemmefra','Havet gnavede sig år for år ind i kysten. Den 22. oktober 2019 flyttede man hele Rubjerg Knude Fyr længere ind i landet for at redde det fra at styrte i havet.','Hvorfor måtte fyret flytte?',['Der kom en vej','Der kom en skov','Kysten forsvandt'],2),
      kort(fyr,'Lyset vender indad','Øverst i fyret sidder et kunstværk fra 2016. Kunstværkets prisme kaster dagslyset ned i tårnet gennem en skakt med spejle. Før lyste fyret ud over vandet.','Hvor sendes lyset nu hen?',['Ned i tårnet','Ud på havet','Op på himlen'],0)],
    paint(c){
      c.save();c.fillStyle='#edd8a3';c.fillRect(-32,-32,64,64)
      for(let j=0;j<17000;j++){
        c.fillStyle=j%2?'#c2986336':'#fff6d754'
        c.beginPath();c.ellipse(31*Math.cos(j*2.169),31*Math.sin(j*3.721),.061+.27*Math.abs(Math.sin(j)),.036,.32,0,6.29);c.fill()
      }
      water(c,[[-32,-32],[-9,-32],[-9,-17],[-14,-13],[-15,-5],[-18,3],[-18,9],[-11,14],[-9,17],[-9,33],[-33,33]])
      c.restore()
    }},
  {name:'Utzon Center',subtitle:'Bevar roen på Aalborgs havnefront.',angle:-.19,pitch:.845,view:36.4,width:50,factor:1.083,terrain:'vest',
    route:[[-22.9,5.25],[-16.04,5.25],[-16,-3],[-11.6,.59],[-9.74,9.61],[.66,9.61],[.66,3.41],[8.6,3.41],[10.58,10.69],[16.55,7.42],[15.67,-.59],[0,-.59],[0,-3.46]],
    pads:[[-18.75,1.33],[-13.15,3.28],[-6.1,5.82],[-2.63,2.42],[4.41,6.75],[12.79,4.2],[18.66,3.07],[-9.5,-3.59,2.5],[6.37,-3.59,2.5]],
    intro:'Sølvfarvede tage mellem byen og Limfjorden.',
    focus:[[0,1.5,-7.48,18,1.09],[4.48,3,-9.6,13,.4],[-4.14,2.75,-10.65,14,.62]],
    kort:[
      kort(utzon,'Læ midt i huset','Prøv at finde gården midt i huset. Jørn Utzon vidste, hvor meget det kan blæse ved Limfjorden. Han gav centret en gård med en glasgang omkring, der forbinder rummene.','Hvad finder man midt i centret?',['En scene','Et fyrtårn','En gård'],2),
      kort(utzon,'Far og søn tegnede sammen','Kig efter de høje, buede tage. Arkitekten Jørn Utzon tegnede centret i Aalborg sammen med sin søn Kim. Huset ved fjorden blev Jørn Utzons sidste værk.','Hvem tegnede Jørn Utzon sammen med?',['Sin søn Kim','Sin far Aage','Sin bror'],0),
      kort(utzon,'På havnen som barn','Følg tagene ned mod fjorden. Jørn Utzon voksede op med skibe på havnen i Aalborg. Hans far Aage tegnede sejlbåde og inspirerede sin søn til at arbejde med former.','Hvad tegnede Jørns far?',['Kirketårne','Sejlbåde','Rådhuse'],1)],
    paint(c,m){
      square(c,m,-23,-15,46,16.3);square(c,m,-3.2,-6,6.4,9.4)
      water(c,[[-33,-33],[33,-33],[33,-13.7],[-33,-13.7]])
      for(let i=0;i<8;i++)square(c,'#dec898',-21+i*5.7,12.9,4.1,.72)
    }},
  {name:'Jellingmonumenterne',subtitle:'Vogt runestenene mellem de to høje.',angle:.106,pitch:.818,view:38,width:50,factor:1.064,terrain:'vest',
    route:[[-23.31,5.53],[-16.66,5.53],[-12.89,1.11],[-7.42,1.83],[-9.51,9.2],[-2.8,11.61],[4.42,8.98],[13.89,10.61],[16.53,4.37],[10.79,1.87],[5.2,4.23],[0,2.33],[0,-2.75]],
    pads:[[-17.42,1.68],[-12.79,5.23],[-5.32,6.12],[-3.58,.44],[1.57,6.3],[8.34,6.61],[13.28,6.61],[-7.32,-2.09,1.01],[6.6,-.63,1.01]],
    intro:'To runesten, en hvid kirke og et landskab af fortællinger.',
    focus:[[0,1.7,-3.54,8.23,.292],[0,1.83,-6.17,40,.75],[0,2.54,-8.85,15,.41]],
    kort:[
      kort(jelling,'To sten med en historie','Se den store og den lille runesten ved kirken. Med billeder og runer fortæller monumenterne i Jelling om Danmark og om, hvordan danskerne blev kristne.','Hvor mange runesten står ved kirken?',['To','Tre','Fire'],0),
      kort(jelling,'En plads til verdensarven','Følg de to grønne høje med øjnene. I 1994 kom monumenterne i Jelling på UNESCOs verdensarvsliste. Det var allerførste gang, at et dansk sted blev optaget.','Hvornår kom Jelling på listen?',['I 1849','I 1994','I 2019'],1),
      kort(jelling,'Før stenkirken','Den hvide kirke midt mellem højene har en lang historie. De ældste dele af stenkirken er fra 1000-tallet. Før den stod der en bygning af træ på stedet.','Hvilket materiale brugte man til forgængeren?',['Glas','Mursten','Træ'],2)],
    paint(c,m){
      square(c,m,-4.27,-14,8.54,15.33)
      for(let s of [-1,1]){
        square(c,'#d7c791',s*5.23-.67,-17,1.34,17)
        square(c,'#d7c791',s*11.18-5.22,-14.5,10.44,1.3)
      }
    }}
]
