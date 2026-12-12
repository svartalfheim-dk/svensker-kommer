import {maps} from './game.js'
// Samme rækkefølge som maps i game.js. rigtigt er et indeks i svar, begyndende med 0.
export const steder = [
  {
    intro: 'Fra kronerne højt på spiret til en konge til hest.',
    kort: [
      {
        titel: 'Der manglede to kroner',
        tekst: 'Se de tre kroner øverst på spiret. Arkitekt Thorvald Jørgensen tegnede tre kroner, men pengene rakte kun til én, da slottet stod færdigt i 1928. Først i 1934 fik tårnet de sidste to.',
        kilde: 'Folketinget',
        url: 'https://www.ft.dk/da/taarnetgl/historien',
        sporgsmaal: 'Hvor mange kroner havde spiret i 1928?',
        svar: ['Tre', 'Én', 'To'],
        rigtigt: 1
      },
      {
        titel: 'Kongen på hesten',
        tekst: 'Find rytteren foran slottet. Det er Frederik 7. Statuen minder om den 5. juni 1849, da han skrev under på Danmarks første grundlov her på Christiansborg.',
        kilde: 'Folketinget',
        url: 'https://www.ft.dk/folkestyret/folketinget-og-christiansborg/christiansborgs-historie',
        sporgsmaal: 'Hvad skrev rytteren under på i 1849?',
        svar: ['En fredsaftale', 'En byggeplan', 'Grundloven'],
        rigtigt: 2
      },
      {
        titel: 'En balkon med en opgave',
        tekst: 'Kig lige over den store port. Den 14. januar 2024 klokken tre om eftermiddagen blev Frederik 10. udråbt som konge fra Christiansborgs balkon. Det kaldes en proklamation.',
        kilde: 'Kongehuset',
        url: 'https://www.kongehuset.dk/kalender/proklamation-af-h-m-kong-frederik-10-fra-balkonen-paa-christiansborg-slot',
        sporgsmaal: 'Hvorfra blev Frederik 10. udråbt som konge?',
        svar: ['Fra balkonen', 'Fra tårnet', 'Fra en båd'],
        rigtigt: 0
      }
    ]
  },
  {
    intro: 'Følg pladsens otte sider, og find den skjulte gang.',
    kort: [
      {
        titel: 'Fire huse, én plads',
        tekst: 'Tæl palæerne omkring Frederik 5. til hest. Fire adelsmænd fik hver en grund og skulle bygge ens palæer efter Nicolai Eigtveds tegninger. Tilsammen indrammer husene en ottekantet plads.',
        kilde: 'Kongehuset',
        url: 'https://www.kongehuset.dk/slotte-og-kongeskibet/amalienborg',
        sporgsmaal: 'Hvilken form har pladsen mellem palæerne?',
        svar: ['En cirkel', 'En sekskant', 'En ottekant'],
        rigtigt: 2
      },
      {
        titel: 'Den skjulte vej over gaden',
        tekst: 'Se efter det grønne tag på søjler mellem to palæer. Inde i Kolonnaden går en løngang i første sals højde. Her kunne man gå fra Schacks til Moltkes Palæ, mens trafikken fortsatte nedenunder.',
        kilde: 'Kongehuset',
        url: 'https://www.kongehuset.dk/slotte-og-kongeskibet/amalienborg',
        sporgsmaal: 'Hvad gemmer Kolonnaden på?',
        svar: ['En løngang', 'En festsal', 'Et klokkeværk'],
        rigtigt: 0
      },
      {
        titel: 'En kuppel på tolv piller',
        tekst: 'Kig forbi palæerne mod Marmorkirkens grønne kuppel. Oprindeligt skulle kuplen spænde 45 meter fra ydermur til ydermur. Den færdige kuppel spænder 31 meter og hviler på tolv piller.',
        kilde: 'Marmorkirken',
        url: 'https://www.marmorkirken.dk/historie',
        sporgsmaal: 'Hvad bærer kuplen i den færdige kirke?',
        svar: ['To tårne', 'Tolv piller', 'Fire buer'],
        rigtigt: 1
      }
    ]
  },
  {
    intro: 'Find møllens trævinger, de røde huse og den gule gård.',
    kort: [
      {
        titel: 'Møllens fem etager',
        tekst: 'Kig efter trævingerne på Kongens Bastion. Kastelsmøllen fra 1847 er en ottekantet hollandsk mølle i fem etager. På tredje etage, kværnloftet, står tre kværne til at male korn.',
        kilde: 'Forsvaret',
        url: 'https://www.forsvaret.dk/da/side/kastellet/mollen/',
        sporgsmaal: 'Hvor i møllen står de tre kværne?',
        svar: ['På tredje etage', 'På første etage', 'På femte etage'],
        rigtigt: 0
      },
      {
        titel: 'Hvor mange stokke?',
        tekst: 'Prøv at tælle de lange røde huse. På Kastellet kaldes de stokke. Bygmesteren Henrik Rüse ville have bygget 16, men der kom kun seks. Først fik de numre, siden navne efter beboerne.',
        kilde: 'Forsvaret',
        url: 'https://www.forsvaret.dk/da/side/kastellet/Vaaningen/',
        sporgsmaal: 'Hvor mange stokke blev der bygget?',
        svar: ['Seksten', 'Seks', 'Otte'],
        rigtigt: 1
      },
      {
        titel: 'Huset med det høje tag',
        tekst: 'Følg vejen til den gule Kommandantgård. Bygningen fra 1725 fik et højt tag med skrå flader til alle fire sider. En gammel smedje på stedet blev genbrugt som sidefløj og senere erstattet.',
        kilde: 'Forsvaret',
        url: 'https://www.forsvaret.dk/da/side/kastellet/kommandantgarden/',
        sporgsmaal: 'Hvad havde den første sidefløj været?',
        svar: ['Et bageri', 'En stald', 'En smedje'],
        rigtigt: 2
      }
    ]
  }
].concat(maps.slice(3))

