import {marchPosition} from './formation.js'
import {losses} from './expedition.js'

export const battleUI=`
  <div id="royal" class="plate" hidden><span></span><div><i></i></div></div>
  <div id="march" class="plate" hidden><span></span><button hidden>Frem!</button></div>
  <button id="casualties" class="plate" hidden></button>
  <div id="crest" hidden><svg viewBox="0 0 20 16"><path d="M1 3l5 4 4-6 4 6 5-4-2 9H3zM3 13h14v2H3z"/></svg></div>`

export function battleStatus(h){
  const g=h.g,live=g.state==='running',boss=g.boss
  const crown=document.getElementById('crest'),royal=document.getElementById('royal')
  const march=document.getElementById('march'),call=march.querySelector('button')
  const report=document.getElementById('casualties')
  const king=live&&g.enemies.find(e=>e.type==='b'&&e.hp>0)
  crown.hidden=!king
  if(king){
    const pos=marchPosition(king)
    const p=h.app.view.project(pos.x,king.duck>0?1.7:king===boss?3.9:2.9,pos.z)
    crown.style.transform=`translate(${p.x}px,${p.y}px) translate(-50%,-100%)`
  }
  royal.hidden=!live||!boss||(!king&&!g.fika)
  if(!royal.hidden){
    const hp=king?Math.ceil(100*boss.hp/boss.max):0
    const label=g.fika>0?'Fika om '+Math.ceil(g.fika)+' s · 4 løbere':'Kong Kanel · '+hp+' %'
    if(royal.firstChild.textContent!==label)royal.firstChild.textContent=label
    royal.lastChild.firstChild.style.width=hp+'%'
  }
  march.hidden=!live||!g.breakLeft||h.inspecting
  if(!march.hidden){
    const label='Næste optog om '+Math.ceil(g.breakLeft)+' s'
    if(march.firstChild.textContent!==label)march.firstChild.textContent=label
    call.hidden=!g.veteran
    const title='Kald frem · +'+Math.ceil(g.breakLeft*3)+' guld'
    if(call.textContent!==title)call.textContent=title
  }
  report.hidden=g.state!=='ready'||!g.leaks.length||g.practice||h.deckOpen||h.placing||h.spot>=0||h.picked>=0
  if(!report.hidden)report.textContent='Sidste bølge · −'+g.leaks.reduce((n,x)=>n+x.loss,0)+' liv ›'
}

export function lossReport(g){
  return `<h2>Bølge ${g.wave-1}</h2>${losses(g)}`
}
