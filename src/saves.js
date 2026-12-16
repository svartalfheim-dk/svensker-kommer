import {maps} from './game.js'
import {modes,longModes} from './felttog.js'
import {steder} from './steder.js'
import {roundKey,starsKey,recordKey,modeKey,validRound,storageWarning,tripKey,validJourney,journalKey,validJournal,journal} from './progress.js'
import {missions} from './missioner.js'
import {svg} from './icons.js'

const limit=4*1024*1024
const fileName='Svenskerne-kommer.txt'
const stamps=new Set(steder.flatMap((s,i)=>s.kort.map((_,j)=>i+'-'+j)))
const fields=['rounds','stars','seals','buns','last','practice','sound','music','effectsVolume','musicVolume','speed']
const extraMissions=Object.keys(missions).filter(id=>id!=='kbh')
const optional=['journey','campaigns','speechVolume','journal','missions']
const integer=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max
const mapId=n=>integer(n,maps.length-1)
const list=(a,count,test)=>Array.isArray(a)&&a.length<=count&&a.every(test)&&new Set(a).size===a.length
const perMap=(a,test)=>Array.isArray(a)&&a.length===maps.length&&maps.every((m,i)=>test(a[i],m))
const only=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k))
function validProfile(p,mode){
  return perMap(p.rounds,(r,m)=>r===null||validRound(m,r)&&(r.mode??'quick')===mode)
    &&perMap(p.stars,n=>integer(n,3))
    &&(mode==='quick'||perMap(p.records,n=>integer(n,Number.MAX_SAFE_INTEGER)))
}
function validCampaigns(c){
  return only(c,['mode',...longModes])&&(c.mode==='quick'||longModes.includes(c.mode))
    &&longModes.every(mode=>only(c[mode],['rounds','stars','records'])&&validProfile(c[mode],mode))
}
function validTrips(d){
  const valid=(data,id)=>validJourney(data)&&(data.trip.id??'kbh')===id
  if('journey' in d&&!valid(d.journey,'kbh'))return false
  if(!('missions' in d))return true
  return only(d.missions,extraMissions)&&Object.entries(d.missions).every(([id,data])=>valid(data,id))
    &&[d.journey,...Object.values(d.missions)].filter(t=>t?.active).length<=1
}
function check(d){
  if(!only(d,[...fields,...optional])||!fields.every(k=>Object.hasOwn(d,k))
    ||!validTrips(d)||('journal' in d&&!validJournal(d.journal))
    ||!validProfile(d,'quick')||('campaigns' in d&&!validCampaigns(d.campaigns))
    ||('speechVolume' in d&&!integer(d.speechVolume,100))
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
  const {app}=hud,{audio,profiles}=app
  // De oprindelige SK1-felter tilhører altid Hurtig, også midt i et langt spil.
  const profile=p=>({rounds:maps.map((_,i)=>p.progress[i]??null),stars:maps.map((_,i)=>p.best[i]??0)})
  const campaigns={mode:app.mode}
  if(profiles)for(const mode of longModes){
    const p=profiles[mode]
    campaigns[mode]={...profile(p),records:maps.map((_,i)=>p.records[i]??0)}
  }
  return check({
    ...(app.journeys?{
      ...(app.journeys.kbh?{journey:app.journeys.kbh}:{}),
      missions:Object.fromEntries(extraMissions.filter(id=>app.journeys[id]).map(id=>[id,app.journeys[id]])),
      journal:journal(app)
    }:app.journey?{journey:app.journey}:{}),
    ...profile(profiles?.quick??app),
    ...(profiles?{campaigns}:{}),
    ...(audio.levels.speech===undefined?{}:{speechVolume:audio.levels.speech}),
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
  const profile=(mode,p)=>[
    ...maps.map((_,i)=>[roundKey(i,mode),p?.rounds[i]?JSON.stringify(p.rounds[i]):null]),
    [starsKey(mode),p?JSON.stringify(p.stars):null],
    ...(mode==='quick'?[]:[[recordKey(mode),p?JSON.stringify(p.records):null]])
  ]
  return [
    [tripKey('kbh'),d.journey?JSON.stringify(d.journey):null],
    ...extraMissions.map(id=>[tripKey(id),d.missions?.[id]?JSON.stringify(d.missions[id]):null]),
    [journalKey,d.journal?JSON.stringify(d.journal):null],
    [modeKey,d.campaigns?.mode??'quick'],
    ...profile('quick',d),...longModes.flatMap(mode=>profile(mode,d.campaigns?.[mode])),
    ['kbh-stempler',JSON.stringify(d.seals)],
    ['sk-kanel',JSON.stringify(d.buns)],['sk-senest',String(d.last)],
    ['sk-oevebane',d.practice?'1':null],['kbh-sound',d.sound?'1':'0'],['kbh-music',d.music?'1':'0'],
    ['sk-volume-effects',String(d.effectsVolume)],['sk-volume-music',String(d.musicVolume)],
    ...('speechVolume' in d?[['sk-volume-speech',String(d.speechVolume)]]:[]),['sk-tempo',String(d.speed)]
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
  const profiles=d.campaigns?[d,...longModes.map(mode=>d.campaigns[mode])]:[d]
  const rounds=profiles.flatMap(p=>p.rounds).filter(r=>r&&!r.won).length
  const stars=profiles.flatMap(p=>p.stars).reduce((sum,n)=>sum+n,0)
  const mode=d.campaigns?.mode??'quick',selected=mode==='quick'?d:d.campaigns[mode]
  const round=selected.rounds[d.last],record=selected.records?.[d.last]
  const current=[modes[mode].name,maps[d.last].name]
  if(round)current.push(round.won?'Sejr':(round.endless?'Frit spil · ':'')+'Bølge '+round.wave)
  if(record)current.push('Rekord '+record)
  return [...(d.journey?['Københavnerrejsen · '+d.journey.round.name+' · bølge '+d.journey.round.wave]:[]),
    ...Object.entries(d.missions||{}).map(([id,t])=>missions[id].name+' · bølge '+t.round.wave),
    ...(d.journal?['Mødt '+d.journal.met.length+' svenskertyper',d.journal.completed.length+' missioner klaret']:[]),
    ...current,rounds===1?'1 runde':rounds+' runder',stars===1?'1 stjerne':stars+' stjerner',
    d.seals.length===1?'1 stempel':d.seals.length+' stempler',d.buns.length===1?'1 bolle':d.buns.length+' boller'].join(' · ')
}

export function savesPage(hud){
  return `<small>Lokalt på enheden</small><h2>Flyt dit spil</h2>
    <p id="save-warning" role="alert" hidden></p>
    <section class="save-export">
      <h3>Dit spil her</h3><p id="save-current"></p>
      <p>Du får alle sværhedsgrader, rekorder, samlinger og indstillinger med. ${hud?.app?.game?.practice?'Kopien gemmer dit almindelige spil uden øvebanen.':'Er du midt i en bølge, starter du ved bølgens begyndelse.'}</p>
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
      <p id="save-legacy" hidden>Denne ældre kopi mangler Let, Mellem og Svær. Dine lokale spil og rekorder på de tre sværhedsgrader slettes også.</p>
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
  el('download').onclick=async()=>{
    try{
      if(ANDROID_APP){
        const {saved}=await (await import('./android.js')).saveFile(exportCode())
        tell(saved?'Din spilkopi er gemt.':'')
        return
      }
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
      el('summary').textContent=summary(pending)
      el('legacy').hidden=!!pending.campaigns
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