// Oprindelige idéer til ekstra mekanikker. Banerne er bygget med udfordringerne i quests.js.
export const udflugter = [
  {
    navn: 'Aarhus Rådhus', by: 'Aarhus',
    detalje: 'Efter offentlig debat fik Arne Jacobsens og Erik Møllers rådhus både tårn og marmorbeklædning.',
    ide: 'Vælg en urskive før bølgen, og giv pladserne på den side ekstra fart ved klokkeslag.',
    url: 'https://stadsarkiv.aarhus.dk/nyheder/2019/hvad-var-byraadets-bedste-beslutning-i-1940-erne'
  },
  {
    navn: 'Ribe Domkirke', by: 'Ribe',
    detalje: 'I det 50 meter høje Borgertårn hænger både Mariaklokken og Stormklokken.',
    ide: 'Vælg ét klokkekald pr. bølge, som enten giver et liv tilbage eller bremser hele optoget.',
    url: 'https://www.ribe-domkirke.dk/besoeg/borgertaarnet'
  },
  {
    navn: 'Kronborg', by: 'Helsingør',
    detalje: 'I sit eventyr fra 1846 lod H.C. Andersen sagnhelten Holger Danske sove under slottet.',
    ide: 'Gem søvnpoint over flere bølger, eller væk kæmpen tidligt for et mindre tramp.',
    url: 'https://kronborg.dk/viden/holger-danske'
  },
  {
    navn: 'Egeskov Slot', by: 'Kværndrup',
    detalje: 'To langhuse udgør vandborgen, der hviler på pæle og tværgående egetømmer.',
    ide: 'Byg i spejlede par ved søen for at lade to forskellige tårne dele en opgradering.',
    url: 'https://egeskov.dk/oplevelser/slottet/slottets-arkitektur'
  },
  {
    navn: 'Rubjerg Knude Fyr', by: 'Lønstrup',
    detalje: 'Havet åd sig ind i kysten, så i 2019 blev fyret flyttet længere ind i landet.',
    ide: 'Flyt ét tårn gratis ind i landet før hver varslet ændring af klitkanten.',
    url: 'https://naturstyrelsen.dk/find-et-naturomraade/naturguider/thy-og-vendsyssel/rubjerg-knude-og-rubjerg-klitplantage/oplevelser'
  },
  {
    navn: 'Utzon Center', by: 'Aalborg',
    detalje: 'Jørn og Kim Utzon byggede centret rundt om en gård med læ for vinden fra Limfjorden.',
    ide: 'Vælg mellem stabil fart i gården og skiftende medvind på kajen.',
    url: 'https://utzoncenter.dk/bygningen-93'
  },
  {
    navn: 'Jellingmonumenterne', by: 'Jelling',
    detalje: 'Her står to runesten ved kirken mellem to store høje.',
    ide: 'Lad en glød vandre fra høj til høj, og brug den på den side, der har mest brug for hjælp.',
    url: 'https://slks.dk/omraader/kulturarv/verdensarv/jelling-monumenterne'
  },
  {
    navn: 'H.C. Andersens Hus', by: 'Odense',
    detalje: 'Museet knytter en have og nye bygninger til digterens lille gule fødehjem.',
    ide: 'Fold et papirklip ud mellem bølgerne og se, hvilken af to eventyrstier der åbner.',
    url: 'https://hcandersenshus.dk/h-c-andersens-hus/'
  },
  {
    navn: 'Storebæltsforbindelsen', by: 'Sprogø',
    detalje: 'Sprogø forbinder to broer og en jernbanetunnel mellem Fyn og Sjælland.',
    ide: 'Fordel forsyninger før afgang, så de ankommer på skift med tog og bil.',
    url: 'https://storebaelt.dk/om-storebaelt/fakta-historie/'
  },
  {
    navn: 'Trelleborg', by: 'Slagelse',
    detalje: 'Vikingernes ringborg havde en rund vold med fire overdækkede porte.',
    ide: 'Drej et hold hjælpere en kvart omgang ad gangen mod den næste lysende port.',
    url: 'https://slks.dk/omraader/kulturarv/verdensarv/vikingetidens-ringborge'
  },
  {
    navn: 'Roskilde Domkirke', by: 'Roskilde',
    detalje: 'Generationer har føjet kapeller i forskellige stilarter til den gotiske teglstenskirke.',
    ide: 'Åbn nye pladser i historisk rækkefølge og vælg, hvilken side der udvides først.',
    url: 'https://roskildedomkirke.dk/besoeg/udforsk-domkirken/arkitektur-1'
  },
  {
    navn: 'Rundetårn', by: 'København',
    detalje: 'Sneglegangen snor sig syv en halv gang rundt om tårnets hule kerne.',
    ide: 'Skift mellem spiralens etager, så samme tårn kan dække forskellige omgange.',
    url: 'https://www.rundetaarn.dk/intro/sneglegangen/'
  },
  {
    navn: 'Møns Klint', by: 'Møn',
    detalje: 'Fossiler af blandt andet søpindsvin i skrivekridtet fortæller om et forhistorisk hav.',
    ide: 'Saml forskellige fossilpar på stien og byt et helt par til en midlertidig bonus.',
    url: 'https://moensklint.dk/fossiler-og-danekrae/'
  },
  {
    navn: 'Hammershus', by: 'Bornholm',
    detalje: 'Ruinen ligger på en klippe 70 meter over havet, og Manteltårnet præger slotsgården.',
    ide: 'Brug rundens sten til at samle en miniature af ruinen og få en bonus for hver færdig mur.',
    url: 'https://naturstyrelsen.dk/find-et-naturomraade/naturguider/bornholm/nordbornholm/oplevelser'
  }
]
