import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,maps,towers} from '../src/game.js'
import {footprint} from '../src/placement.js'
import {checkpoint,readProgress,loadRound} from '../src/progress.js'
import {Practice,holger,guard} from '../src/practice.js'

const lawn=()=>''
function put(g,x,z,type){
  const site=g.site(x,z,type)
  assert.ok(site.ok,site.reason)
  const i=g.locate(site,type)
  assert.ok(i>=0)
  assert.ok(type===-1?g.placeHero(i):g.build(i,type))
  const p=g.pads[i]
  assert.deepEqual([p.x,p.z,p.y],[site.x,site.z,0])
  return p
}

test('En forhåndsvisning afrunder til halve enheder uden at oprette pladser',()=>{
  const g=new Game(),base=g.pads.length
  const calls=[]
  g.terrain=(...args)=>{calls.push(args);return ''}
  for(let type=-1;type<towers.length;type++){
    assert.ok(footprint(type)>1&&footprint(type)<1.5)
    assert.deepEqual(g.site(-3.74,2.83,type),{x:-3.5,z:3,y:0,i:-1,ok:true,reason:''})
    assert.deepEqual(calls.at(-1),[-3.5,3,footprint(type)])
  }
  for(const [x,z,type] of [[NaN,0,1],[0,Infinity,2],[null,0,0],[1,1,-2],[1,1,towers.length],[1,1,'0'],[1,2,1.5],[800,0,1]]){
    const site=g.site(x,z,type)
    assert.ok(!site.ok&&site.reason)
    assert.equal(g.locate(site,type),-1)
  }
  for(let n=0;n<100;n++)assert.equal(g.locate(g.site(n/10,12,0),0),base)
  assert.equal(g.pads.length,base)
  assert.equal(g.coins,350)
})

test('Uden et terrænkort er ruten stadig fri på alle 17 baner',()=>{
  for(const [i,map] of maps.entries()){
    const g=new Game(i)
    for(let d=0;d<g.route.length;d+=1.75){
      const p=g.route.at(d)
      assert.match(g.site(p.x,p.z,-1).reason,/vejen/,map.name)
    }
    assert.ok(g.site(0,18,0).ok,map.name)
  }
})

test('Terræn og betaling kontrolleres igen ved køb. Afslag efterlader ingen tomme punkter',()=>{
  const g=new Game(),n=g.pads.length
  g.terrain=lawn
  const site=g.site(10,12,1)
  g.terrain=()=>'Her er vand.'
  assert.equal(g.site(10,12,1).reason,'Her er vand.')
  assert.equal(g.locate(site,1),-1)
  g.terrain=lawn
  const i=g.locate(site,1)
  assert.equal(i,n)
  g.terrain=()=>'Her står en bygning.'
  assert.ok(!g.build(i,1))
  assert.equal(g.pads.length,n)
  assert.equal(g.coins,350)
  g.terrain=lawn
  assert.ok(!g.build(g.locate(site,1),0))
  assert.ok(!g.placeHero(g.locate(site,1)))
  assert.equal(g.locate({...site,y:4},1),-1)
  assert.equal(g.pads.length,n)
  assert.equal(g.locate(site,1),n)
  g.coins=124
  assert.ok(!g.build(n,1))
  assert.equal(g.locate(site,1),-1)
  assert.equal(g.coins,124)
  assert.equal(g.pads.length,n)
  g.coins=125
  const p=put(g,10,12,1)
  assert.equal(p.i,n)
  assert.ok(p.free)
  assert.equal(g.coins,0)
  assert.equal(g.pads.length,n+1)
  g.start()
  assert.equal(g.locate(g.site(14,12,-1),-1),-1)
  assert.equal(g.heroPad,-1)
})

