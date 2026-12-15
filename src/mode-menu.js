import {modes} from './felttog.js'
import {fairy,felttogArt} from './collection.js'
import {svg} from './icons.js'

const intros={
  quick:'Den korte tur med de fem klassiske svenskere.',
  easy:'Lær seks nye svenskere og deres immuniteter at kende.',
  normal:'Højere tempo og spurter på den sidste del af ruten.',
  hard:'Stærke fortropper, hurtige afslutninger og få liv.'
}
const badges={quick:fairy(3),easy:felttogArt(3),normal:felttogArt(6),hard:fairy(7)}
export function modeButton(g){
  return `${badges[g.mode]}<span><small>Sværhedsgrad</small>${modes[g.mode].name} · ${g.endless?'∞':g.waveCount} <span>bølger</span></span>${svg('chevron')}`
}
export function modeMenu(app){
  const g=app.game,id=g.index
  const rows=Object.entries(modes).map(([key,m])=>{
    const {progress,records,best,sessions}=app.profiles[key]
    const session=sessions[id],round=progress[id],here=g.mode===key
    const saved=session?.state==='lost'?round:session||round
    const label=here?'Valgt':saved?.won||saved?.state==='won'?'Sejr':saved?.wave?'Fortsæt · '+saved.wave:'Vælg'
    const record=records[id]
    return `<button data-mode="${key}" aria-pressed="${here}">
      ${badges[key]}<span class="mode-info">
        <b>${m.name} <em>· ${m.waves} bølger</em></b>
        <span>${m.lives} liv · ${m.gold} guld</span>
        <span class="mode-desc">${intros[key]}</span>
        ${record||best[id]?`<span class="mode-record">${'★'.repeat(best[id]||0)} ${record?'Rekord · '+record+' bølger':''}</span>`:''}
      </span><span class="mode-go">${label}</span>
    </button>`
  }).join('')
  return `<small>${g.map.name}</small><h2>Vælg sværhedsgrad</h2>
    <div class="mode-list">${rows}</div>
    <p>Hver sværhedsgrad gemmes for sig. I de lange spil skal du stoppe den sidste konge. Efter sejren kan du fortsætte i <b>frit spil</b> med dit forsvar.</p>`
}
