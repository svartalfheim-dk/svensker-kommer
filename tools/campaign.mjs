import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {strategies} from './plans.mjs'
import {tour} from '../src/tour.js'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1200,height:760}})
const errors=[]
page.on('pageerror',err=>errors.push(err.message))
page.setDefaultTimeout(90000)
await page.goto('http://127.0.0.1:4180/')
await page.waitForFunction(()=>window.app)
try{
  for(const [step,index] of tour.entries()){
    const order=strategies[index]
    const result=await page.evaluate(({index,order})=>{
      const {game:g,view:v,hud:h}=app
      if(g.index!==index)throw Error('Wrong map')
      if(!g.placeHero(order.pop()))throw Error('Mangler helt')
      const plans=order.flatMap((p,i)=>[[p,[1,0,2,3][i%4]],[p],[p]])
      let waves=0
      while(!g.done&&waves<11){
        waves++
        for(let i=0;i<plans.length;){
          const [p,t]=plans[i]
          if(t===undefined?g.upgrade(p):g.build(p,t))plans.splice(i,1)
          else i++
        }
        h.refresh()
        h.action()
        let timeout=0
        while(g.state==='running'&&timeout++<9000){
          if(!g.used&&g.spent>=8)h.action()
          g.tick(1/60)
          if(timeout===400&&(waves===4||waves===9)){v.draw(6.7);app.fx.render(.1)}
          if(!(timeout%60))app.fx.clear()
        }
      }
      return {state:g.state,lives:g.lives,wave:g.wave,stars:app.score(),label:document.querySelector('#modal h2')?.textContent}
    },{index,order})
    console.log(index,result)
    assert.equal(result.state,'won')
    assert.equal(result.wave,10)
    assert.ok(result.stars>0)
    if(step!==tour.length-1)await page.locator('[data-page="next"]').click()
  }
  await page.locator('[data-page="maps"]').click()
  assert.equal(await page.locator('.maprow').count(),4)
  assert.deepEqual(errors,[])
} finally{await browser.close()}
