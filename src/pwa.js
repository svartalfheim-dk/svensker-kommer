import {art,svg} from './icons.js'
import {storageWarning} from './progress.js'

const onlineGame=!ANDROID_APP&&/^https?:$/.test(location.protocol)
const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||
  (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
const android=/Android/.test(navigator.userAgent)
const fromHome=ANDROID_APP||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||
  matchMedia('(display-mode: fullscreen)').matches
const version=document.querySelector('meta[name=sk-version]').content
const interval=10*60*1000
const get=id=>document.getElementById(id)
const full=()=>!!document.fullscreenElement
const canExpand=()=>!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen)
let installRequest,installed=fromHome

// Capture Chrome's one-use prompt before the models and sound have loaded.
// Never open an installation dialog until the player chooses it.
addEventListener('beforeinstallprompt',event=>{
  event.preventDefault()
  installRequest=event
  dispatchEvent(new Event('sk-install'))
})
addEventListener('appinstalled',()=>{
  installed=true
  installRequest=null
  dispatchEvent(new Event('sk-install'))
})

const instructions=apple?
  'Tryk på Del i Safari, eventuelt Vis mere, og vælg Føj til hjemmeskærm. Slå Åbn som webapp til, hvis du ser valget, og tryk på Tilføj.':
  android?'Åbn ⋮ i Chrome. Vælg Installer og opret genvej eller Føj til startskærm, og tryk på Installer.':
  'Brug installationsikonet i adresselinjen eller vælg Installer i browserens menu, hvis du ser muligheden.'

