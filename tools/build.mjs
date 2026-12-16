import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile,cp,rm} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'

const digest=data=>createHash('sha256').update(data).digest('hex')
function options(development,android){
  const image=android?'file':'dataurl'
  return {
    entryPoints:['src/main.js'],bundle:true,format:'iife',target:'es2020',minify:!development,
    loader:{'.png':image,'.glb':'binary','.wav':'binary','.bin':'binary','.woff2':image,'.webp':image},
    define:{DEBUG:String(development),ANDROID_APP:String(android)}
  }
}
export async function make(development=false){
  const {outputFiles}=await build({...options(development,false),write:false,outfile:'game.js'})
  const js=outputFiles.find(o=>o.path.endsWith('.js')).text, css=outputFiles.find(o=>o.path.endsWith('.css'))?.text||''
  const licenses=(await Promise.all(['LICENSE.md','LICENSER.md'].map(path=>readFile(path,'utf8')))).join('\n')
  let html=(await readFile('index.html','utf8')).replace('</head>',()=>'<script type="text/plain" id="licenses">'+licenses+'</script></head>')
  if(development)html=withoutAppLinks(html)
  return html.replace('</head>',()=>'<style>'+css+'</style></head>').replace('</body>',()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script></body>')
}

// Keep index.html small for Android's WebView. The APK contains all assets
// and is updated as one unit, independently of the PWA's service worker.
async function androidBundle(){
  const dir='dist-android'
  await rm(dir,{recursive:true,force:true})
  const version=JSON.parse(await readFile('package.json','utf8')).version
  await build({...options(false,true),outfile:dir+'/game.js',assetNames:'assets/[name]-[hash]'})
  const html=withoutAppLinks(await readFile('index.html','utf8'))
    .replace('__APP_RELEASE__',version)
    .replace('</head>','<link rel="stylesheet" href="game.css">\n</head>')
    .replace('</body>','<script src="game.js"></script>\n</body>')
  const licenses=['LICENSE.md','LICENSER.md','node_modules/@capacitor/core/LICENSE','node_modules/@capacitor/app/LICENSE']
  await writeFile(dir+'/licenser.txt',(await Promise.all(licenses.map(path=>readFile(path,'utf8')))).join('\n'))
  await writeFile(dir+'/index.html',html)
  console.log('Svenskerne Kommer! · Android '+version)
}

// The dev server and the downloadable single file need no network requests.
export function withoutAppLinks(html){
  return html.replace(/^  <link rel="(?:manifest|apple-touch-icon|icon)"[^>]+>\n/gm,'')
    .replace('  <title>', '  <link rel="icon" href="data:,">\n  <title>')
}

export async function release(html,dir='dist'){
  const worker=await readFile('src/service-worker.js','utf8')
  const manifest='manifest.webmanifest'
  const {icons}=JSON.parse(await readFile('public/'+manifest,'utf8'))
  const assets=[manifest,'icons/apple-touch-icon.png',...icons.map(i=>i.src)]
  const checksums={}
  for(const file of assets)checksums[file]=digest(await readFile('public/'+file))
  const version=digest(digest(html)+worker+JSON.stringify(checksums)).slice(0,12)
  const page=html.replace('__APP_RELEASE__',version)
  checksums['./']=digest(page)
  const sw=worker.replace('__RELEASE__',version).replace('__CHECKSUMS__',JSON.stringify(checksums))
  await mkdir(dir,{recursive:true})
  await cp('public',dir,{recursive:true})
  await writeFile(dir+'/index.html',page)
  await writeFile(dir+'/sw.js',sw)
  return version
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  if(process.argv.includes('--android'))await androidBundle()
  else{
    const html=await make()
    const version=await release(html)
    console.log('Svenskerne Kommer! · '+version+' · dist/index.html og webapp · '+Math.round(html.length/1024)+' kB')
  }
}
