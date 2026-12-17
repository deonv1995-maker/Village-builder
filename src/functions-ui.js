import {ITEMS} from './items.js?v=0.0.19';
import {BUILDINGS} from './building-definitions.js?v=0.0.20';
const categories=[{id:'crafting',label:'Crafting',icon:'⚒'},{id:'building',label:'Building',icon:'⌂'},{id:'tools',label:'Tools',icon:'⚙'}];
export function radialIndex(x,y,count,start=-Math.PI/2){if(!count)return -1;const turn=2*Math.PI;return Math.floor(((Math.atan2(y,x)-start+turn+Math.PI/count)%turn)/(turn/count));}
export function createFunctionsUI(inventory,crafting,equipment,onBuilding){
 const overlay=document.querySelector('#functions'),wheel=document.querySelector('#function-wheel'),options=document.querySelector('#options'),center=document.querySelector('#functions-close'),hint=document.querySelector('#wheel-hint');
 let category=null,items=[],selected=-1,gesture=false,inner=[],outer=[],page=0;
 function choices(id){
 if(id==='crafting')return crafting.recipes.map(recipe=>{const item=ITEMS[recipe.output];const costs=Object.entries(recipe.costs);return {label:item.name,icon:item.icon,detail:costs.map(([key,n])=>ITEMS[key].name+' '+inventory.count(key)+'/'+n).join(' · '),disabled:costs.some(([key,n])=>inventory.count(key)<n),run:()=>crafting.craft(recipe)?'Crafted '+item.name:'Not enough materials or inventory space'};});
 if(id==='building')return Object.values(BUILDINGS).map(def=>({label:def.name,icon:'⌂',detail:def.width+' × '+def.depth+' m',run:()=>{onBuilding(def.id);return '';}}));
 const tools=inventory.snapshot().filter(s=>s?.toolType);return [...tools.map(tool=>({label:tool.name,icon:tool.icon,detail:tool.durability+'/'+tool.maxDurability+(equipment.active?.instanceId===tool.instanceId?' · Equipped':''),run:()=>{equipment.equip(tool.instanceId);return 'Equipped '+tool.name;}})),...(equipment.active?[{label:'Unequip',icon:'✕',detail:'Bare hands',run:()=>{equipment.unequip();return 'Unequipped';}}]:[])];
 }
 function node(item,index,count,radius,ring,click){const b=document.createElement('button');b.type='button';b.className='radial-choice '+ring;b.style.setProperty('--angle',(-90+index*360/count)+'deg');b.style.setProperty('--radius',radius+'%');b.textContent=item.icon+' '+item.label;b.setAttribute('aria-label',item.label+(item.detail?' · '+item.detail:''));if(item.disabled)b.classList.add('unavailable');b.addEventListener('click',()=>{if(!gesture)click();});wheel.append(b);return b;}
 function drawOuter(){outer.forEach(b=>b.remove());const all=choices(category);const paged=all.length>6;items=paged?all.slice(page*5,page*5+5):all;if(paged)items.push({label:'More',icon:'›',detail:'Next page',next:true});selected=-1;outer=items.map((item,i)=>node(item,i,items.length,37,'outer',()=>commit(i)));hint.textContent=items.length?'Drag outward to select · release to confirm':'No options available';}
 function selectCategory(id){if(category===id)return;category=id;page=0;inner.forEach((b,i)=>b.classList.toggle('highlight',categories[i].id===id));drawOuter();}
 function close(){gesture=false;overlay.hidden=true;options.disabled=false;category=null;selected=-1;}
 function show(continuous=false){close();gesture=continuous;overlay.hidden=false;options.disabled=true;inner.forEach(b=>b.remove());outer.forEach(b=>b.remove());outer=[];items=[];inner=categories.map((item,i)=>node(item,i,categories.length,19,'inner',()=>selectCategory(item.id)));hint.textContent='Drag to a category';}
 function highlight(index){selected=index;outer.forEach((b,i)=>b.classList.toggle('highlight',i===index));if(index>=0)hint.textContent=items[index].label+' · '+items[index].detail;else hint.textContent=category?'Drag outward to select · release to confirm':'Drag to a category';}
 function move(x,y){if(!gesture)return;const rect=wheel.getBoundingClientRect(),dx=x-rect.left-rect.width/2,dy=y-rect.top-rect.height/2,r=Math.hypot(dx,dy)/rect.width;if(r<.085){highlight(-1);return;}if(r<.28){selectCategory(categories[radialIndex(dx,dy,categories.length)].id);highlight(-1);return;}if(category&&r<=.55)highlight(radialIndex(dx,dy,items.length));else highlight(-1);}
 function commit(i){const item=items[i];if(!item||item.disabled){if(item?.disabled)hint.textContent='Not enough materials';return false;}if(item.next){page=(page+1)%Math.ceil(choices(category).length/5);drawOuter();return false;}close();const message=item.run();if(message)document.querySelector('#action-notice').textContent=message;return true;}
 function release(x,y){if(!gesture)return;move(x,y);gesture=false;if(selected>=0){if(!commit(selected)&&items[selected]?.disabled)close();}else close();}
 center.addEventListener('click',close);
 addEventListener('keydown',e=>{if(!overlay.hidden&&!e.repeat&&(e.code==='Escape'||e.code==='KeyF')){e.preventDefault();e.stopImmediatePropagation();close();}},true);
 return {get open(){return !overlay.hidden;},show,close,move,release};
}
