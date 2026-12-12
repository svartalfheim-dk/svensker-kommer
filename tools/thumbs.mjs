import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1140,height:840}})
page.setDefaultTimeout(90000)
await page.goto('http://127.0.0.1:4180/')
await page.waitForFunction(()=>window.view)
for(let i=0;i<3;i++){
  const data=await page.evaluate(i=>{
    if(i)window.app.load(i)
    const v=window.view
    v.still.show()
    if(i===2){
      const hub=v.pieces.mills[0].parent
      for(const obj of v.live.children)obj.visible=!!obj.isLight||obj===hub
      v.renderer.render(v.live,v.cam)
    }
    const c=document.createElement('canvas'),ctx=c.getContext('2d')
    const src=v.renderer.domElement
    const ratio=src.width/v.w
    c.width=420;c.height=300
    const w=src.width*[.76,.94,.98][i]
    ctx.drawImage(src,(src.width-w)/2,src.height*[.011,.014,.028][i],w,w*300/420,0,0,c.width,c.height)
    return c.toDataURL('image/webp',.9).split(',')[1]
  },i)
  await writeFile('assets/map'+i+'.webp',Buffer.from(data,'base64'))
}
await browser.close()
