// Graphify registrerer også urettede kanter. Se derfor efter konkrete, rettede
// kald i syntakstræet for de funktioner, vi har knyttet til grafens handlinger.
import {parse} from 'acorn'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {posix} from 'node:path'

function walk(node,visit){
  if(!node?.type)return
  visit(node)
  for(const value of Object.values(node)){
    if(Array.isArray(value))value.forEach(child=>walk(child,visit))
    else if(value?.type)walk(value,visit)
  }
}
function inspect(file,source){
  const imports=new Map(),functions=new Map()
  const tree=parse(source,{sourceType:'module',ecmaVersion:'latest',locations:true})
  const add=(name,body)=>{
    if(!functions.has(name))functions.set(name,[])
    functions.get(name).push(body)
  }
  for(const statement of tree.body){
    const node=statement.declaration||statement
    if(node.type==='ImportDeclaration'){
      const path=posix.join(posix.dirname(file),node.source.value)
      for(const s of node.specifiers)if(s.imported)imports.set(s.local.name,path+'#'+s.imported.name+'()')
    }
    if(node.type==='FunctionDeclaration')add(node.id.name+'()',node.body)
    if(node.type==='ClassDeclaration')for(const method of node.body.body){
      if(method.type==='MethodDefinition')add('.'+method.key.name+'()',method.value.body)
    }
  }
  return {imports,functions}
}

export function checkCalls(edges,mapping,read=file=>readFileSync(file,'utf8')){
  const modules=new Map(),locations=new Map()
  for(const {id,targets,selectors} of mapping.bindings){
    const {file,label}=selectors[0].symbol
    assert.match(file,/^src\/[\w-]+\.js$/)
    if(!modules.has(file))modules.set(file,inspect(file,read(file)))
    const {imports,functions}=modules.get(file),bodies=functions.get(label)
    assert.equal(bodies?.length,1,id+' skal kunne findes ét sted i '+file)
    locations.set(file+'#'+label,{id,targets,body:bodies[0],file,imports})
  }

  const links=edges.filter(e=>e.relation==='calls'),found=new Map()
  for(const caller of locations.values()){
    walk(caller.body,node=>{
      if(node.type!=='CallExpression')return
      const {callee}=node
      let target
      if(callee.type==='Identifier')target=caller.imports.get(callee.name)??caller.file+'#'+callee.name+'()'
      // Spillets navngivne Game-metoder. Kontrollér også virkningen med adfærdsprøverne.
      if(callee.type==='MemberExpression'&&!callee.computed){
        const receiver=callee.object
        if(receiver.name==='g'||(receiver.type==='ThisExpression'&&caller.file==='src/game.js'))
          target='src/game.js#.'+callee.property.name+'()'
      }
      const called=locations.get(target)
      if(!called)return
      for(const edge of links)if(caller.targets.includes(edge.from)&&called.targets.includes(edge.to))
        found.set(edge.id,{from:caller.id,to:called.id,file:caller.file,line:node.loc.start.line})
    })
  }
  const missing=links.filter(e=>!found.has(e.id)).map(e=>e.id)
  assert.deepEqual(missing,[],'Mangler kald fra idealgrafen · '+missing.join(', '))
  return Object.fromEntries(found)
}
