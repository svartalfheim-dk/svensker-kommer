import {maps} from './game.js'
import {steder} from './steder.js'
import {roundKey,validRound,storageWarning,journeyKey,validJourney} from './progress.js'
import {svg} from './icons.js'

const limit=4*1024*1024
const fileName='Svenskerne-kommer.txt'
const stamps=new Set(steder.flatMap((s,i)=>s.kort.map((_,j)=>i+'-'+j)))
const fields=['rounds','stars','seals','buns','last','practice','sound','music','effectsVolume','musicVolume','speed']
const integer=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max
const mapId=n=>integer(n,maps.length-1)
const list=(a,count,test)=>Array.isArray(a)&&a.length<=count&&a.every(test)&&new Set(a).size===a.length
function check(d){
  if(!d||typeof d!=='object'||!fields.every(k=>Object.hasOwn(d,k))||!Object.keys(d).every(k=>fields.includes(k)||k==='journey')
    ||('journey' in d&&!validJourney(d.journey))
    ||!Array.isArray(d.rounds)||d.rounds.length!==maps.length
    ||!maps.every((m,i)=>d.rounds[i]===null||validRound(m,d.rounds[i]))
    ||!Array.isArray(d.stars)||d.stars.length!==maps.length||!maps.every((_,i)=>integer(d.stars[i],3))
    ||!list(d.seals,stamps.size,s=>stamps.has(s))||!list(d.buns,maps.length,mapId)||!mapId(d.last)
    ||![d.practice,d.sound,d.music].every(x=>typeof x==='boolean')
    ||!integer(d.effectsVolume,100)||!integer(d.musicVolume,100)||!integer(d.speed,3,1)){
    throw Error('Kopien indeholder ugyldige spildata.')
  }
  return d
}

// Brug også det seneste kontrolpunkt i hukommelsen, hvis browseren afviste
// en skrivning. En igangværende bølge skal altid begynde forfra ved import.
export function gameData(hud){
  const {app}=hud,{audio}=app
  return check({
    ...(app.journey?{journey:app.journey}:{}),
    rounds:maps.map((_,i)=>app.progress[i]??null),
    stars:maps.map((_,i)=>app.best[i]??0),
    seals:[...app.seals],buns:[...app.buns],
    last:app.returnTo?.index??app.game.trip?.origin??app.game.index,practice:!!hud.seenPractice,
    sound:!audio.muted,music:audio.music,effectsVolume:audio.levels.effects,
    musicVolume:audio.levels.music,speed:app.returnTo?.speed??app.speed
  })
}

// En kontrolsum fanger afkortede filer og kopieringsfejl. Alle spildata
// valideres separat, også når kontrolsummen passer.
function checksum(text){
  let n=2166136261
  for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619)
  return (n>>>0).toString(16).padStart(8,'0')
}
export function encodeSave(data){
  const bytes=new TextEncoder().encode(JSON.stringify(check(data)))
  let binary=''
  for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
  const payload=btoa(binary)
  const code='SK1.'+checksum(payload)+'.'+payload
  if(code.length>limit)throw Error('Kopien er for stor.')
  return code
}
export function decodeSave(input){
  if(typeof input!=='string'||input.length>limit)throw Error('Vælg en spilkopi på højst 4 MB.')
  const [version,sum,payload,...tail]=input.replace(/\s/g,'').split('.')
  if(version!=='SK1'||!payload||tail.length||sum!==checksum(payload)){
    throw Error('Koden er ufuldstændig eller beskadiget. Kopiér hele koden fra SK1.')
  }
  let data
  try{
    const bytes=Uint8Array.from(atob(payload),c=>c.charCodeAt(0))
    data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
  }catch{throw Error('Koden kunne ikke læses. Prøv at kopiere den igen.')}
  return check(data)
}

