import assert from 'node:assert/strict'

// De gamle jordpladser er skjulte pejlemærker. Alle placeringer sker med
// musen eller fingeren, også når udviklingsudgaven kan foreslå en fri plet.
export function fieldFor(page,touch=false,{offline=false}={}){
  const pad=i=>page.locator(`[data-p="${i}"]:visible`)
  const press=i=>touch?pad(i).tap():pad(i).click()
  const field=page.locator('canvas#field')

  async function empty(){
    assert.ok(await field.isHidden())
    assert.equal(await page.locator('[data-p]:visible').count(),0)
    const blocked=await page.locator('[data-p]').evaluateAll(buttons=>{
      if(!buttons.length)return ['Mangler pejlemærker']
      return buttons.filter(b=>{
        const x=parseFloat(b.style.left),y=parseFloat(b.style.top)
        return ![x,y,+b.dataset.x,+b.dataset.y,+b.dataset.z].every(Number.isFinite)||
          !document.elementFromPoint(x,y)?.closest('#view,#field')
      }).map(b=>b.dataset.p)
    })
    assert.deepEqual(blocked,[],'Tildækkede punkter på den tomme bane')
  }
  async function placing(){
    await field.waitFor({state:'visible',timeout:3500})
    const issues=await page.locator('[data-p]').evaluateAll(buttons=>buttons.filter(b=>{
      const roof=+b.dataset.y>0,occupied=b.matches('.built,.hero-spot')
      const r=b.getBoundingClientRect()
      if(!!r.width!==(occupied||roof))return true
      if(occupied)return b.matches('.eligible')
      return roof&&(!b.matches('.eligible')||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
    }).map(b=>b.dataset.p))
    assert.deepEqual(issues,[],'Kun tage og besatte steder skal kunne vælges')
  }
  async function ground(ref,type){
    const point=await page.locator(`[data-p="${ref}"]`).evaluate((b,{type,offline})=>{
      const x=+b.dataset.x,z=+b.dataset.z
      if(+b.dataset.y!==0)return null
      if(offline)return {x,z,sx:parseFloat(b.style.left),sy:parseFloat(b.style.top)}
      const options=[]
      for(let dx=-10;dx<=10;dx++)for(let dz=-10;dz<=10;dz++){
        const a=(Math.round(x*2)+dx)/2,c=(Math.round(z*2)+dz)/2
        options.push({x:a,z:c,d:(a-x)**2+(c-z)**2})
      }
      for(const p of options.sort((a,b)=>a.d-b.d)){
        if(!app.game.site(p.x,p.z,type).ok||!app.hud.field.visible(p.x,p.z))continue
        const v=app.view.project(p.x,0,p.z)
        if(document.elementFromPoint(v.x,v.y)?.closest('#view,#field'))
          return {x:p.x,z:p.z,sx:v.x,sy:v.y}
      }
    },{type,offline})
    assert.ok(point,`Intet frit terræn nær punkt ${ref} til type ${type}`)
    if(touch)await page.touchscreen.tap(point.sx,point.sy)
    else await page.mouse.click(point.sx,point.sy)
    return {x:point.x,y:0,z:point.z,type}
  }

  // Ved genindlæsning kan tomme pladser være fjernet og indeks ændret.
  async function occupied(point){
    const selector=point.type===-1?'.hero-spot':'.built'
    // I offlineudgaven klikkes det oprindelige pejlemærke før afrunding.
    const tolerance=offline&&point.id===undefined&&point.y===0 ? .5 : 0
    const found=await page.locator(`[data-p]${selector}:visible`).evaluateAll((buttons,{point,tolerance})=>{
      for(const b of buttons){
        const {p,x,y,z}=b.dataset
        if(+y===point.y&&Math.hypot(x-point.x,z-point.z)<=tolerance)
          return {x:+x,y:+y,z:+z,id:+p,type:point.type}
      }
    },{point,tolerance})
    assert.ok(found,'Placering mangler ved '+JSON.stringify(point))
    if(!offline)assert.ok(await page.evaluate(({id,x,y,z,type})=>{
      const g=app.game,p=g.pads[id]
      const location=y>0||p.free&&id>=g.map.pads.length
      return location&&p.x===x&&p.y===y&&p.z===z&&(type===-1?g.heroPad===id:p.tower?.type===type)
    },found))
    return found
  }
  async function place(ref,type){
    await placing()
    const roof=await page.locator(`[data-p="${ref}"]`).evaluate(b=>
      +b.dataset.y>0?{x:+b.dataset.x,y:+b.dataset.y,z:+b.dataset.z}:null)
    if(roof)await press(ref)
    const point=roof?{...roof,type}:await ground(ref,type)
    const current=await occupied(point)
    assert.ok(await field.isHidden())
    assert.equal(await page.locator('[data-p]:visible:not(.built,.hero-spot)').count(),0)
    return current
  }
  async function select(point){
    const current=await occupied(point)
    await press(current.id)
    return current
  }
  return {empty,placing,ground,place,occupied,select}
}
