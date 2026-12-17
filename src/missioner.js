import {exceptions} from './modtraek.js'

// På de to nye rejser falder tilskuddet efter hvert stop. Dusøren for
// den enkelte svensker og startguldet er det samme hele vejen.
const stopBonus=[90,65,45]

// Id'er, banenumre og hold følger med spilkopien. Rejser uden id er de
// oprindelige tre stop i København.
export const missions={
  kbh:{
    name:'Københavnerrejsen',route:[0,1,2],waves:10,gold:350,lives:20,
    description:'Vind tre baner med den samme helt og fire slags forsvar. Du får nyt guld og nye liv ved hvert stop.',
    tip:'Vælg både et forsvar mod tætte grupper og et til den sidste konge.',
    stops:['Dæk svinget efter broen under de tre kroner.','Dæk to sider af pladsen med samme tårn.','Gem en evne til det andet optog på voldene.']
  },
  bager:{
    name:'Bagerens sidste chance',route:[10],waves:3,gold:150,lives:5,hero:2,types:[11,10,2,4],
    description:'En gratis Kronkringle står ved sidste sving. Hold tre bølger og stop både Fladpakken og de to løbere i den.',
    tip:'Bageren kan nå fire hurtige kast på en fuld bakke. Gem ællingerne til løberne.',
    stops:['Der var engang et lille gult hus. Så duftede der af smør.']
  },
  ski:{
    name:'Den store skitur',route:[7],waves:3,gold:300,lives:1,hero:4,types:[2,8,10,0],
    description:'Hold tre bølger uden at miste liv. Vælg mellem Dybbøl Mølle og Pølsevognen. Sælg for at skifte.',
    tip:exceptions.i.warning+' Ved duften af ristede løg stiller de sig pænt i kø.',
    stops:['Fyret er flyttet. Ingen har husket at sige det til skiklubben.']
  },
  ur:{
    name:'Klokken slår',route:[3],waves:5,gold:400,lives:8,hero:12,types:[0,1,3,4],
    description:'Hold fem bølger med højst tre angribende tårne og én Rådhusklokke.',
    tip:'Stil klokken, så den kan sætte tempoet op for alle tre tårne.',
    stops:['Tårnet var slet ikke med på den første tegning. Nu kommer alle for at se, hvad klokken er.']
  },
  jylland:{
    name:'På tværs af Jylland',route:[4,9,3],waves:10,gold:350,lives:12,stopBonus,
    description:'Vælg én helt og fire forsvar til tre stop. Du må skifte ét forsvar før sidste stop i Aarhus.',
    tip:'Krebs går fri af Tivolikanonen. Midsommerdansere smutter uden om lyn.',
    stops:['Krebsegæster ved Borgertårnet. Lad Livgarden tage sig af kløerne.','Midsommerdansere ved runestenene. Brug andet end lyn.','Knækbrødsvagter og Krebsegæster ved uret. Kombinér Livgarden og Tivolikanonen.']
  },
  eventyr:{
    name:'Fra eventyr til ringborg',route:[10,11,12],waves:10,gold:325,lives:8,hero:2,stopBonus,
    description:'Behold H.C. Andersen og fire valgte forsvar gennem tre kapitler. Du har otte liv ved hvert stop.',
    tip:'Vent med Ællingeflokken, til Fladpakken åbner. Så får du to ællinger for én.',
    stops:['Fikaløbere ved det gule hjørnehus. Vælg Hurtigst.','Luciabærere mellem pylonerne. Solvognen og fyret må have hjælp.','Fladpakker ved ringborgens porte. Dæk det sidste sving.']
  }
}
export const missionFor=trip=>missions[trip.id??'kbh']

// Kaldes én gang ved hvert nyt stop, aldrig ved indlæsning eller nyt forsøg.
export function setupMission(g){
  if(!g.trip)return
  const m=missionFor(g.trip)
  g.coins=m.gold
  g.lives=m.lives
  g.hero=g.trip.hero
  if(g.trip.id==='bager')g.giftTower(12,.5,11)
}

