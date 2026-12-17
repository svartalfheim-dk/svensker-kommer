// Undtagelser pr. fjende. Skub er uafhængigt af skade.
export const exceptions={
  k:{immune:[0],rule:'Livgarden rammer ikke.',warning:'Knækbrødsvagter går fri.'},
  c:{immune:[1],rule:'Tivolikanonen rammer ikke.',warning:'Krebsegæster går fri.'},
  i:{immune:[2],rule:'Frost virker ikke.',warning:'Vasaløbere går fri af frost.'},
  m:{immune:[3],rule:'Ørsteds lyn rammer ikke.',warning:'Midsommerdansere går fri.'},
  l:{immune:[6,9],rule:'Solvognen og Grisetåodde Fyr rammer ikke.',warning:'Luciabærere går fri.'},
  b:{immune:[10],windproof:true,rule:'Kongen går forbi Pølsevognen og står fast i møllens vind.',warning:'Kong Kanel går forbi.'}
}

export function immuneTo(id,type){
  return exceptions[id]?.immune.includes(type)??false
}

export const windMoves=e=>!exceptions[e.type]?.windproof

export function warnings(type){
  return Object.values(exceptions).filter(e=>e.immune.includes(type)).map(e=>' '+e.warning).join('')
}