test('Den flyttede helt kan rykke et halvt skridt, men ingen må overlappe et andet forsvar',()=>{
  const g=new Game()
  g.terrain=lawn
  const first=put(g,1,12,-1)
  assert.ok(!g.site(1,12,-1).ok)
  assert.ok(!g.site(1.5,12,0).ok)
  const second=put(g,1.5,12,-1)
  assert.ok(!first.hero&&second.hero)
  assert.equal(g.site(4,12,0).ok,true)
  assert.equal(g.site(4,12,8).ok,false)
  const p=put(g,4,12,0)
  assert.equal(g.locate(g.site(2,12,-1),-1),-1)
  assert.equal(g.heroPad,second.i)
  assert.equal(g.pads.filter(q=>q.hero).length,1)
  assert.equal(g.coins,275)
  assert.ok(g.sell(p.i))
  assert.equal(g.site(4,12,0).i,p.i)
  assert.equal(g.coins,331)
  for(let x=2;x<=20;x+=.5)put(g,x,12,-1)
  assert.equal(g.pads.length,g.map.pads.length+2)
  assert.equal(g.coins,331)
})

test('Faste pladser og frie placeringer overholder samme indbyrdes afstand i begge retninger',()=>{
  const g=new Game()
  g.terrain=lawn
  const roof=g.pads[7],old=g.pads[0]
  const p=put(g,roof.x,roof.z,2)
  assert.ok(!g.build(roof.i,0)&&!g.placeHero(roof.i))
  assert.ok(g.sell(p.i)&&g.build(roof.i,0))
  assert.equal(roof.tower.stats.range,towers[0].range*1.25)
  assert.ok(!g.site(roof.x,roof.z,-1).ok)
  assert.ok(g.placeHero(old.i))
  assert.ok(!g.site(old.x,old.z,1).ok)
  const practice=new Practice()
  practice.terrain=lawn
  assert.ok(!practice.site(-10,1,-1).ok)
  assert.ok(practice.placeHero(holger)&&practice.build(guard.pad,guard.type))
})

test('Ingen begrænsning til de gamle ni eller ti pladser. Faste indeks og kortdata bevares',()=>{
  for(const [i,map] of maps.entries()){
    const g=new Game(i),before=structuredClone(map.pads)
    g.terrain=lawn
    g.coins=5000
    for(let j=0;j<before.length;j++)assert.ok(g.build(j,0))
    for(let x=-21;x<=21;x+=3)put(g,x,16,8)
    put(g,0,19,-1)
    assert.equal(g.pads.length,before.length+16)
    assert.deepEqual(g.pads.slice(0,before.length).map(p=>p.y?[p.x,p.z,p.y]:[p.x,p.z]),before)
    assert.deepEqual(map.pads,before)
    assert.deepEqual(g.pads.map(p=>p.i),g.pads.map((_,j)=>j))
  }
})

test('Nye pladser bruger den normale pris og Arnes rabat under en bølge',()=>{
  const g=new Game()
  g.terrain=lawn
  assert.ok(g.chooseHero(6))
  put(g,5,12,-1)
  g.start()
  assert.ok(g.rally())
  g.coins=60
  const p=put(g,9,12,0)
  assert.equal(g.coins,0)
  assert.equal(g.refund(p.i),60)
  assert.ok(g.sell(p.i))
  assert.equal(g.coins,60)
  assert.equal(g.locate(g.site(9,12,0),0),-1)
})

test('Med fyldte pladser finder bronzekopien det nærmeste lovlige punkt uden betaling',()=>{
  const g=new Game()
  assert.ok(g.chooseHero(5)&&g.placeHero(8))
  g.coins=8*75
  for(let i=0;i<8;i++)assert.ok(g.build(i,0))
  assert.equal(g.coins,0)
  const n=g.pads.length
  g.start()
  g.terrain=()=>'Vand'
  assert.ok(!g.rally()&&!g.used)
  assert.equal(g.pads.length,n)
  g.terrain=(x,z,r)=>{
    assert.equal(r,footprint(0))
    return z===7.5&&(x===-16.5||x===-17)||x===-19&&z===7?'':'Vand'
  }
  assert.ok(g.rally())
  const p=g.pads[n]
  assert.ok(p.tower.copy&&p.free)
  assert.deepEqual([p.x,p.z],[-16.5,7.5])
  assert.equal(g.coins,0)
  assert.ok(!g.sell(n)&&!g.upgrade(n))
  assert.equal(checkpoint(g).pads.length,n)
  g.queue=[]
  for(const e of g.enemies)e.hp=0
  g.tick(1/60)
  assert.equal(p.tower,null)
  assert.equal(checkpoint(g).sites,undefined)
})

