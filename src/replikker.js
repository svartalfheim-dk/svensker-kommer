// Svenskernes replikker. Korte nok til én linje i de små talebobler.
export const lines={
  s:[
    'Anfall! I tur och ordning!',
    'Har alla tagit en kölapp?',
    'Lagom fort, för tusan!',
    'Jag har bokat tvättid!',
    'Ska vi samåka hem?',
    'Min älg står på tomgång!',
    'Vem tog min reflexväst?',
    'Är det här kräftskivan?',
    'Hem i tid till Mello!',
    'Räknas det här som friskvård?',
    'Vi tog bron!'
  ],
  r:[
    'Siste man kokar kaffe!',
    'Jag springer på bryggkaffe!',
    'Ur vägen! Nybakade bullar!',
    'Påtår ingår väl?',
    'Jag tar en bulle för laget!',
    'Vem har ätit upp mitten?!',
    'Sju sorters kakor. Minst.',
    'Min termos läcker! SPRING!',
    'Danskt wienerbröd? Förrädare!',
    'Vem la russin i min bulle?!',
    'Fika om fem minuter!'
  ],
  h:[
    'Jag är faktiskt av trä!',
    'Inte i vattnet! Jag sväller!',
    'Jag får stickor i hovarna!',
    'Var är min lilla röda stuga?',
    'Jag gnäggar på dalmål!',
    'Bromsa! Jag är nymålad!',
    'Jag tål inte sandpapper!',
    'I mitt förra liv var jag tall.',
    'Havre? Jag bad om havrelatte!',
    'Höger, sa jag! Andra höger!',
    'Full fart, lilla hästen!'
  ],
  v:[
    'Det här är min fikabricka!',
    'Rör inte mitt knäckebröd!',
    'Jag har sill bakom skölden.',
    'Ska vi ta det på nästa möte?',
    'Jag står först. Tyvärr.',
    'Finns den i falurött?',
    'Jag byggde den själv. Nästan.',
    'Var ska sista skruven sitta?',
    'Skydda smörgåstårtan!',
    'Tyst! Jag hör en osthyvel.',
    'Var är min kanelbulle?'
  ],
  b:[
    'JAG tar sista bullen!',
    'Knäböj för Kung Kanel!',
    'Mitt rike för en osthyvel!',
    'Jag dubbar dig till räkmacka!',
    'Mer pärlsocker åt folket!',
    'Vem har strukit min mantel?',
    'En tron i ek. Med förvaring.',
    'Jag kräver kunglig påtår!',
    'Glasyr?! På MIN bulle?!',
    'Jag kom, jag såg, jag fikade.',
    'Det heter Köpenhamn!'
  ]
}

export const exchanges=[
  ['Hur får vi med oss allt?', 'Jag tog stora IKEA-kassen.'],
  ['Kungen tappade en krona!', 'Jag swishar honom.'],
  ['Är det här kön till Danmark?', 'Nej, det är kön till kön.'],
  ['Är vi i Danmark snart?', 'Vi ÄR i Danmark, Bosse.'],
  ['Ska vi springa om?', 'Nej, de var ju här först.'],
  ['Vem tog sista bullen?', 'Jag tog bara halva halvan!'],
  ['Var det där åska?', 'Nä, jag öppnade sillen.'],
  ['Kan vi skynda oss?', 'Vi måste rösta om det.'],
  ['Vem har kartan?', 'Den låg i första paketet.'],
  ['Kan nån här danska?', 'Jag kan beställa öl.'],
  ['Vem är det som bestämmer?', 'Vi turas om på torsdagar.'],
  ['Var parkerade du älgen?', 'Bredvid den andra älgen.'],
  ['Vad gör vi om de säger nej?', 'Då skriver vi en arg lapp.'],
  ['Är alla med?', 'Nej, hälften vabbar.'],
  ['Vad heter du?', 'Glenn. Vi heter alla Glenn.'],
  ['Hur långt är det kvar?', 'Två mil och tre fikaraster.']
]

