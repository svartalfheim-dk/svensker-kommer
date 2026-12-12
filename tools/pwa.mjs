// Serve three real builds on one temporary origin. Only the server changes,
// the browser's real worker, offline cache and update mechanism stay intact.
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {mkdtemp,readFile,rm,appendFile} from 'node:fs/promises'
import {createReadStream} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,extname} from 'node:path'
import {chromium,devices} from 'playwright'
import {make,release} from './build.mjs'
import {fieldFor} from './field-helper.mjs'

const dir=await mkdtemp(join(tmpdir(),'svenskerne-pwa-'))
let deployed='a'
const types={'.html':'text/html;charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.js':'text/javascript'}
const server=createServer((req,res)=>{
  let file=new URL(req.url,'http://localhost/').pathname.slice(1)||'index.html'
  if(!/^(?:index\.html|sw\.js|manifest\.webmanifest|icons\/[\w-]+\.png)$/.test(file)){
    res.writeHead(404).end()
    return
  }
  res.setHeader('Cache-Control','no-cache')
  res.setHeader('Content-Type',types[extname(file)])
  createReadStream(join(dir,deployed,file)).on('error',()=>res.writeHead(404).end()).pipe(res)
})
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
let url
const errors=[]
async function open(standalone=false){
  const ctx=await browser.newContext({...devices['Pixel 7'],deviceScaleFactor:1})
  if(standalone)await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}))
  const p=await ctx.newPage()
  p.setDefaultTimeout(45000)
  const on=selector=>p.locator(selector)
  const tap=selector=>on(selector).tap()
  const ready=async()=>{
    await on('#level').waitFor()
    await on('#loading').waitFor({state:'hidden'})
    await p.waitForFunction(()=>navigator.serviceWorker.controller)
  }
  p.on('pageerror',e=>errors.push(String(e)))
  await p.goto(url)
  await ready()
  return {ctx,p,on,tap,ready,field:fieldFor(p,true,{offline:true})}
}
try{
  const html=await make()
  const build=id=>release(html.replace('<title>',`<meta name="test" content="${id}"><title>`),join(dir,id))
  const a=await build('a')
  await build('broken')
  await appendFile(join(dir,'broken','icons','shield-mask.png'),'truncated')
  const b=await build('b')
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  url=`http://127.0.0.1:${server.address().port}/`

  const {ctx,p,on,tap,ready,field}=await open()
  const version=()=>on('meta[name=sk-version]').getAttribute('content')
  const caches=()=>p.evaluate(()=>window.caches.keys())
  assert.equal(await version(),a)
  const dev=await ctx.newCDPSession(p)
  assert.deepEqual((await dev.send('Page.getAppManifest')).errors,[])
  assert.deepEqual((await dev.send('Page.getInstallabilityErrors')).installabilityErrors,[])
  await tap('#start')
  const hero=await field.place(1,-1)
  await tap('#build-toggle')
  await tap('[data-id="0"]')
  const tower=await field.place(2,0)
  await tap('#speed')
  await tap('#speed')
  await tap('#pause')
  await tap('#app-menu')
  await on('#offline-state').getByText('Klar til offlinebrug').waitFor()
  await tap('#app-saves')
  const downloaded=p.waitForEvent('download')
  await tap('#save-download')
  const path=await (await downloaded).path()
  const code=await readFile(path,'utf8')
  assert.match(code,/^SK1\./)
  await tap('.exit')
  console.log('Manifest, installationstjek, opstilling og hentet spilkopi OK')

  await tap('#start')
  await tap('#pause')
  await tap('#app-menu')
  deployed='broken'
  await tap('#update-app')
  await on('#release-status').getByText(/mislykkedes/).waitFor()
  assert.equal(await version(),a)
  assert.deepEqual(await caches(),['svenskerne-spil-'+a])
  console.log('Afvist opdatering med beskadiget ikon, oprindelig version bevaret')

  deployed='b'
  await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
  await on('#release-status').getByText(/ny version er klar/i).waitFor()
  assert.ok(await on('#update-app').isDisabled())
  assert.equal(await version(),a)
  await tap('.exit')
  await p.waitForFunction(()=>document.querySelector('#waves').textContent.includes('2/10'))
  const gold=await on('#balance').textContent()
  await tap('#pause')
  await tap('#app-menu')
  await Promise.all([p.waitForEvent('load'),tap('#update-app')])
  await ready()
  assert.equal(await version(),b)
  assert.deepEqual(await caches(),['svenskerne-spil-'+b])
  await field.occupied(hero)
  await field.occupied(tower)
  assert.equal(await on('#balance').textContent(),gold)
  console.log('Ny version hentet under bølgen og åbnet efter bølgen med samme opstilling og guld')

  await ctx.setOffline(true)
  await p.goto(url+'?offline')
  await ready()
  assert.equal(await version(),b)
  await field.occupied(hero)
  await field.occupied(tower)
  assert.match(await on('#waves').textContent(),/2\/10/)
  assert.equal(await on('#balance').textContent(),gold)
  await ctx.setOffline(false)
  console.log('Offline åbning af ny version med bølge 2 OK')

  // Independent browser storage, e.g. a separate home-screen app on iOS.
  const second=await open(true)
  await second.tap('#pause')
  await second.tap('#app-menu')
  assert.ok(await second.on('#app-install').isHidden())
  await second.tap('#app-saves')
  await second.on('#save-code').fill(code.slice(0,-2))
  await second.tap('#save-preview')
  assert.ok(await second.on('#save-review').isHidden())
  await second.on('#save-file').setInputFiles(path)
  await second.on('#save-review').waitFor()
  await second.tap('#save-cancel')
  assert.equal(await second.on('#balance').textContent(),'350')
  await second.on('#save-code').fill(code)
  await second.tap('#save-preview')
  await second.on('#save-review').waitFor()
  await Promise.all([second.p.waitForEvent('load'),second.tap('#save-confirm')])
  await second.ready()
  await second.field.occupied(hero)
  await second.field.occupied(tower)
  assert.equal(await second.on('#balance').textContent(),'275')
  assert.equal(await second.p.evaluate(()=>localStorage.getItem('sk-tempo')),'3')
  assert.deepEqual(errors,[])
  console.log('Filvalg, annullering, manuel kode og bekræftet gendannelse på ny profil OK')
}finally{
  await browser.close()
  server.close()
  await rm(dir,{recursive:true,force:true})
}
