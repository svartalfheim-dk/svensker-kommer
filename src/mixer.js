import {heroClip} from './helteregler.js'
import {svg} from './icons.js'

const slider=(audio,key,label)=>`<label>${label}
  <input type="range" min="0" max="100" step="1" value="${audio.levels[key]}" data-volume="${key}" aria-label="${label}">
  <output>${audio.levels[key]} %</output></label>`

export function mixer(audio){
  return `<section class="mixer" aria-label="Lydindstillinger">
    <div class="mix"><button id="master"></button><button id="music"></button></div>
    ${slider(audio,'effects','Effekter')}${slider(audio,'speech','Stemmer')}${slider(audio,'music','Musik')}
    <button id="listen"><span>♫ &nbsp;${audio.song.name}</span><b></b></button>
  </section>`
}

export function wireMixer(h,modal){
  const audio=h.app.audio
  const master=modal.querySelector('#master'),music=modal.querySelector('#music'),listen=modal.querySelector('#listen')
  function sync(){
    master.setAttribute('aria-pressed',!audio.muted)
    master.innerHTML=svg(audio.muted?'mute':'sound')+' Lyd '+(audio.muted?'fra':'til')
    music.setAttribute('aria-pressed',audio.music)
    music.textContent='♫ Musik '+(audio.music?'til':'fra')
    listen.setAttribute('aria-pressed',audio.previewing)
    listen.disabled=audio.muted||!audio.music||!audio.levels.music
    listen.querySelector('b').innerHTML=audio.previewing?svg('pause')+' Stop':svg('play')+' Lyt'
    for(const input of modal.querySelectorAll('[data-volume]')){
      const key=input.dataset.volume,n=audio.levels[key]
      input.style.setProperty('--level',n+'%')
      input.nextElementSibling.textContent=n+' %'
      input.setAttribute('aria-valuetext',n+' %')
      input.disabled=audio.muted||key==='music'&&!audio.music
    }
  }
  master.onclick=()=>{audio.toggle();h.sound();sync()}
  music.onclick=()=>{audio.toggleMusic();sync()}
  listen.onclick=()=>{
    if(audio.previewing)audio.stopMusic()
    else audio.startMusic(true)
    sync()
  }
  for(const input of modal.querySelectorAll('[data-volume]')){
    input.oninput=()=>{
      audio.setVolume(input.dataset.volume,Number(input.value))
      if(!audio.levels.music&&audio.previewing)audio.stopMusic()
      sync()
    }
    input.onchange=()=>{
      if(input.dataset.volume==='effects')audio.emit('income',{x:0})
      if(input.dataset.volume==='speech')audio.speech?.say(heroClip(h.g.hero,0),true)
    }
  }
  sync()
  // The audio engine stops the preview when the tab is hidden.
  return sync
}
