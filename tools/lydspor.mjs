// Afspil spillets egne noder i Chromium. Skriv stereospor og en prøve med effekter.
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {chromium} from 'playwright'
import {build} from 'esbuild'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const root=process.argv[2]||'/tmp/sk-musik'
await mkdir(root,{recursive:true})
const bundle=await build({stdin:{resolveDir:process.cwd(),contents:`
  import {AudioFX,decodeClips} from './src/audio.js'
  import {foley} from './src/foley.js'
  import {instruments} from './src/instruments.js'
  import {tunes} from './src/score.js'
  window.library={AudioFX,tunes,ready:decodeClips({...foley,...instruments})}
`},write:false,bundle:true,loader:{'.wav':'binary'}})

const browser=await chromium.launch()
try{
  const page=await browser.newPage()
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  for(const id of [0,1,2,3,4]){
    const summary=await page.evaluate(async id=>{
      const {AudioFX,tunes,ready}=window.library,clips=await ready
      const demo=id===4
      const song=tunes[id%4]
      const rate=44100
      const calm=20/(song.pace*.74),action=20/song.pace
      const intro=demo?1.3:60*calm+.45
      const seconds=intro+action*(demo?60:120)+1.85
      const ctx=new OfflineAudioContext(2,Math.ceil(rate*seconds),rate)
      const sound=new AudioFX(()=>0,clips)
      sound.song=song
      sound.connect(ctx)
      // Planlæg en takt i små bidder på samme ur som spillets timer.
      const cues=[]
      const at=(t,fn)=>cues.push({t,fn})
      if(!demo){
        for(let i=0;i<60;i++)at(.14+i*calm,d=>sound.beat(i,calm,d,false))
      }else{
        at(.08,()=>sound.emit('select',6))
        at(.37,()=>sound.emit('placeHero',{hero:1,p:{x:-7},rank:1}))
        at(.84,()=>sound.emit('build',{x:7,tower:{type:6,rank:1}}))
        at(1.11,()=>sound.emit('start'))
        at(3.35,()=>sound.emit('buff',{hero:1}))
        at(5.5,()=>sound.emit('cast',{type:6,p:{x:9}}))
        for(let i=0;i<10;i++)at(6.23+.64*i,()=>sound.emit('dragon',{p:{x:12*Math.cos(i)}}))
        at(10.73,()=>sound.emit('burst',{hero:1}))
        at(13.7,()=>sound.emit('clear'))
        for(let i=0;i<39;i++){
          const type=[0,6,2,0,6,3,1][i%7]
          at(1.96+i*.289,()=>sound.emit('shot',{p:{x:(i%4-2)*6,tower:{type,heat:i%4}}}))
          if(i%3===0)at(2.16+i*.289,()=>sound.emit('coin',{type:'s',x:-6}))
        }
      }
      for(let i=0;i<(demo?60:120);i++)at(intro+i*action,d=>{
        sound.wave=i>=60?10:2
        sound.beat(i,action,d,true)
      })
      cues.sort((a,b)=>a.t-b.t)
      let max=0
      const render=async()=>{
        for(const {t,fn} of cues){
          if(t-ctx.currentTime>.095){
            await ctx.suspend(t-.025)
            fn(Math.max(0,t-ctx.currentTime))
            await ctx.resume()
          }else fn(Math.max(0,t-ctx.currentTime))
          max=Math.max(max,sound.voices.size)
        }
      }
      const work=render()
      const buffer=await ctx.startRendering()
      await work
      const channels=[buffer.getChannelData(0),buffer.getChannelData(1)]
      const pcm=new Int16Array(2*buffer.length)
      let peak=0,sum=0
      for(let i=0;i<buffer.length;i++)for(let ch=0;ch<2;ch++){
        const v=channels[ch][i]
        peak=Math.max(peak,Math.abs(v));sum+=v*v
        pcm[2*i+ch]=Math.round(32767*Math.min(1,Math.max(-1,v)))
      }
      window.pcm=new Uint8Array(pcm.buffer)
      return {song:demo?'I kamp':song.name,rate,bytes:pcm.byteLength,count:Object.keys(clips).length,
        seconds:+seconds.toFixed(2),voices:max,peak:+(20*Math.log10(peak)).toFixed(2),rms:+(10*Math.log10(sum/pcm.length)).toFixed(2)}
    },id)
    console.log(JSON.stringify(summary))
    assert.equal(summary.count,41)
    assert.ok(summary.peak<0&&summary.rms> -65&&summary.voices<44)
    const blocks=[]
    for(let i=0;i<summary.bytes;i+=524288){
      const str=await page.evaluate(pos=>{
        let binary=''
        const block=window.pcm.subarray(pos,pos+524288)
        for(let j=0;j<block.length;j+=8192)binary+=String.fromCharCode(...block.subarray(j,j+8192))
        return btoa(binary)
      },i)
      blocks.push(Buffer.from(str,'base64'))
    }
    const pcm=Buffer.concat(blocks)
    const base=join(root,(id+1)+'-'+summary.song)
    assert.equal(pcm.length,summary.bytes)
    execFileSync('ffmpeg',['-v','error','-y','-ar',String(summary.rate),'-ac','2','-f','s16le','-i','-',
      '-af','volume='+(-1.5-summary.peak)+'dB',base+'.wav'],{input:pcm})
  }
}finally{await browser.close()}