export function missionBuildBlock(g,type){
  if(g.trip?.id==='ski'){
    if(type===8&&g.pads.some(p=>p.tower?.type===10))return 'Sælg Pølsevognen, før du bygger møller.'
    if(type===10&&g.pads.some(p=>p.tower?.type===8))return 'Sælg alle møller, før du bygger Pølsevognen.'
  }
  if(g.trip?.id==='ur'){
    const built=g.pads.filter(p=>p.tower)
    if(type===4&&built.some(p=>p.tower.type===4))return 'Du må kun have én Rådhusklokke.'
    if(type!==4&&built.filter(p=>p.tower.type!==4).length>=3)return 'Tre angribende tårne er grænsen. Opgradér eller sælg.'
  }
  return ''
}

// Første fem figurer går ind sammen. Åbne pakker får egne løbere ud over
// optoget. Lad dem ikke tælle med i forhåndsvisningens faste antal.
const challenges={
  bager:[
    ['Dagens første hold','ssssrssr',1,'Kig på bakken i svinget. Fire kringler giver fire hurtige kast.'],
    ['Ryk tættere sammen','sshhssrrrsshhrrr',.35,'Hjælp bageren med at vinde tid. Prøv en kø ved Pølsevognen.'],
    ['To med det hele','vvhhssrrhhssvrrf',.48,'Stop pakken og begge løbere. Gem Ællingeflokken til pakken åbner.']
  ],
  ski:[
    ['Der er sne i sandet','issrrsssi',.83,exceptions.i.warning+' Vælg mølle eller pølsevogn.'],
    ['Ud i sporet','rrhsssiisshirri',.53,'Stil en garder i svinget, og vælg Hurtigst. Du har kun ét liv.'],
    ['Sidste bakke','vvhhriisshhiiissirrii',.41,'Gem Gefions furer til de bageste skiløbere. Alle skal stoppes.']
  ],
  ur:[
    ['Et slag','hhssrssrrss',.76,'Tre angribende tårne og én klokke er grænsen. Byg tæt.'],
    ['To slag','ssvssvhhhrrssrr',.57,'Tryk på klokken for at se, hvor mange tårne den hjælper.'],
    ['Tre slag','hhhrkvvvksshrhrrr',.47,'Knækbrødsvagter går fri af Livgarden. Lad lynene springe.'],
    ['Fire slag','ccckvhsrckvhkcrrvhr',.45,'Krebsegæster går fri af Tivolikanonen. Opgradér dine tårne.'],
    ['Fyraften','mmmhhhkcccvvvhhkkmmccvrrr',.39,'Lyn virker ikke mod danserne. Brug Paukeslag i den tætte flok.']
  ]
}

