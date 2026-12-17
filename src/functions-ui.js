import {itemIcon} from './ui-icons.js?v=visual11';
import {ITEMS} from './items.js?v=0.0.47';
import {BUILDINGS} from './building-definitions.js?v=0.0.45';
const categories=[{id:'crafting',label:'Crafting',icon:'⚒'},{id:'building',label:'Building',icon:'⌂'},{id:'tools',label:'Tools',icon:'⚙'}];
export function radialIndex(x,y,count,start=-Math.PI/2){if(!count)return -1;const turn=2*Math.PI;return Math.floor(((Math.atan2(y,x)-start+turn+Math.PI/count)%turn)/(turn/count));}
export function groupTools(slots,active,offhand){const groups=new Map();for(const tool of slots){if(!tool?.toolType)continue;let group=groups.get(tool.id);if(!group){group={tool,count:0};groups.set(tool.id,group);}group.count++;if((tool.instanceId===active?.instanceId||tool.instanceId===offhand?.instanceId))group.tool=tool;}return [...groups.values()];}
export function createFunctionsUI(inventory,crafting,equipment,onBuilding,onDrop=()=>{}){
 const overlay=document.querySelector('#functions'),wheel=document.querySelector('#function-wheel'),options=document.querySelector('#options'),center=document.querySelector('#functions-close'),hint=document.querySelector('#wheel-hint');
 let category=null,items=[],selected=-1,gesture=null,nodes=[],page=0;
 function choices(id){
 if(id==='crafting')return crafting.recipes.map(recipe=>{const item=ITEMS[recipe.output];const costs=Object.entries(recipe.costs);return {label:item.name,iconId:item.id,icon:item.icon,detail:costs.map(([key,n])=>ITEMS[key].name+' '+inventory.count(key)+'/'+n).join(' · '),disabled:costs.some(([key,n])=>inventory.count(key)<n),run:()=>crafting.craft(recipe)?'Crafted '+item.name:'Not enough materials or inventory space'};});
 if(id==='building')return Object.values(BUILDINGS).map(def=>({label:def.name,iconId:'building',icon:'⌂',detail:def.width+' × '+def.depth+' m',run:()=>{onBuilding(def.id);return '';}}));
 const tools=groupTools(inventory.snapshot(),equipment.active,equipment.offhand);return [...tools.map(({tool,count})=>({label:tool.name+' ×'+count,iconId:tool.id,icon:tool.icon,detail:(Math.ceil(tool.durability)+'/'+tool.maxDurability)+(equipment.offhand?.instanceId===tool.instanceId?' · Left hand · Select to extinguish':equipment.active?.instanceId===tool.instanceId?' · Right hand':''),run:()=>{if(ITEMS[tool.id].hand==='left')return equipment.toggle(tool.instanceId)?'Torch lit':'Torch extinguished';equipment.equip(tool.instanceId);return 'Equipped '+tool.name;}})),...(equipment.active?[{label:'Drop right tool',icon:'↓',detail:'Drop tool into world',run:()=>{onDrop();return 'Tool dropped';}},{label:'Unequip right',icon:'✕',detail:'Bare hands',run:()=>{equipment.unequip();return 'Unequipped';}}]:[]),...(equipment.offhand?[{label:'Drop torch',icon:'↓',detail:'Drop left-hand torch',run:()=>{onDrop('left');return 'Torch dropped';}}]:[])];
 }

 function draw(){nodes.forEach(b=>b.remove());const all=category?choices(category):categories;items=all.length>6?[...all.slice(page*5,page*5+5),{label:'More',icon:'›',detail:'Next page',next:true}]:all;selected=-1;center.textContent=category?'‹':'×';center.setAttribute('aria-label',category?'Back':'Cancel');nodes=items.map((item,i)=>{const b=document.createElement('button');b.type='button';b.className='radial-choice outer';b.style.setProperty('--angle',(-90+i*360/items.length)+'deg');const iconId=item.iconId||(!category?item.id:null);if(iconId)b.append(itemIcon(iconId));const label=document.createElement('span');label.textContent=(iconId?'':item.icon+' ')+item.label;b.append(label);b.setAttribute('aria-label',item.label);if(item.disabled)b.classList.add('unavailable');wheel.append(b);return b;});hint.textContent=items.length?'Swipe in the direction of your choice · release':'No options available · Back';}
 function outsideWheel(x,y){const rect=wheel.getBoundingClientRect();return Math.hypot((x-rect.left-rect.width/2)/(rect.width/2),(y-rect.top-rect.height/2)/(rect.height/2))>1;}
 function close(){gesture=null;overlay.hidden=true;options.disabled=false;category=null;}
 function show(){category=null;page=0;gesture=null;overlay.hidden=false;options.disabled=true;draw();}
 function back(){if(category){category=null;page=0;draw();}else close();}
 function highlight(i){selected=i;nodes.forEach((b,j)=>b.classList.toggle('highlight',i===j));hint.textContent=i>=0?items[i].label+(items[i].detail?' · '+items[i].detail:''):'Swipe in the direction of your choice · release';}
 function commit(i){const item=items[i];if(!item)return;if(!category){category=item.id;page=0;draw();return;}if(item.disabled){hint.textContent='Not enough materials';return;}if(item.next){page=(page+1)%Math.ceil(choices(category).length/5);draw();return;}close();const message=item.run();if(message)document.querySelector('#action-notice').textContent=message;}
 overlay.addEventListener('pointerdown',e=>{if(gesture||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,button:e.target};overlay.setPointerCapture(e.pointerId);highlight(nodes.indexOf(e.target));});
 function move(e){if(gesture?.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;highlight(Math.hypot(dx,dy)>=12?radialIndex(dx,dy,items.length):nodes.indexOf(gesture.button));}
 overlay.addEventListener('pointermove',move);
 overlay.addEventListener('pointerup',e=>{if(gesture?.id!==e.pointerId)return;move(e);const g=gesture,i=selected;gesture=null;if(i>=0){highlight(-1);commit(i);}else if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<12){if(g.button===center)back();else{const index=nodes.indexOf(g.button);if(index>=0)commit(index);else if(outsideWheel(g.x,g.y)&&outsideWheel(e.clientX,e.clientY))close();}}});
 for(const event of ['pointercancel','lostpointercapture'])overlay.addEventListener(event,e=>{if(gesture?.id===e.pointerId){gesture=null;highlight(-1);}});
 overlay.addEventListener('click',e=>{if(e.detail!==0)return;if(e.target===center)back();else{const i=nodes.indexOf(e.target);if(i>=0)commit(i);}});
 addEventListener('keydown',e=>{if(!overlay.hidden&&!e.repeat&&(e.code==='Escape'||e.code==='KeyF')){e.preventDefault();e.stopImmediatePropagation();back();}},true);
 return {get open(){return !overlay.hidden;},show,close};
}
