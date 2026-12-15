// Fire egne danse i 6/8. Hver takt består af akkordens grundtrin og seks
// ottendedele. Punktum forlænger den forrige tone, en streg giver luft.
// Hver linje er fire takter. Indkøbsversene deler toneart og motiver med dansen.
export const tunes=[
  { // København · D-mixolydisk
    name:'Slotstrappen',
    root:293.665,mode:[0,2,4,5,7,9,10],pace:94,
    lead:['clarinet','violin','flute','violin'],reply:'clarinet',
    market:[
      [1,'3..5..'],[4,'6.5.4.'],[7,'2..4.2'],[1,'3...--'],
      [4,'4..6.8'],[1,'5..3..'],[5,'2.3.2.'],[1,'1...--']
    ],
    bars:[
      [1,'3.51.2'],[4,'4.326.'],[5,'5.7827'],[1,'3..1.-'],
      [4,'6.548.'],[1,'5.3213'],[7,'4.327.'],[1,'8..5.-'],
      [1,'-355.6'],[7,'7.4245'],[4,'6.54.2'],[1,'3..1.2'],
      [6,'3.68.9'],[4,'8.6456'],[5,'7.5297'],[1,'8...--']
    ]
  },
  { // Jylland · C-dorisk
    name:'Lyng over heden',
    root:261.626,mode:[0,2,3,5,7,9,10],pace:87,
    lead:['violin','flute','violin','clarinet'],reply:'flute',
    market:[
      [1,'1..3.5'],[4,'4...6.'],[7,'7.4.2.'],[1,'3...--'],
      [1,'5.78..'],[4,'6..4.3'],[7,'2..4.2'],[1,'1...--']
    ],
    bars:[
      [1,'1.53.2'],[4,'4..654'],[7,'2.47.6'],[1,'5..3.-'],
      [1,'8.756.'],[4,'4.6432'],[7,'2..432'],[1,'1...--'],
      [4,'-466.5'],[7,'4.2423'],[1,'5..785'],[4,'6..4.5'],
      [7,'7.4987'],[4,'6.8465'],[5,'5.3242'],[1,'3.21.-']
    ]
  },
  { // Fyn og Storebælt · E-dur
    name:'Færgemandens hopsa',
    root:329.628,mode:[0,2,4,5,7,9,11],pace:101,
    lead:['flute','clarinet','violin','flute'],reply:'violin',
    market:[
      [1,'-35...'],[6,'6..3.5'],[2,'4.3.2.'],[5,'5...--'],
      [1,'3.58..'],[4,'6..4..'],[5,'2.572.'],[1,'1...--']
    ],
    bars:[
      [1,'-355.3'],[6,'6.35.6'],[2,'-42432'],[5,'5..2.-'],
      [1,'-358.7'],[4,'6.84.3'],[5,'2.5723'],[1,'1..3.-'],
      [6,'6.33.5'],[4,'4.68.6'],[2,'-426.4'],[5,'5..7.-'],
      [1,'8.5312'],[6,'3.56.8'],[5,'7.9523'],[1,'1...--']
    ]
  },
  { // Sjælland og øerne · H-mol
    name:'Lanterner i sundet',
    root:246.942,mode:[0,2,3,5,7,8,10],pace:90,
    lead:['flute','violin','clarinet','flute'],reply:'clarinet',
    market:[
      [1,'5..3.2'],[6,'1..3..'],[7,'2.47..'],[1,'5...--'],
      [4,'4.68..'],[3,'7..5.3'],[7,'4.3.2.'],[1,'1...--']
    ],
    bars:[
      [1,'5..321'],[6,'6.54.3'],[7,'2.47.5'],[1,'3...-2'],
      [4,'4..864'],[3,'5.37.5'],[7,'4.232.'],[1,'1...--'],
      [1,'-135.8'],[6,'6.3813'],[7,'4..247'],[1,'5..3.5'],
      [4,'6.48.6'],[5,'5.7297'],[7,'4.72.4'],[1,'3.21.-']
    ]
  }
]

// Målte grundtoner i Hz. Harpens og blæsernes filnavne bruger forskellige
// oktavnumre. Hvert instrument har også sin klang til Web Audio-syntesen.
const parts={
  harp:{tone:'pluck',level:.064,synth:.046,pan:.27,
    notes:[['harpC3',130.6],['harpG3',195],['harpD4',291.3],['harpA4',437.3],['harpE5',656]]},
  pizz:{tone:'bass',level:.071,synth:.053,pan:-.11,
    notes:[['pizzG2',98],['pizzD3',146.7]]},
  cello:{tone:'bow',level:.044,synth:.031,pan:-.16,
    notes:[['celloB2',123.5],['celloF3',174.7]]},
  spic:{tone:'pluck',level:.043,synth:.034,pan:-.31,
    notes:[['spicD4',293],['spicA4',440.3]]},
  violin:{tone:'bow',level:.052,synth:.039,pan:-.25,
    notes:[['violinE4',330],['violinA4',441.5],['violinC5',524]]},
  clarinet:{tone:'flute',level:.031,synth:.029,pan:.15,
    notes:[['clarinetD4',293.8],['clarinetBb4',466.7]]},
  flute:{tone:'flute',level:.031,synth:.028,pan:.23,
    notes:[['fluteE4',329.3],['fluteA4',440],['fluteE5',659.3]]},
  horn:{tone:'horn',level:.034,synth:.029,pan:-.1,notes:[['hornC4',261.3]]},
  drum:{tone:'drum',level:.071,synth:.047,pan:.02,notes:[['orchDrum',61]]},
  tap:{tone:'wood',level:.034,synth:.03,pan:.23,notes:[['orchTap',219]]},
  tamb:{tone:'air',level:.018,synth:.018,pan:-.34,notes:[['orchTamb',5000]]}
}

