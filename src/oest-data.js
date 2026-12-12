// Kort, kamerafokus og terræn er adskilt fra WebGL, så ruterne også kan testes i Node.
const hus=['H.C. Andersens Hus','https://hcandersenshus.dk/h-c-andersens-hus/']
const bro=['Storebælt','https://storebaelt.dk/om-storebaelt/fakta-historie/']
const ring=['Trap Danmark','https://trap.lex.dk/Trelleborg']
const kirke=['Roskilde Domkirke','https://roskildedomkirke.dk/fileadmin/user_upload/filarkiv/Billeder/Kontakt/baggrund_og_fun_facts.pdf#page=1']
const taarn=path=>['Rundetårn','https://www.rundetaarn.dk/'+path+'/']
const geo=['GeoCenter Møns Klint','https://moensklint.dk/fossiler-og-danekrae/']
const ruin=['Naturstyrelsen','https://naturstyrelsen.dk/find-et-naturomraade/naturguider/bornholm/hammershus/oplevelser']
function kort([kilde,url],titel,tekst,sporgsmaal,svar,rigtigt){return {titel,tekst,kilde,url,sporgsmaal,svar,rigtigt}}
function polygon(ctx,c,points){
  ctx.fillStyle=c;ctx.beginPath()
  points.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z))
  ctx.closePath();ctx.fill()
}
function sea(ctx,area){
  ctx.save()
  const g=ctx.createLinearGradient(-7,-12,18,24)
  g.addColorStop(0,'#247c9b');g.addColorStop(.47,'#27a9b5');g.addColorStop(1,'#156999')
  polygon(ctx,g,area)
  for(const [w,c] of [[3.5,'#33ccc944'],[1.9,'#5ae1c96a'],[.6,'#cbfff69a']]){
    ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()
  }
  ctx.clip()
  let s=40291
  const r=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
  for(let i=0;i<13000;i++){
    ctx.fillStyle=r()<.61?'#bcffff49':'#03507340'
    ctx.beginPath();ctx.ellipse(64*r()-32,64*r()-32,.04+r()*.54,.018+r()*.054,-.18,0,Math.PI*2);ctx.fill()
  }
  ctx.restore()
}
function ellipse(ctx,c,x,z,w,d){
  ctx.beginPath();ctx.ellipse(x,z,w,d,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()
}
const circle=Array.from({length:13},(_,i)=>[-11.55*Math.cos(i*Math.PI/8),11.55*Math.sin(i*Math.PI/8)])
export const oestData=[
  {
    name:'H.C. Andersens Hus',subtitle:'Pas på det gule hjørnehus i Odense.',
    angle:-.16,pitch:.78,view:35.5,width:49,factor:1.04,terrain:'oest',
    route:[[-22,5],[-14,5],[-14,-1.7],[-6,-1.7],[-6,9.3],[5,11.1],[12.9,8.6],[12.9,3],[6.4,3],[5.3,-1.8],[10.65,-1.8],[10.65,-3.95]],
    pads:[[-17.42,.84],[-9.82,1.3],[-9.62,7.36],[-2.8,7.11],[4.42,7.02],[9.63,6.17],[15.85,5.1],[2.12,-.7],[-6.93,-5.7,3.55],[15.14,-4.16,2.52]],
    intro:'Fra digterens fødehjem til runde pavilloner i haven.',
    focus:[[11.29,1.35,-5.14,10,.42],[-2.1,2.6,-7.3,25,.75],[-.25,1,3.34,9.9,.83]],
    kort:[
      kort(hus,'Det gule hjørnehus','Kig efter det lille gule hus i Hans Jensens Stræde. Her blev H.C. Andersen født i et af de små værelser den 2. april 1805. Selve huset er fra 1799.','Hvornår blev H.C. Andersen født?',['1799','1805','1908'],1),
      kort(hus,'En have med huse','De runde pavilloner og haven er tænkt som én oplevelse. Den japanske arkitekt Kengo Kuma og hans tegnestue stod bag det nye museum, der åbnede i 2021.','Hvem tegnede det nye museum?',['Arne Jacobsen','Jørn Utzon','Kengo Kuma og hans tegnestue'],2),
      kort(hus,'Eventyr på papir','Kan du finde svanen i spillets havedam? På museet kan du se, hvordan digteren også skabte billeder. Samlingen rummer hans originale papirklip og tegninger.','Hvad lavede Andersen selv?',['Papirklip','Glasmosaikker','Bronzeskulpturer'],0)
    ],
    paint(c,stone,grass){
      c.fillStyle=stone;c.fillRect(-32,-32,64,64)
      ellipse(c,grass,-2,1.1,19.65,13.43)
      ellipse(c,'#e1c286',-.4,3.46,3.63,2.58)
      ellipse(c,'#2fb4b3',-.4,3.46,3.39,2.34)
      ellipse(c,'#218b9d',-.55,3.42,2.98,2.03)
    }
  },
  {
    name:'Storebæltsforbindelsen',subtitle:'Hold vejen til Sprogø åben.',
    angle:-.14,pitch:.727,view:36.4,width:53,factor:.972,terrain:'oest',
    route:[[-24,-4.45],[15.7,-4.45],[18.9,1.4],[15.9,9.76],[7.75,11.25],[.5,9.54],[-1.2,3.81],[3.3,1.4],[9.71,2.1],[9.71,4.63]],
    pads:[[-13.55,-7.45,.65],[-5.28,-1.45,.65],[1,-7.45,.65],[7.95,-1.45,.65],[14.21,.12],[14.83,6.12],[6.77,8.1],[2.71,5.41],[-4.32,5.2],[11.39,8.35]],
    intro:'Følg hængebroens kabler over bæltet til Sprogø.',
    focus:[[-10.9,4.55,-4.45,17,.47],[-3,5.3,-4.45,26,.42],[9.6,2.5,5.4,18,.64]],
    kort:[
      kort(bro,'Højt over vandet','De to store tårne på Østbroen hedder pyloner. Hver af dem er 254 meter høj. De blev støbt på stedet, og holdet byggede fire meter ad gangen.','Hvor høje er pylonerne?',['254 meter','54 meter','154 meter'],0),
      kort(bro,'Et langt spring','Følg kablerne fra den ene pylon til den anden. Mellem de to tårne er der et frit spænd på 1.624 meter. På hver side kommer endnu et spænd på 535 meter.','Hvor langt er det frie spænd i midten?',['254 meter','535 meter','1.624 meter'],2),
      kort(bro,'Øen der voksede','På Sprogø mødes broer og tunnel. I løbet af byggeriet voksede øen, så den i dag er omkring fire gange så stor som før. Her lever blandt andet den grønbrogede tudse.','Hvor stor blev Sprogø i forhold til før?',['Dobbelt så stor','Omkring fire gange så stor','Omkring ti gange så stor'],1)
    ],
    paint(c,stone,grass){
      sea(c,[[-36,-36],[36,-36],[36,36],[-36,36]])
      ellipse(c,'#9b917b',9.5,4.04,15.1,11.68)
      ellipse(c,'#ecd6a5',9.5,4.04,14.9,11.44)
      ellipse(c,grass,9.5,4.04,14.56,11.07)
      c.fillStyle='#8c9398';c.fillRect(-32,-6.69,47.55,4.48)
      c.fillStyle='#545b61';c.fillRect(-32,-6.49,47.55,4.08)
      for(let x=-32;x<15.2;x+=1.36)for(let s of [-1,1]){
        c.fillStyle='#fff8e9';c.fillRect(x,-4.47+1.81*s,.7,.073)
      }
    }
  },
  {
    name:'Trelleborg',subtitle:'Beskyt ringborgens midte ved Slagelse.',
    angle:-.08,pitch:.984,view:39.1,width:51,factor:1.046,terrain:'oest',
    route:[[-22.98,0],...circle,[0,0]],
    pads:[[-15.04,3.71,1.19],[-9.14,-3.1],[-5.29,6.46],[-.21,8.03],[6.42,5.76],[8.55,.37],[6.13,-6.26],[2.62,-8.4],[-3.14,-4.53],[14.34,-3.75,1.19]],
    intro:'Læs vikingernes grundplan i græsset.',
    focus:[[0,.45,0,40,1.31],[-4.61,.3,-4.61,12,1.1],[-18.71,1.3,-8.44,11,.59]],
    kort:[
      kort(['Nationalmuseet','https://natmus.dk/historisk-viden/danmark/oldtid-indtil-aar-1050/vikingetiden-800-1050/magt-og-aristokrati/trelleborg/?force=desktop'],'Porte som et kompas','Trelleborg er en af vikingetidens ringborge. Kig rundt langs den cirkelrunde vold. Portene vender omtrent mod nord, syd, øst og vest, som retningerne på et kompas.','Hvor mange porte havde ringborgen?',['To','Seks','Fire'],2),
      kort(ring,'Huse tegnet i græsset','Inden for volden var der fire kvarterer med fire langhuse i hvert. I dag markerer små cementklodser i stolpehullerne, hvor husene stod.','Hvor mange langhuse lå inden for volden?',['Seksten','Otte','Fire'],0),
      kort(ring,'De buede vægge','Det lange hus uden for ringen er en rekonstruktion. Vikingernes huse var omtrent 29 meter lange med buede langsider.','Hvilken form havde husenes langsider?',['Helt lige','Buede','Savtakkede'],1)
    ],
    paint(c,stone,grass){
      sea(c,[[-33,-18],[-18,-23],[-12,-20],[0,-19],[7,-22],[14,-22],[24,-25],[32,-23],[32,-32],[-32,-32]])
      ellipse(c,'#708937',0,0,16.33,16.33)
      ellipse(c,grass,0,0,14.2,14.2)
      c.fillStyle='#b9b26a';c.fillRect(-16,-.58,32,1.16);c.fillRect(-.58,-16,1.16,32)
      ellipse(c,'#b1b15b',-18.7,-8.5,5.71,3.79)
    }
  },
  {
    name:'Roskilde Domkirke',subtitle:'Hold vejen til kongeporten fri.',
    angle:-.128,pitch:.765,view:40.5,width:49,panY:-2.16,factor:1.126,terrain:'oest',
    route:[[-22.1,-4.7],[-13,-4.7],[-13,4.87],[-5.52,4.87],[-4.58,11.31],[13.07,11.31],[16.4,5.2],[16.4,-3.86],[10.09,-3.86],[10.09,.51],[-5.51,.51],[-6.23,-2.62]],
    pads:[[-16.1,-1.1],[-9.96,1.23],[-8.75,8.01],[-1.96,4.56],[4.77,8.39],[12.39,5.46],[13.07,-.63],[7.39,-3.38],[7.29,-6.83,4.71],[.45,8.93]],
    intro:'Se tvillingespir, røde tegl og kapeller fra mange tider.',
    focus:[[-5.1,12.363,-4.42,16.9,.315],[-2.74,4.44,-4.05,13,.4],[1.54,3.2,-6.33,27,.73]],
    kort:[
      kort(kirke,'Tvillinger over byen','To høje spir kendetegner Roskildes profil. I 1635 fik Christian 4. sat spir på domkirkens tårne. Så nåede de helt op i 82,5 meters højde.','Hvem fik sat spir på tårnene?',['Frederik 7.','Christian 4.','Harald Blåtand'],1),
      kort(kirke,'En pote i tegl','Der er omkring 2,5 millioner røde teglsten i domkirken. Én af dem gemmer et særligt aftryk. En hund satte sin pote i leret, formentlig helt tilbage i 1100-tallet.','Hvad satte spor i en af stenene?',['En hundepote','En hestehov','En fuglefod'],0),
      kort(kirke,'En hel tidsrejse','Kig efter de forskellige tage langs kirkens sider. Som kongelig gravkirke har domkirken fået mange kapeller. De fortæller tilsammen om 800 års arkitektur.','Hvorfor kom så mange kapeller til?',['For at opbevare korn','For at huse byens skole','Kirken er kongelig gravkirke'],2)
    ],
    paint(c,stone,grass){
      c.fillStyle=stone;c.fillRect(-32,-32,64,64)
      ellipse(c,grass,-1.67,-9.41,16.19,9.55)
      for(const [x,z,w,d] of [[-10.45,8.88,9.8,4.53],[5.49,5.42,18.16,7.22],[-17,2,4,8]]){
        c.beginPath();c.roundRect(x-w/2,z-d/2,w,d,1.39);c.fill()
      }
    }
  },

  {
    name:'Rundetårn',subtitle:'Beskyt stjernekikkerten over Købmagergade.',
    angle:-.255,pitch:.766,view:35.76,width:50,factor:1.101,terrain:'oest',
    route:[[-22,1.3],[-13.65,1.3],[-12.4,9.98],[10.23,9.98],[15.7,6.45],[15.7,-2.14],[10.14,-2.14],[9.83,4.21],[-6.2,4.21],[-7.87,-1.47],[-3.4,-1.47]],
    pads:[[-16.1,5.55],[-10.56,-.92],[-8.37,7.36],[-1.88,7.1],[5.49,7.17],[12.4,4.99],[12.76,.08],[6.02,1.07],[-2.65,1.59],[1.09,-3.62,7.36]],
    intro:'Fra den gyldne rebus til et kig ud i verdensrummet.',
    focus:[[-3.42,6.89,-1.65,9.85,.29],[-3.42,3.27,-3.9,14.18,.43],[-3.4,10.96,-4.3,9.65,.67]],
    kort:[
      kort(taarn('article/film-fra-rundetaarn'),'Kongens gåde','Se de gyldne tegn højt oppe på facaden. De er en rebus, en slags billedgåde. Kongen, Christian 4., tegnede selv en skitse til den.','Hvem lavede skitsen til rebussen?',['H.C. Andersen','Christian 4.','Tycho Brahe'],1),
      kort(taarn('intro/sneglegangen'),'Rundt og rundt','Inden bag de runde mure snor Sneglegangen sig om en hul kerne. Man når syv og en halv omgang, før man kommer til de sidste trapper op til toppen.','Hvor mange gange snor gangen sig om kernen?',['To og en halv','Fem','Syv og en halv'],2),
      kort(taarn('intro/observatoriet'),'En kuppel til stjernerne','På toppen står en lille rund bygning med en kuppel. Det er observatoriet. Her kan man på udvalgte dage kigge ind og se den store linsekikkert.','Hvad står under kuplen?',['En linsekikkert','En døbefont','En gammel møllesten'],0)
    ],
    paint(c,stone,grass){
      c.fillStyle=stone;c.fillRect(-32,-32,64,64)
      for(let x=-28;x<28;x+=6.8){
        c.fillStyle='#59483846';c.fillRect(x,-21,.12,44)
        c.fillStyle='#fff0e078';c.fillRect(x+.12,-21,.084,44)
      }
      c.fillStyle=grass;c.beginPath();c.roundRect(2.17,-13,15.92,8.68,.7);c.fill()
    }
  },
  {
    name:'Møns Klint',subtitle:'Følg vandkanten til trappen gennem bøgeskoven.',
    angle:-.126,pitch:.79,view:36.4,width:51,factor:.992,terrain:'oest',
    route:[[-22,4.59],[-13.42,4.59],[-12.73,-3.45],[-6.65,-3.45],[-5.48,3.25],[-1.35,7.75],[6.73,7.53],[10.76,3.37],[16.66,3.37],[16.66,-3.09],[10.64,-3.09],[9.73,1.02],[2.5,1.02],[2.5,-4.98]],
    pads:[[-16.48,.06],[-9.84,.77],[-7.89,5.81],[-3.33,-1.39],[-.12,3.45],[5.95,4.45],[12.01,6.07],[13.31,.27],[6.41,-2.76],[.21,-4,1.11]],
    intro:'Kridt, bøgeskov og levn fra et urgammelt hav.',
    focus:[[-7.84,4.71,-7.2,17,.47],[3.57,3.76,-6.59,14.3,.51],[14.73,.39,6.28,8.86,.97]],
    kort:[
      kort(['Naturstyrelsen','https://naturstyrelsen.dk/vildere-natur/planer-for-naturen/driftsplaner/storstroem/omraadeplaner-for-storstroem/moens-klint'],'Hvidt over blåt','Den stejle væg over vandet er dannet af hvidt kridt. Hvor klinten er højest, rejser den sig op til 128 meter over havet. Ovenpå vokser bøgeskov.','Hvad gør klinten hvid?',['Kridt','Sne','Marmor'],0),
      kort(geo,'Trappen til stranden','I spillet tager vi en genvej. Fra GeoCenter Møns Klint kan man i virkeligheden gå hele 497 trin ned til stranden. Herfra kan man se klinten nedefra.','Hvor mange trin er der fra centret ned til stranden?',['97','497','1.497'],1),
      kort(geo,'Havets gamle gæster','Se det forstørrede søpindsvin på stranden i spillet. I skrivekridtet findes fossiler af blandt andet søpindsvin fra et hav, der var her for 70 millioner år siden.','Hvem levede i Kridthavet?',['Bævere','Rådyr','Søpindsvin'],2)
    ],
    paint(c){
      c.fillStyle='#e2d3ab';c.fillRect(-32,-8,64,40)
      polygon(c,'#bab9a6',[[-33,-9],[31,-9],[31,-3],[17,-6],[5,-3],[-2,-1],[-12,-5],[-25,-2],[-33,-3]])
      sea(c,[[-35,6.2],[-26,8.66],[-17,7.28],[-13,9.79],[-8,8.16],[-6,8.14],[-1,11.06],[6,10.72],[12,7.02],[17,7.98],[22,5.16],[35,6.91],[35,34],[-35,34]])
    }
  },
  {
    name:'Hammershus',subtitle:'Nå gennem borggårdene på Bornholm.',
    angle:-.127,pitch:.805,view:36.9,width:51,factor:1.17,terrain:'oest',
    route:[[22.6,-4.15],[10.72,-4.15],[10.72,10.55],[-12.25,10.55],[-15.74,7.7],[-15.74,1.81],[-7.67,1.81],[-7.67,6],[4.29,6],[4.29,-.22],[-2.68,-.22],[-2.68,-3.41]],
    pads:[[15.39,-1.15],[8.09,.69],[7.73,7.76],[-.95,8.29],[-10.95,6.12],[-12.72,-1.42,1.12],[-4.53,2.26],[1.27,2.64],[1.39,-2.82,1.73],[13.91,5.72]],
    intro:'En slotsgård over Østersøen og et tårn uden tag.',
    focus:[[-11.12,2,-9.6,25,.66],[-2.67,4.85,-5.7,13,.4],[-12.89,2.48,-9.62,13.75,.44]],
    kort:[
      kort(ruin,'Højt over Østersøen','Se ud over klippen mod havet. Middelalderens bygmestre valgte et usædvanligt højt sted til Hammershus. Klippeknolden rejser sig 70 meter over vandet.','Hvor højt ligger Hammershus over havet?',['17 meter','170 meter','70 meter'],2),
      kort(ruin,'Hvem skrev på borgen?','Det store firkantede tårn kaldes Manteltårnet. Blandt tårnets rum var en sal til fine besøg og en skriverstue, hvor man holdt styr på borgens sager.','Hvor lå skriverstuen?',['I Manteltårnet','I besøgscentret','Under Slotsbroen'],0),
      kort(ruin,'En kirke på borgen','I den nordvestlige del af Mantelgården lå engang et kapel. Derfor kalder man den del for kirkefløjen. Ovenover lå blandt andet kongesalen.','Hvilket rum gav kirkefløjen navn?',['Kongesalen','Kapellet','Skriverstuen'],1)
    ],
    paint(c,stone){
      sea(c,[[-35,-35],[35,-35],[35,-20],[14,-18.4],[2,-17],[-12,-16.13],[-18,-14.53],[-20.16,-7.1],[-21.45,2],[-19.56,6.45],[-22,14.41],[-23,34],[-35,34]])
      c.fillStyle=stone;c.beginPath();c.roundRect(-14.55,-12.1,14.72,11.25,1.52);c.fill()
    }
  }
]