// Importen skriver kun til disse nøgler. En tom bane i kopien fjerner
// checkpointet på den tilsvarende bane, mens andre apps forbliver urørte.
function entries(d){
  return [
    [journeyKey,d.journey?JSON.stringify(d.journey):null],
    ...d.rounds.map((r,i)=>[roundKey(i),r?JSON.stringify(r):null]),
    ['kbh-defense-stars',JSON.stringify(d.stars)],['kbh-stempler',JSON.stringify(d.seals)],
    ['sk-kanel',JSON.stringify(d.buns)],['sk-senest',String(d.last)],
    ['sk-oevebane',d.practice?'1':null],['kbh-sound',d.sound?'1':'0'],['kbh-music',d.music?'1':'0'],
    ['sk-volume-effects',String(d.effectsVolume)],['sk-volume-music',String(d.musicVolume)],['sk-tempo',String(d.speed)]
  ]
}
export function restoreSave(data,storage){
  const next=entries(check(data)),undo=[]
  const write=(key,value)=>{
    if(value===null)storage.removeItem(key)
    else storage.setItem(key,value)
    if(storage.getItem(key)!==value)throw Error()
  }
  try{
    storage??=globalThis.localStorage
    const changes=next.map(([key,value])=>[key,value,storage.getItem(key)]).filter(([,v,old])=>v!==old)
    // Prøv ændringer, der kræver plads, før eksisterende data slettes.
    const delta=([,v,old])=>(v?.length||0)-(old?.length||0)
    for(const [key,value,old] of changes.sort((a,b)=>delta(b)-delta(a))){
      undo.push([key,old])
      write(key,value)
    }
  }catch{
    let intact=true
    for(const [key,old] of undo.reverse()){
      try{if(storage.getItem(key)!==old)write(key,old)}catch{intact=false}
    }
    throw Error(intact?'Browseren kunne ikke gemme. Dine lokale data er uændrede.':
      'Browseren afbrød gendannelsen. Gem en kopi af dit nuværende spil, før du lukker.')
  }
}

function summary(d){
  const rounds=d.rounds.filter(Boolean).length,stars=d.stars.reduce((sum,n)=>sum+n,0)
  return [...(d.journey?['Københavnerrejsen · '+d.journey.round.name+' · bølge '+d.journey.round.wave]:[]),rounds===1?'1 runde':rounds+' runder',stars===1?'1 stjerne':stars+' stjerner',
    d.seals.length===1?'1 stempel':d.seals.length+' stempler',d.buns.length===1?'1 bolle':d.buns.length+' boller'].join(' · ')
}

export function savesPage(hud){
  return `<small>Lokalt på enheden</small><h2>Flyt dit spil</h2>
    <p id="save-warning" role="alert" hidden></p>
    <section class="save-export">
      <h3>Dit spil her</h3><p id="save-current"></p>
      <p>Du får alle baner, samlinger og indstillinger med. ${hud?.app?.game?.practice?'Kopien gemmer dit almindelige spil uden øvebanen.':'Er du midt i en bølge, starter du ved bølgens begyndelse.'}</p>
      <div class="save-actions">
        <button id="save-copy" class="buy">Kopiér kode</button>
        <button id="save-download">Gem som fil</button>
        <button id="save-share" hidden>Del</button>
      </div>
      <textarea hidden id="save-manual" readonly rows="2" aria-label="Din kode til kopiering"></textarea>
    </section>
    <section class="save-import">
      <h3>Hent en kopi</h3>
      <p>Åbn spillet fra hjemmeskærmen eller på en anden enhed. Indsæt koden her, eller vælg filen.</p>
      <textarea id="save-code" rows="2" spellcheck="false" autocorrect="off" autocomplete="off" autocapitalize="off"
        placeholder="Indsæt kode fra SK1…" aria-label="Indsæt spilkode"></textarea>
      <div class="save-actions">
        <button id="save-preview">Tjek kode</button>
        <button id="save-choose-file">Vælg fil</button>
        <input type="file" id="save-file" accept=".txt,text/plain" hidden>
      </div>
    </section>
    <section id="save-review" hidden aria-labelledby="save-question">
      <h3 id="save-question">Erstat dit lokale spil?</h3>
      <p id="save-summary"></p>
      <p>Alle lokale runder, samlinger og indstillinger erstattes. Spillet åbner igen med kopien.</p>
      <div class="save-actions"><button id="save-cancel">Annullér</button><button id="save-confirm">Erstat mit spil</button></div>
    </section>
    <p id="save-status" role="status" aria-live="polite"></p>
    <button class="save-back" data-page="app">${svg('chevron')} Tilbage</button>`
}

