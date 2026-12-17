// Kun disse lokalt valgte prøver må køres. Modeldata er aldrig kommandoer.
const node=(defect,file,from,to,suite='contracts',test)=>({
  method:'node',resource:'tests/'+suite+'.test.js',test,defect,file:'src/'+file+'.js',from,to
})
const browser=(defect,file,from,to)=>({
  method:'browser',resource:'tools/design.mjs',defect,file:'src/'+file+'.js',from,to
})

export const controls={
  place:node('overlap','placement','<min*min','<0'),
  buy:node('second-mint','game','!reason&&this.long&&type===5','false&&this.long&&type===5'),
  train:node('overcharge','game','this.coins-=cost\n    this.heroXP=next','this.coins-=cost+1\n    this.heroXP=next'),
  target:node('ice-hit','felttog','return type!==4&&','return type===2||type!==4&&'),
  cast:node('duplicate-cast','evner','g.casts.add(t.type)','g.casts.add(-1)'),
  wave:node('lost-royal','felttog','const royal=w%10===0','const royal=false'),
  restore:node('lost-xp','progress','kills,hero,heroPad,heroXP})','kills,hero,heroPad,heroXP:0})'),
  guide:browser('false-tip','leksikon','class="lex-rule">${rule}', 'class="lex-rule">Bremses af frost.'),
  choice:browser('hidden-pick','collection','class="buy" data-pick=', 'style="visibility:hidden" class="buy" data-pick='),
  frame:node('wrong-angle','framing','const angle=side*','const angle=0*','framing','Aarhus drejer i højformat'),
  view:browser('freeze-street','main','get stopped(){return this.paused','get stopped(){return this.street?.looking||this.paused'),
  sound:node('echo-voice','stemmer','if(data?.repeat)return','if(false)return','stemmer','Helten skifter mellem to kampråb'),
  offline:{method:'pwa',resource:'tools/pwa.mjs',defect:'bad-hash'},
  guests:node('lost-immunity','modtraek','i:{immune:[2]','i:{immune:[]'),
  roster:node('wrong-threshold','opslag','Ved ${burstXP} erfaring','Ved 8 erfaring','opslag','Alle enheder, opgraderinger og helteevner'),
  journey:node('wrong-stop','progress','const trip={...game.trip}','const trip={...game.trip,hero:0}'),
  quiz:node('repeat-bonus','quiz','if(answered.some(q=>q.card===card||q.wave===g.wave))','if(false)'),
  quote:node('false-price','game','missing=Math.max(0,price-this.coins)','missing=0'),
  level:node('wrong-level','helteregler','next:burstXP,rate:55','next:burstXP,rate:54')
}