// Samme rytme gennem ti kapitler. Hvert stop har sine egne fortropper
// og efternølere. I finalen gemmes de sidste fire r'er til kongens kald.
const chapters=[
  ['Velkomstkomitéen'],
  ['Overhalingsbanen','Skift mål til Hurtigst, hvis løberne smutter forbi.'],
  ['Stamgæster','Dæk to stykker af vejen med samme tårn. Gæsterne kommer igen.'],
  ['Der kommer flere','Gem en evne til det andet optog.'],
  ['Kongen kigger forbi','Kongen kalder ikke på flere løbere denne gang. Vælg Stærkest.'],
  ['Fuld fart frem','Brems flokken, hvor du har flere tårne.'],
  ['Det lange optog','Gem lidt til flokken efter pausen.'],
  ['Halen på optoget','Dæk også det sidste stykke før målet.'],
  ['Sidste udkald','Styrk dit forsvar, før kongen kommer.'],
  ['Kongelig fikapause','Ved halvt liv kalder kongen på fire løbere.']
]
const journeys={
  jylland:[
    ['cssssrssss','ccssrsssrrss','vcscssccsssrhrr','ccrhhsccrrhsshhhr','cvsrssbsccsvssrrrc',
      'rrhcchhssrrccvhhrrc','svvccvvhrrscvvhhccvhrrch','chvhhvccrsvhhssvvccvhhrr',
      'vvhccvvhhhrrccvhhrvvccrrvhhh','cvcbvhhvvvccchhhssvhhhvvccrrhrrrr'],
    ['mssrssssss','mrrsssrrmmmss','vmmsvhrrmmvhhr','hmmmhrvmsrhhmmrhrr','vmrmbsvvhhmmrmsrrr',
      'vhhmmmrrrhhmmvvhhrrhm','vvvmmmhhhrrrmvhmmvvvrrrm','mmmmvrhvmmvhhhhhvvmmmhrvrr',
      'vhvmmmvvhhrmhrrhmmvvrmmvvhmr','mvvmhbhhmmrvvmmmhhhmvvhmmrrhhrrrr'],
    ['kcssssssss','kkccrrssrrcc','vckkhrhvvccshkr','kkckhcchhrskvcrrrh','kvsrcbrrkcvsshvckrr',
      'kkvvhcrrhhcckkrhhccvv','vhhkkccrrcvvkckkhhhhcrrr','vkvvhhckkrcchhvkrrcckhvvhrr',
      'ccckkkrrvhhkkvvcchrvckhhrvvvhhr','kkcvbvvkcckkhhhhccrvvkkchhrrkhrrrr']
  ],
  eventyr:[
    ['rssssssssr','rrrssrsshrrss','vssrrrssrrhvvrr','rrhrhvvrrsshhhrrrr','hhvrrrbhssrrvvhrrrs',
      'rrhrhhhhrrrvvvhhrrrhrr','ssvhrvrrrhhvhrrrrssvvvhrrr','rrrhvvvrrhhrhrrrhhhvssvrrrrr',
      'vvrrrhhhhvvrrrvhhrvrrvvrrrhrrrr','hhhbrrrvvvvhhrrrvvvhhrrrhhrhrrrr'],
    ['lssssrssrs','llssrrhssrrls','llsvhhsrlhrvlr','rrllhvlsvhrlllshrr','lssrbllvvrhsslhlhrr',
      'vlllhhhrrrhllvhllrrrh','hllvhrrvvllrrlllhrvvvhhrr','llllvrrrvvhlhhlvvhrrslllhrvr',
      'lhvhllvvrrvlllhrllvhhvrhhvrlrr','vvllbllvvhhrrvhllllvvvrrhhllhrrrr'],
    ['fssssssss','ssrrsssfhhssr','hvvhssfsvhhrrs','fsshrssfrhvhrhrr','vhhssbfrvvhhsrrf',
      'ffshhrvvrrhhhssfrhhrr','vhvfrrsffshvhrhvvffhhrr','rvvhfffhhrrhvvhhfrrsrrf',
      'hvffrrvhrrrvhhffhvhhrrvfrrh','fhvbffhhhvhhrrfvvvhrhffffrrrr']
  ]
}
export function missionPlan(trip,wave){
  const n=wave-1
  if(challenges[trip.id]){
    const [name,queue,delay,hint]=challenges[trip.id][n]
    return {name,queue,delay,hint}
  }
  const queue=journeys[trip.id][trip.stage][n]
  const [name,tip]=chapters[n]
  const split=wave===4||wave===7?Math.floor(queue.length/2):0
  const hint=tip??missionFor(trip).stops[trip.stage]
  return {name,queue,hint,split,gap:5,delay:Math.max(.35,.76-.045*wave),royal:wave===10}
}

export function failedObjective(g,e){
  if(g.trip.id==='bager'){
    if(e.type==='f')return 'Fladpakken nåede frem i ét stykke. Opgradér bageren, før den kommer.'
    if(e.fragment)return 'En løber smuttede ud af pakken. Brug Ællingeflokken lige efter den åbner.'
  }
  if(g.trip.id==='ski'&&e.loss)return 'Én forbi er én for meget. '+exceptions.i.warning+' Prøv at bremse dem med Gefions furer.'
  return ''
}