export class WebApp{
  constructor(hud){
    this.h=hud
    this.supported=onlineGame&&!DEBUG&&isSecureContext&&'serviceWorker' in navigator
    this.available=false
    this.cached=false
    this.checking=false
    this.locked=false
    this.notice=''
  }
  start(){
    addEventListener('sk-install',()=>this.sync())
    document.addEventListener('fullscreenchange',()=>{
      if(!full()&&!fromHome)this.locked=false
      this.sync()
    })
    if(!this.supported)return
    const sw=navigator.serviceWorker
    const ask=()=>sw.controller?.postMessage('sk-version')
    sw.addEventListener('controllerchange',ask)
    sw.addEventListener('message',e=>{
      if(e.source!==sw.controller||e.data?.type!=='sk-version')return
      this.cached=true
      const changed=!this.available&&e.data.version!==version
      this.available=e.data.version!==version
      this.sync()
      if(changed&&!this.h.page&&this.h.g.state==='ready'&&!this.h.g.practice){
        this.h.toast('Ny version klar · Åbn pausemenuen for at opdatere.',4000)
      }
    })
    ask()
    this.check()
    const resume=()=>{if(!document.hidden)this.check()}
    document.addEventListener('visibilitychange',resume)
    addEventListener('online',resume)
    addEventListener('pageshow',e=>{if(e.persisted)resume()})
    setInterval(resume,interval)
  }
  watch(worker){
    if(!worker||this.current===worker)return
    this.current=worker
    const done=()=>{
      if(this.current!==worker)return
      if(worker.state==='redundant'||worker.state==='activated'){
        this.current=null
        if(worker.state==='redundant')this.notice='Hentning mislykkedes. Prøv igen, når der er forbindelse.'
        this.sync()
      }
    }
    worker.addEventListener('statechange',done)
    done()
  }
  async check(){
    if(!this.supported||this.checking||this.current)return
    this.checking=true;this.notice=''
    this.sync()
    try{
      if(!this.registration){
        const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
        this.registration=reg
        reg.addEventListener('updatefound',()=>this.watch(reg.installing))
        this.watch(reg.installing||reg.waiting)
        if(reg.active&&!this.current)await reg.update()
      }else await this.registration.update()
      navigator.serviceWorker.controller?.postMessage('sk-version')
      this.checked=new Date().toLocaleTimeString('da-DK',{hour:'2-digit',minute:'2-digit'})
    }catch{
      this.notice=this.cached?'Ingen forbindelse til opdateringer. Du kan spille videre.':
        'Offlinekopien er ikke klar. Tjek forbindelsen og ledig plads.'
    }finally{
      this.checking=false;this.sync()
    }
  }
  get canRestart(){
    // Updating would discard all waves currently running, including games
    // parked on other maps. Their automatic checkpoints are at wave start.
    const app=this.h.app
    return !app.game.practice&&app.game.state!=='running'&&!Object.values(app.profiles).some(p=>p.sessions.some(g=>g?.state==='running'))&&!storageWarning()
  }
  pauseRow(){
    return `<div id="app-shortcuts">
      <button class="menurow" data-page="app" id="app-menu">${svg('phone')}<span>App og gemte spil</span></button>
      ${canExpand()&&!fromHome?'<button class="menurow" id="fullscreen"></button>':''}
    </div>`
  }
  page(){
    return `<div class="app-name"><div>${art(4)}</div>
      <header><small>${ANDROID_APP?'Android · '+version+' · Offline':fromHome?'Hjemmeskærm':onlineGame?'Browser':'Lokal fil'}</small><h2>App og gemte spil</h2></header></div>
      <section id="app-install" hidden>
        <h3>Spil fra hjemmeskærmen</h3>
        <p id="install-guide"></p>
        <button id="install-app" class="buy" hidden>${svg('install')} Installer spillet</button>
        <p id="install-result" role="status"></p>
      </section>
      <section>
        <h3>Dine fremskridt</h3>
        <p id="save-info"></p>
        <button id="app-saves" data-page="saves">${svg('save')} Flyt dit spil eller gem en kopi</button>
      </section>
      <section id="app-release" hidden>
        <div class="release-title"><h3 id="offline-state"></h3><span>${version.slice(0,7)}</span></div>
        <p role="status" id="release-status"></p>
        <button id="update-app">${svg('restart')} <span>Tjek for opdateringer</span></button>
      </section>
      <div id="app-screen" hidden>
        <button id="orientation"></button><p id="rotate-result" role="status"></p>
      </div>
      <button class="app-back" data-page="pause">${svg('chevron')} Tilbage</button>`
  }
  bind(page){
    if(page==='pause'&&get('fullscreen'))get('fullscreen').onclick=()=>this.fullscreen()
    if(page==='app'){
      get('install-app').onclick=()=>this.install()
      get('orientation').onclick=()=>this.rotate()
      get('update-app').onclick=()=>{
        if(!this.available)return this.check()
        if(this.canRestart)location.reload()
      }
    }
    this.sync()
  }
  sync(){
    const warn=storageWarning()
    const badge=this.available||!!warn
    get('pause').classList.toggle('has-news',badge)
    if(get('app-menu')){
      get('app-menu').classList.toggle('has-update',badge)
      get('app-menu').querySelector('span').textContent=warn?'Tjek gemt spil':this.available?'Ny version klar':onlineGame||ANDROID_APP?'App og gemte spil':'Gemte spil'
    }
    if(get('fullscreen')){
      const label=full()?'Forlad fuld skærm':'Fuld skærm'
      get('fullscreen').innerHTML=svg(full()?'shrink':'expand')
      get('fullscreen').title=label
      get('fullscreen').setAttribute('aria-label',label)
    }
    if(!get('app-install'))return
    get('app-install').hidden=!onlineGame||installed
    get('install-guide').textContent=installRequest?
      'Få dit eget ikon og spil uden adresselinjen. Du kan også fortsætte her i browseren.':instructions
    get('install-app').hidden=!installRequest
    get('save-info').textContent=warn||(
      ANDROID_APP?'Dit spil gemmes automatisk i appen. Spiller du allerede i browseren? Brug en spilkode eller fil for at tage dine fremskridt med.':
      apple&&!fromHome&&onlineGame?
      'Safari og appen kan have hvert sit gemte spil. Kopiér din kode her, og indsæt den i appen, hvis du vil tage spillet med.':
      'Spillet gemmer automatisk på denne enhed. Afbryder du en bølge, starter den forfra med din opstilling fra bølgens start.')
    get('save-info').classList.toggle('save-error',!!warn)
    get('app-screen').hidden=!ANDROID_APP&&!(screen.orientation?.lock&&(canExpand()||fromHome)&&navigator.maxTouchPoints>0)
    get('orientation').textContent=this.locked?'Tillad fri rotation':'Lås i liggende format'
    get('app-release').hidden=!this.supported
    if(!this.supported)return
    const busy=this.checking||!!this.current
    get('offline-state').textContent=this.cached?'Klar til offlinebrug':busy?'Henter offlinekopi…':'Spil online'
    const status=get('release-status'),button=get('update-app')
    button.classList.toggle('buy',this.available)
    button.disabled=this.available?!this.canRestart:busy
    button.querySelector('span').textContent=this.available?'Åbn ny version':busy?'Tjekker…':'Tjek for opdateringer'
    if(this.available){
      status.textContent=warn?'Gem en kopi, før du åbner den nye version.':
        this.canRestart?'En ny version er klar. Dit gemte spil følger med.':
        'En ny version er klar. Afslut aktive bølger og øvebanen, eller åbn spillet igen senere.'
    }else{
      status.textContent=this.notice||(this.current?'Spil videre, mens vi henter den nyeste udgave.':
        this.checking?'Tjekker for opdateringer…':'Senest tjekket kl. '+this.checked+'. Vi tjekker igen hvert 10. minut, mens spillet er åbent.')
    }
  }
  async install(){
    const request=installRequest
    if(!request)return
    installRequest=null
    try{
      await request.prompt()
      const {outcome}=await request.userChoice
      if(outcome==='accepted')installed=true
      else if(get('install-result'))get('install-result').textContent='Du spiller videre i browseren.'
    }catch{
      if(get('install-result'))get('install-result').textContent='Brug browserens menu til at installere spillet.'
    }
    this.sync()
  }
  async fullscreen(){
    try{
      if(full())await document.exitFullscreen()
      else await document.documentElement.requestFullscreen({navigationUI:'hide'})
      if(this.h.page==='pause')this.h.close()
    }catch{
      if(get('fullscreen')&&!get('fullscreen-error'))get('fullscreen').parentElement.insertAdjacentHTML('afterend','<p role="status" id="fullscreen-error">Fuld skærm er ikke tilgængelig her.</p>')
    }
  }
  async rotate(){
    try{
      if(ANDROID_APP)await (await import('./android.js')).rotate(!this.locked)
      else if(this.locked)screen.orientation.unlock()
      else{
        if(!full()&&!fromHome)await document.documentElement.requestFullscreen({navigationUI:'hide'})
        await screen.orientation.lock('landscape')
      }
      this.locked=!this.locked
      this.sync()
      if(this.h.page==='app')this.h.close()
    }catch{
      if(get('rotate-result'))get('rotate-result').textContent='Enheden kan ikke låse retningen her. Prøv at dreje skærmen.'
    }
  }
}
