// IDs are stable because saved stars and stamps refer to them. The display order is geographical.
export const regions=[
  {name:'København',ids:[0,1,2,14],x:497,y:365},
  {name:'Jylland',ids:[3,4,7,8,9],x:154,y:218},
  {name:'Fyn og Storebælt',ids:[6,10,11,12],x:262,y:485},
  {name:'Sjælland og øerne',ids:[5,13,15,16],x:470,y:557}
]
export const district=id=>regions.findIndex(r=>r.ids.includes(id))
export const tour=regions.flatMap(r=>r.ids)
export const numberFor=id=>String(tour.indexOf(id)+1).padStart(2,'0')
