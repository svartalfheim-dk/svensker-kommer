// Kopiér seneste commit uden historik, lokale filer eller udgivelsesdestination.
// Brug systemets Git og tar, så en ny kopi kan laves før npm ci.
import {execFileSync} from 'node:child_process'
import {mkdirSync,realpathSync} from 'node:fs'
import {relative,resolve,isAbsolute,sep,dirname,basename} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const [target,option,...rest]=process.argv.slice(2)
if(!target||target.startsWith('-')||(option!==undefined&&option!=='--eksempel')||rest.length){
  console.error('Brug node tools/spilkopi.mjs ../nyt-spil [--eksempel]')
  process.exit(1)
}
const requested=resolve(target)
const dest=resolve(realpathSync(dirname(requested)),basename(requested))
const child=relative(root,dest)
if(!child||(!isAbsolute(child)&&child!=='..'&&!child.startsWith('..'+sep))){
  console.error('Vælg en ny mappe uden for kilderepoet.')
  process.exit(1)
}
const git=(cwd,...args)=>execFileSync('git',args,{cwd,maxBuffer:128*1024*1024})
const commit=git(root,'rev-parse','HEAD').toString().trim()
const archive=git(root,'archive','--format=tar',commit,'--','.',':(exclude).openai',':(exclude).github')
try{
  mkdirSync(dest)
}catch(err){
  if(err.code!=='EEXIST')throw err
  console.error('Mappen findes allerede. Vælg et nyt navn.')
  process.exit(1)
}
execFileSync('tar',['-xf','-'],{cwd:dest,input:archive})
git(dest,'init','--quiet','-b','main')
if(option){
  const patches=['examples/duglygte.patch','examples/nattevagt.patch']
  git(dest,'apply','--check',...patches)
  git(dest,'apply',...patches)
}
console.log('Kopieret fra',commit,'til',dest)
console.log('Nyt Git-repo uden remotes. Åbn mappen og kør npm ci, npm test og npm run dev.')
console.log(option?'Vælg Menu → Missioner → Nattevagten.':'Se docs/opskrift.md og giv spillet sin egen identitet.')