function play(audio,id,hz,duration,velocity,when){
  const part=parts[id]
  // Det geometriske midtpunkt er lige langt fra begge toner målt i halvtoner.
  let [file,base]=part.notes[0]
  for(let i=1;i<part.notes.length;i++){
    const [next,freq]=part.notes[i]
    if(hz*hz<base*freq)break
    file=next;base=freq
  }
  // Harpens basstrenge står til venstre for de lyse melodistrenge.
  const pan=id==='harp'&&hz<242 ? -.14 : part.pan
  if(audio.sample?.(file,velocity*part.level,when,pan,hz/base,true,duration))return
  // En jævn indsats uden vibrato undgår et klik i den dybe syntetiske cello.
  const start=id==='drum'?117:id==='cello'?hz*.998:hz
  audio.play(part.tone,start,duration,velocity*part.synth,when,hz,pan,true)
}

// Vend akkordtonerne ind i det register, hvor instrumentet klinger bedst.
function register(hz,bottom){
  while(hz<bottom)hz*=2
  while(hz>=bottom*2)hz*=.5
  return hz
}

const pairs=[[0,1],[2,3],[0,3],[2,1],[1,0],[3,2]]
export function beat(audio,tick,step,delay,running){
  const {song,variation=0,wave=1}=audio
  const bar=Math.floor(tick/6),i=tick%6
  const verse=variation+Math.floor(bar/10),part=bar%10
  const strong=running&&[0,5,9].includes(wave%10)
  const half=Math.floor(part/4)
  const section=running?pairs[verse%pairs.length][half]:(half+verse)%2
  const when=delay+(i%3===1 ? .052*step : 0)
  const note=(id,hz,beats,level,offset=0)=>play(audio,id,hz,beats*step,level,when+offset)
  const pitch=(degree,low)=>register(audio.hz(degree),low)

  // To takters åndehul. En enkelt lille harpefigur fører ind i næste vers.
  if(part>=8){
    if(part===8&&i===0)note('cello',pitch(1,107),5,.51)
    if(part===8&&i===3)note('harp',pitch(5,219),3.7,.54)
    if(part===9&&i===2)note('harp',pitch(1,226),3.1,.48)
    if(running&&part===9&&i>=4)note('spic',pitch(i===4?3:5,255),1.4,i===4 ? .33 : .47)
    return
  }
  const [chord,line]=(running?song.bars:song.market)[section*4+part%4]
  const bass=pitch(chord,94),fifth=pitch(chord+4,94)
  const cadence=part%4===3
  if(!running){
    if(i===0){
      note('harp',pitch(chord,122),5.2,.82)
      if(part%2===0)note('cello',bass,5.6,.47,.031)
    }
    if(i===2&&!cadence)note('harp',pitch(chord+4,168),3.6,.5)
    if(i===3)note('harp',pitch(chord+2,166),3.5,.57,.018)
    if(i===5&&part%2===0)note('harp',pitch(chord,260),2.6,.4)
  }else{
    // Bassen går i to store slag. De korte strøg og tamburinen deler hvert slag i tre.
    if(i===0||i===3){
      note('pizz',i===0?bass:fifth,3.3,i===0 ? .98 : .69)
      if(i===0)note('drum',79,2.1,strong ? .99 : .72)
      else if(!cadence)note('tap',226,1.56,strong ? .76 : .48)
    }
    if(i===0&&part%2===1){
      const brass=strong||song.lead[section]==='clarinet'
      note(brass?'horn':'cello',brass?pitch(chord,198):bass,4.7,strong ? .6 : .43,.018)
    }
    if((i===2||i===5)&&(!cadence||i===2)){
      note('spic',pitch(chord+(i===2?2:4),233),1.68,i===2 ? .56 : .69)
      if(i===5||strong)note('tamb',i===2?4860:5160,1.44,.55,.014)
    }
    if(i===1||i===4&&!cadence)note('harp',pitch(chord+(i===1?4:2),211),2.8,.53,.013)
    if(strong&&i===5&&cadence)note('tap',205,1.4,.48)
  }

  const degree=Number(line[i])
  if(!degree)return
  let length=1
  while(line[i+length]==='.')length++
  const lead=running?song.lead[section]:(half===0?'harp':song.reply)
  const volume=(i%3 ? .85 : 1)*(running?1:.84)
  const hz=audio.hz(degree)
  // Forslag før enkelte lange toner. På violinen spilles løbene spiccato.
  const grace=running&&length>=2&&i===0&&part%4===1
  if(grace)note('harp',audio.hz(degree+1),.84,.62)
  const voice=lead==='violin'&&length===1?'spic':lead
  const tail=voice==='harp'?1.87:voice==='spic' ? .61 : .23
  note(voice,hz,length+tail,volume,grace ? .048 : 0)
  if(running&&strong&&length>1&&i===0){
    note('horn',pitch(chord+4,191),length+.28,.42,.032)
  }
}
