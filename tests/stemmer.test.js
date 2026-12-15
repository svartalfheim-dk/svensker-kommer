import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {helte} from '../src/helte.js'
import {lines,exchanges,local,reactions} from '../src/replikker.js'
import {Speech} from '../src/stemmer.js'

test('Alle svenske tekster og fire replikker pr. helt har hver sit klip i lydpakken',()=>{
  const index=JSON.parse(readFileSync(new URL('../assets/stemmer.json',import.meta.url)))
  const data=readFileSync(new URL('../assets/stemmer.bin',import.meta.url))
  const swedish=[lines,local,exchanges,reactions].flatMap(b=>Object.values(b).flat())
  const danish=helte.flatMap((_,i)=>[0,1,2,3].map(n=>'hero'+i+'-'+n))
  assert.equal(swedish.length,168)
  assert.equal(danish.length,52)
  assert.deepEqual(Object.keys(index).sort(),[...swedish,...danish].sort())
  let offset=0
  for(const [start,length] of Object.values(index).sort((a,b)=>a[0]-b[0])){
    assert.equal(start,offset)
    assert.ok(length>0)
    assert.equal(data[start],255)
    offset+=length
  }
  assert.equal(offset,data.length)
})

test('Helten skifter mellem to kampråb. En gentaget evne udløser ikke et ekstra råb',()=>{
  const speech=new Speech({})
  const heard=[]
  speech.say=(...args)=>heard.push(args)
  for(const event of ['placeHero','buff','buff','burst','buff'])speech.emit(event,{hero:9})
  speech.emit('burst',{hero:9,repeat:true})
  speech.emit('quip',{text:'Hej!',actor:{x:4},reply:true})
  assert.deepEqual(heard.slice(0,5),[0,1,2,3,1].map(n=>['hero9-'+n,true]))
  assert.deepEqual(heard.slice(5),[['Hej!',false,4,true]])
})

test('En pause under afkodning annullerer afspilning også efter genoptagelse',async()=>{
  let played=false
  const ctx={currentTime:0,decodeAudioData:async()=>({duration:2}),createBufferSource(){played=true}}
  const speech=new Speech({ctx,audible:true,levels:{speech:80}},new Uint8Array(4),{test:[0,4]})
  const pending=speech.say('test',true)
  speech.stop()
  await pending
  assert.ok(!played)
  assert.ok(!speech.heroSpeaking)
})
