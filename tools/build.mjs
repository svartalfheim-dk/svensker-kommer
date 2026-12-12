import {build} from 'esbuild'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
export async function make(development=false){
  let {outputFiles} = await build({entryPoints:['src/main.js'],bundle:true,format:'iife',target:'es2020',minify:!development,write:false,outfile:'game.js',loader:{'.png':'dataurl','.glb':'binary','.wav':'binary','.woff2':'dataurl','.webp':'dataurl'}, define:{'DEBUG':String(development)}})
  const js=outputFiles.find(o=>o.path.endsWith('.js')).text, css=outputFiles.find(o=>o.path.endsWith('.css'))?.text||''
  const licenses=await readFile('LICENSER.md','utf8')
  const html=(await readFile('index.html','utf8')).replace('</head>',()=>'<script type="text/plain" id="licenses">'+licenses+'</script></head>')
  return html.replace('</head>',()=>'<style>'+css+'</style></head>').replace('</body>',()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script></body>')
}
if(!process.argv[1].endsWith('dev.mjs')){
  await mkdir('dist',{recursive:true})
  const html=await make()
  await writeFile('dist/index.html',html)
  console.log('Selvstændigt spil i dist/index.html',Math.round(html.length/1024)+' kB')
}
