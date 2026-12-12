import {readFile,writeFile} from 'node:fs/promises'
// Forenklet kystlinje til kampagnevælgeren. Bornholm er rykket ind i kortets nederste hjørne.
const src='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson'
const {features}=process.argv[2]?JSON.parse(await readFile(process.argv[2],'utf8')):await (await fetch(src)).json()
const danmark=features.find(f=>f.properties.ADMIN==='Denmark')
const xy=([x,y])=>[Math.round(20+(x-7.5)*93-(x>14?152:0)),Math.round(19+(58.16-y)*157+(x>14?14:0))]
const coast=danmark.geometry.coordinates.map(([ring])=>'M'+ring.map(xy).map(p=>p.join(',')).filter((p,i,all)=>p!==all[i-1]).join(' ')+'Z').join('')
await writeFile('src/kyst.js',`// Kortdata fra Natural Earth, bearbejdet med tools/kort.mjs\nexport const coast='${coast}'\n`)
