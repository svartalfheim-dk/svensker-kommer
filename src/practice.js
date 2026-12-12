import {Game} from './game.js'
import {skillTargets} from './evner.js'

// Øvebanen bruger slottets pladser, rute og almindelige priser i en selvstændig kamp.
const waves=['sssss','rrsrssr','hhhhhrrs']
export const guard={pad:8,type:0},ice={pad:0,type:2},holger=2
export class Practice extends Game{
  constructor(onEvent){
    super(0,onEvent)
    this.practice=true
    this.map={...this.map,factor:.78}
  }
  get preview(){return waves[this.wave-1]}
  get waveCount(){return waves.length}
  get canChoose(){return false}
  get task(){
    if(this.done)return 'finish'
    const ready=this.state==='ready',frost=this.pads[ice.pad].tower
    if(this.wave===1){
      if(this.heroPad<0)return 'hero'
      if(!this.pads[guard.pad].tower)return 'guard'
      if(ready)return 'start1'
      if(this.used)return 'defend'
      return this.spent<2.4?'bridge':'push'
    }
    if(this.wave===2){
      if(ready)return 'start2'
      if(frost)return 'slow'
      return this.spent<1?'runners':'ice'
    }
    if(ready){
      if(frost.rank===1)return 'upgrade'
      if(frost.rank===2)return 'specialize'
      if(this.heroRank<2)return 'train'
      return 'start3'
    }
    if(this.casts.has(ice.type))return 'frozen'
    return this.spent>=1.8&&skillTargets(this,ice.pad).length?'freeze':'horses'
  }
  // Bevar det rigtige øjeblik, også hvis spilleren læser en forklaring på vejen.
  get waiting(){return ['push','ice','freeze'].includes(this.task)}
  get purchase(){return this.task==='guard'?guard:this.task==='ice'?ice:null}
  placeHero(i){return this.task==='hero'&&i===holger&&super.placeHero(i)}
  build(i,type){
    const p=this.purchase
    return !!p&&p.pad===i&&p.type===type&&super.build(i,type)
  }
  sell(){return false}
  upgrade(i,path=0){
    return i===ice.pad&&this.task===(path===1?'specialize':'upgrade')&&super.upgrade(i,path)
  }
  trainHero(){return this.task==='train'&&super.trainHero()}
  start(){if(this.task.startsWith('start'))super.start()}
  rally(){return (this.task==='push'||this.wave>1)&&super.rally()}
  castTower(i){return this.task==='freeze'&&super.castTower(i)}
}
