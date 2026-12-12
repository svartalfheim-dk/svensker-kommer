// Render the same coat of arms as the game's level selector. Commit the
// resulting icons so a production build does not depend on a browser.
import {chromium} from 'playwright'
import {readFile,mkdir} from 'node:fs/promises'

const sheet=(await readFile('assets/atlas.png')).toString('base64')
const dir='public/icons'
await mkdir(dir,{recursive:true})
const browser=await chromium.launch()
try{
  const page=await browser.newPage()
  for(const [name,size,maskable] of [['shield-192',192],['shield-512',512],['shield-mask',512,true],['apple-touch-icon',180]]){
    await page.setViewportSize({width:size,height:size})
    await page.setContent(`<!doctype html><style>
      body{margin:0;display:grid;place-items:center;height:100vh;
        background:radial-gradient(ellipse at 50% 30%,#47708b 0%,#16324d 47%,#06142a 91%)}
      i{display:block;width:${maskable?76:94}vw;aspect-ratio:1;
        background:url(data:image/png;base64,${sheet}) 50% 50% / 300% 300% no-repeat;
        filter:drop-shadow(0 3vh 3vh #0009)}
    </style><i></i>`)
    await page.screenshot({path:dir+'/'+name+'.png'})
  }
}finally{await browser.close()}
