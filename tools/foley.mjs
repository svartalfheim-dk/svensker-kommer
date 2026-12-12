// Genopbygning fra de fire CC0-pakker beskrevet i research/lyd.md.
// Kør node tools/foley.mjs MAPPE. Kræver unzip og ffmpeg.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const dir=process.argv[2]
assert.ok(dir,'Angiv mappen med de fire oprindelige zip-filer')
const packs=[
  ['RPGsounds_Kenney.zip','3ae398ad63e293f9c450bda22d5d81c3af69c74df66fc1400f33c012c0bbc231','OGG/',{
    openBook:'bookOpen',page:'bookFlip2',pageAlt:'bookFlip3',closeBook:'bookClose',
    setDown:'bookPlace1',latch:'metalLatch',coins:'handleCoins2',stepA:'footstep01',stepB:'footstep02',thud:'dropLeather'
  }],
  ['kenney_interfaceSounds.zip','f2193d072726d6758a5f7871b2dcc54dcce0d5c35c6f0a62f92549b327c81232','Audio/',{
    glass:'glass_001',crystal:'glass_006',choose:'select_002',tick:'click_001',pop:'drop_003'
  }],
  ['wings_flap_large.zip','f0907c3639f1cc828ac54c9527e8e458d0ca173626d050a8eb8df54a9e36c1b5','',{wings:'wings_flap_large.flac'}],
  ['80-CC0-creature-SFX_0.zip','5d4002eea42f278e76543bb36e8ddd2cb978588a13271984191d8228f5d26768','',{roar:'roar_02',cheer:'cute_02'}]
]
const out='assets/sfx',ids=[]
mkdirSync(out,{recursive:true})
for(const [archive,digest,folder,files] of packs){
  const zip=join(dir,archive)
  assert.equal(createHash('sha256').update(readFileSync(zip)).digest('hex'),digest,archive)
  for(const [id,file] of Object.entries(files)){
    const filename=folder+file+(file.endsWith('.flac')?'':'.ogg')
    const input=execFileSync('unzip',['-p',zip,filename])
    const data=execFileSync('ffmpeg',['-v','error','-i','-','-ac','1','-ar','24000','-af','highpass=f=58,lowpass=f=8900','-f','f32le','-'],{input})
    const a=new Float32Array(data.buffer,data.byteOffset,data.length/4)
    let peak=0
    for(const n of a)peak=Math.max(peak,Math.abs(n))
    const audible=x=>Math.abs(x)>peak*.014
    const start=Math.max(0,a.findIndex(audible)-160),end=Math.min(a.length,a.findLastIndex(audible)+1400)
    const pcm=Buffer.alloc((end-start)*2)
    for(let i=start;i<end;i++){
      const ramp=Math.min(1,(i-start)/20,(end-i-1)/320)
      pcm.writeInt16LE(Math.round(29190*ramp*a[i]/peak),2*(i-start))
    }
    const header=Buffer.from('524946460000000057415645666d74201000000001000100c05d000080bb0000020010006461746100000000','hex')
    header.writeUInt32LE(pcm.length+36,4)
    header.writeUInt32LE(pcm.length,40)
    writeFileSync(join(out,id+'.wav'),Buffer.concat([header,pcm]))
    ids.push(id)
  }
}
writeFileSync('src/foley.js','// Bygges med tools/foley.mjs\n'+ids.map(id=>`import ${id} from '../assets/sfx/${id}.wav'`).join('\n')+'\nexport const foley={'+ids.join(',')+'}\n')
console.log(ids.length,'lyde i',out)
