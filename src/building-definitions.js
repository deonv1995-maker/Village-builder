export const BUILDINGS={house:{id:'house',name:'Small house',width:4,depth:5,sections:[
 {id:'floor',name:'Stone floor',costs:{stone:8}},
 {id:'frame',name:'Timber frame',costs:{log:6}},
 ...['left','right','back','front'].map(id=>({id,name:id[0].toUpperCase()+id.slice(1)+' wall',costs:{log:2,stick:3}})),
 ...['roofLeft','roofRight'].map((id,i)=>({id,name:(i?'Right':'Left')+' roof',costs:{log:2,grass:6}}))
]}};
