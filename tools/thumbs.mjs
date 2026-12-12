import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import {maps} from '../src/game.js'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1092,height:780}})
const start=Number(process.argv[2]||0), stop=Number(process.argv[3]||maps.length)
page.setDefaultTimeout(90000)
page.on('pageerror',console.error)
try{
  await page.goto('http://127.0.0.1:4180/')
  await page.waitForFunction(()=>window.app)
  for(let id=start;id<stop;id++){
    const data=await page.evaluate(i=>{
      if(i)window.app.load(i)
      const v=window.view
      const [,y,z,span]=[
        [0,5,-6,25],[0,2,0,33],[0,0,0,38],[0,4,-7,26],[0,4,-6,24],[0,4,-8,26],[0,4,-8,25],
        [0,5,-6,25],[0,2,-7,26],[0,2,-6,29],[0,2,-6,24],[0,5,-3,31],[0,1,0,33],
        [0,5.3,-7,25],[0,4,-4,22],[0,2,-6,25],[0,3,-7,23]
      ][i]
      v.focus={x:0,y,z,left:v.w*.5,top:v.h*.5,unit:v.h/span}
      v.place()
      const c=document.createElement('canvas'),ctx=c.getContext('2d')
      c.width=420;c.height=300
      ctx.imageSmoothingQuality='high'
      ctx.drawImage(v.renderer.domElement,0,0,c.width,c.height)
      v.focus=null
      return c.toDataURL('image/webp',.88).split(',')[1]
    },id)
    await writeFile('assets/map'+id+'.webp',Buffer.from(data,'base64'))
    console.log(id,maps[id].name)
  }
}finally{await browser.close()}