// Samme navne som på Danmarkskortet, uafhængigt af banernes rækkefølge.
export const local={
  'Christiansborg':'Jag motionerar om fika!',
  'Amalienborg':'Fyra slott?! Vi sa ju lagom!',
  'Kastellet':'En pepparkaksstjärna!',
  'Aarhus Rådhus':'Klockan är halv fika!',
  'Ribe Domkirke':'Vem glömde spiran i paketet?',
  'Kronborg':'Att fika eller inte fika?',
  'Egeskov Slot':'En älg i vallgraven?!',
  'Rubjerg Knude Fyr':'Vem gav fyren rullskidor?',
  'Utzon Center':'Vem hyvlade taket?',
  'Jellingmonumenterne':'Runor? Läs högt, Rune!',
  'H.C. Andersens Hus':'Sagan om den fula köttbullen!',
  'Storebæltsforbindelsen':'Öresundsbron IGEN?!',
  'Trelleborg':'Trelleborg? Vi är ju hemma!',
  'Roskilde Domkirke':'Fler kungar än i Tre Kronor!',
  'Rundetårn':'En kanelbulle man kan gå i!',
  'Møns Klint':'Ett helt berg av filmjölk!',
  'Hammershus':'Vem slängde bygganvisningen?!'
}

export const reactions={
  duck:['Kvackom är bäst!', 'Jag sa ANFALL, inte ANKA!', 'Har jag fått näbb nu också?', 'Kvack! Förlåt. Kvack.'],
  dragon:['Vem har snöret till draken?', 'En flygande falukorv!', 'Den där älgen har vingar!', 'Rädda kanelbullarna!'],
  frost:['Åh, svensk midsommar!', 'Äntligen badväder!', 'Som i juli i Kiruna!', 'Fram med skridskorna!'],
  wind:['Nästa hållplats Malmö!', 'Nu backar vi in i Danmark!', 'Håll i midsommarkransen!', 'Vem satte på hårtorken?!']
}

// En plan pr. bølge. Et svar tager sin egen tur, og kongen får ordet ved ankomst.
const plans=[
  ['pair','s'],['local','r'],['v','s'],['h','r'],['s','b'],
  ['pair','h'],['v','r'],['h','pair'],['b','r'],['b','v']
]

export class Banter{
  constructor(){
    this.rounds=new WeakMap()
    this.bags=new Map()
  }
  pick(pool){
    // Træk uden tilbagelægning. Undgå også gengangere, når bunken fyldes igen.
    let bag=this.bags.get(pool)
    if(!bag){
      bag={left:[],last:null}
      this.bags.set(pool,bag)
    }
    if(!bag.left.length)bag.left=[...pool]
    let i=Math.floor(Math.random()*bag.left.length)
    if(bag.left.length===pool.length&&bag.left[i]===bag.last)i=(i+1)%pool.length
    bag.last=bag.left.splice(i,1)[0]
    return bag.last
  }
  next(g,dt){
    if(g.state!=='running')return
    let round=this.rounds.get(g)
    if(round?.wave!==g.wave){
      round={wave:g.wave,plan:[...plans[g.wave-1]],wait:.12,count:0,reacted:false}
      this.rounds.set(g,round)
    }
    if((g.enemies.length>=14&&round.count>=1&&!round.answer&&round.plan[0]!=='b')||round.count>=3||(round.wait-=dt)>0||!g.enemies.length)return
    const party=g.enemies
    const other=party.find(e=>e!==round.last)
    const say=(actor,text,reply=false)=>{
      // Brug læsetid i virkelige sekunder, også ved 3× spiltempo.
      const life=round.answer ? 1.58+text.length*.012 : 1.48+text.length*.04
      round.wait=life+(round.answer ? .16 : .72)
      round.last=actor
      round.count++
      return {actor,text,life,reply}
    }
    if(round.answer){
      if(!other)return
      const text=round.answer
      round.answer=null
      return say(other,text,true)
    }
    const cue=round.plan[0]
    // Giv særlige evner plads til én reaktion i stedet for flere samtidige bobler.
    if(!round.reacted&&round.count&&cue!=='pair'&&cue!=='b'){
      const react=(actor,kind)=>{
        round.reacted=true
        return say(actor,this.pick(reactions[kind]))
      }
      const duck=party.find(e=>e.duck>0)
      if(duck)return react(duck,'duck')
      if(g.dragon)return react(party[0],'dragon')
      const wind=party.find(e=>e.gust>0||e.push>0)
      if(wind)return react(wind,'wind')
      const frost=party.find(e=>e.slow>0)
      if(frost)return react(frost,'frost')
    }
    if(!cue)return
    if(cue==='pair'){
      if(party.length<2)return
      const [text,answer]=this.pick(exchanges)
      round.answer=answer
      round.plan.shift()
      return say(other,text)
    }
    const actor=cue==='local'?other||party[0]:party.find(e=>e.type===cue)
    if(!actor&&g.queue.includes(cue))return
    round.plan.shift()
    if(actor)return say(actor,cue==='local'?local[g.map.name]:this.pick(lines[cue]))
  }
}
