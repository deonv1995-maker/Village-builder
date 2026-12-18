export const BUILDINGS={house:{id:'house',name:'Small house',width:4,depth:5,sections:[
 {id:'floor',stage:0,name:'Stone floor',costs:{stone:8}},
 {id:'frame',stage:1,name:'Timber frame',costs:{log:6}},
 ...['left','right','back','front'].map(id=>({id,stage:2,name:id[0].toUpperCase()+id.slice(1)+' wall',costs:{log:2,stick:3}})),
 ...['roofLeft','roofRight'].map((id,i)=>({id,stage:3,name:(i?'Right':'Left')+' roof',costs:{log:2,grass:6}}))
]},woodcutting:{id:'woodcutting',name:'Woodcutting lodge',width:4,depth:5,sections:[{id:'floor',stage:0,name:'Stone floor',costs:{stone:6}},{id:'frame',stage:1,name:'Timber frame',costs:{log:6}},{id:'back',stage:2,name:'Rear wall',costs:{log:2,stick:3}},...['roofLeft','roofRight'].map(id=>({id,stage:3,name:'Thatch roof',costs:{log:2,grass:6}}))]},hunter:{id:'hunter',name:"Hunter's hut",width:4,depth:5,sections:[{id:'floor',stage:0,name:'Stone floor',costs:{stone:8}},{id:'frame',stage:1,name:'Timber frame',costs:{log:6}},...['left','right','back','front'].map(id=>({id,stage:2,name:id+' wall',costs:{log:2,stick:3}})),...['roofLeft','roofRight'].map(id=>({id,stage:3,name:'Thatch roof',costs:{log:2,grass:6}}))]}};

export function currentStage(sections){return sections.reduce((stage,s)=>s.built?stage:Math.min(stage,s.def.stage),Infinity);}
export function sectionVisible(section,stage,hammer){return section.built||(hammer&&section.def.stage===stage);}