function fixture(){
  const g=new Game()
  g.terrain=lawn
  g.coins=1600
  assert.ok(g.chooseHero(3)&&g.build(8,0))
  const sold=put(g,-4,15,2)
  put(g,10,15,-1)
  const solar=put(g,7,15,6)
  put(g,4,15,4)
  assert.ok(g.trainHero()&&g.upgrade(solar.i)&&g.upgrade(solar.i,1)&&g.cycleAim(solar.i))
  assert.ok(g.sell(sold.i))
  return checkpoint(g)
}
test('Lagring udelader solgte pladser og genskaber helten, grenvalg, sigte og støtte',()=>{
  const data=fixture()
  assert.deepEqual(data.sites,[[10,15],[7,15],[4,15]])
  assert.equal(data.pads.length,maps[0].pads.length+3)
  assert.equal(data.heroPad,maps[0].pads.length)
  const g=loadRound(0,JSON.parse(JSON.stringify(data)),()=>assert.fail('uventet hændelse'))
  assert.deepEqual(checkpoint(g),data)
  assert.ok(g.pads[g.heroPad].hero)
  const p=g.pads[g.heroPad+1]
  assert.ok(p.free&&p.tower.sight)
  assert.equal(p.tower.boost,.25)
  assert.equal(p.tower.path,1)
  assert.equal(p.tower.aim,1)
  assert.equal(p.tower.stats.tier,2)
  assert.equal(g.pads[8].tower.stats.range,towers[0].range*1.25)
})

test('Gemte pladser skal være besat, have to koordinater i halve enheder og ligge fri af hinanden',t=>{
  const original=fixture(),before=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  let data=original
  const value={getItem:k=>k==='sk-kampagne-1-0'?JSON.stringify(data):null}
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value})
  t.after(()=>{if(before)Object.defineProperty(globalThis,'localStorage',before);else delete globalThis.localStorage})
  assert.deepEqual(readProgress()[0],original)
  for(const change of [
    d=>{delete d.sites},d=>{d.sites=null},d=>d.sites.push([1,1]),d=>d.sites.pop(),
    d=>{d.heroPad=-1},d=>{d.heroPad++},d=>{d.pads.pop()},d=>{d.pads[10]=null},
    d=>{d.pads[10].type=99},d=>{d.pads[10].cd='0'},d=>{d.pads[10].angle=null},
    ...[null,1,[3],[8,5,0],[null,4],['10',15],[10.01,15],[10,300],[7,15],[5,15],[-8.5,-4]]
      .map(point=>d=>{d.sites[0]=point})
  ]){
    data=structuredClone(original)
    change(data)
    assert.equal(readProgress()[0],null,JSON.stringify(data))
    assert.equal(loadRound(0,data).heroPad,-1)
  }
})

test('En kamp på Christiansborg kan vindes alene med frie placeringer og genindlæsning før hver bølge',()=>{
  let g=new Game()
  put(g,16,5,-1)
  const plan=[[-7.5,3,1],[-1.5,6.5,0],[10,2,2],[-13.5,1.5,3],[7,6.5,1]]
  for(let wave=1;wave<=g.waveCount;wave++){
    assert.equal(g.wave,wave)
    for(const [x,z,type] of plan){
      let p=g.pads.find(p=>p.x===x&&p.z===z)
      if(!p){
        if(g.price(type)>g.coins)break
        p=put(g,x,z,type)
      }
      while(p.tower.rank<3&&g.upgrade(p.i)){}
      if(p.tower.rank<3)break
    }
    const saved=checkpoint(g)
    g=loadRound(0,JSON.parse(JSON.stringify(saved)))
    assert.deepEqual(checkpoint(g),saved)
    assert.ok(g.pads.every(p=>p.free||!p.tower&&!p.hero))
    g.start()
    while(g.state==='running'){
      if(!g.used&&g.spent>=8)g.rally()
      g.tick(1/60)
    }
  }
  assert.equal(g.state,'won')
})