export function wireSaves(hud,modal){
  const body=modal.querySelector('.dialog-body.saves')
  const el=id=>body.querySelector('#save-'+id)
  const warn=storageWarning()
  if(warn){el('warning').textContent=warn;el('warning').hidden=false}
  let pending=null,revision=0
  const tell=(text,error=false)=>{
    el('status').textContent=text
    el('status').classList.toggle('save-error',error)
    if(text&&body.isConnected)el('status').scrollIntoView({block:'nearest'})
  }
  const exportCode=()=>encodeSave(gameData(hud))
  const file=()=>new File([exportCode()],fileName,{type:'text/plain'})
  try{
    const data=gameData(hud)
    el('current').textContent=summary(data)
  }catch{
    tell('Nogle spildata kunne ikke læses. Du kan stadig hente en tidligere kopi.',true)
    el('copy').disabled=el('download').disabled=true
  }
  el('copy').onclick=async()=>{
    let code
    try{code=exportCode()}catch{tell('Kopien kunne ikke oprettes.',true);return}
    try{
      await navigator.clipboard.writeText(code)
      el('manual').hidden=true
      tell('Kode kopieret. Indsæt den i spillet på den anden enhed.')
    }catch{
      const field=el('manual')
      field.hidden=false;field.value=code;field.focus();field.select()
      tell('Kopiér den markerede kode med enhedens egen kopifunktion.')
    }
  }
  el('download').onclick=()=>{
    try{
      const link=document.createElement('a')
      link.href=URL.createObjectURL(file());link.download=fileName
      body.append(link);link.click();link.remove()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
      tell('Vælg '+fileName+' i spillet på den anden enhed.')
    }catch{tell('Filen kunne ikke gemmes. Prøv Kopiér kode.',true)}
  }
  try{
    if(navigator.share&&navigator.canShare?.({files:[file()]}))el('share').hidden=false
  }catch{}
  el('share').onclick=async()=>{
    try{await navigator.share({files:[file()],title:'Svenskerne Kommer!'})}
    catch(e){if(e.name!=='AbortError')tell('Filen kunne ikke deles. Prøv Kopiér kode.',true)}
  }
  function cancel(){
    revision++
    pending=null
    el('review').hidden=true
    tell('')
  }
  function review(text){
    try{
      pending=decodeSave(text)
      const id=pending.last,round=pending.rounds[id]
      el('summary').textContent=summary(pending)+' · '+maps[id].name+(round?' · Bølge '+round.wave:'')
      el('review').hidden=false
      el('cancel').focus()
    }catch(e){tell(e.message,true)}
  }
  el('code').oninput=()=>{el('manual').hidden=true;cancel()}
  el('preview').onclick=()=>{cancel();review(el('code').value)}
  el('choose-file').onclick=()=>{cancel();el('file').click()}
  el('file').onchange=async e=>{
    cancel()
    const item=e.target.files[0],ticket=revision
    e.target.value=''
    if(!item)return
    if(item.size>limit)return tell('Vælg en spilkopi på højst 4 MB.',true)
    try{
      const code=await item.text()
      if(ticket===revision&&body.isConnected){
        el('manual').hidden=true
        el('code').value=''
        review(code)
      }
    }catch{if(ticket===revision)tell('Kunne ikke åbne filen.',true)}
  }
  el('cancel').onclick=()=>{cancel();el('code').focus()}
  el('confirm').onclick=()=>{
    if(!pending)return
    try{restoreSave(pending)}
    catch(e){tell(e.message,true);return}
    pending=null
    el('confirm').disabled=true
    location.reload()
  }
}
