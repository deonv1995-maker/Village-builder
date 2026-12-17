import {ITEMS} from './items.js?v=0.0.19';
const categories=[
 {id:'crafting',label:'Crafting',icon:'⚒',empty:'No crafting recipes available yet.'},
 {id:'building',label:'Building',icon:'⌂',empty:'No building plans available yet.'},
 {id:'tools',label:'Tools',icon:'⚙',empty:'No tools available yet.'}
];
export function createFunctionsUI(inventory,crafting,equipment,onBuilding){
 const overlay=document.querySelector('#functions'),wheel=document.querySelector('#function-wheel'),detail=document.querySelector('#function-detail'),options=document.querySelector('#options');
 const content=detail.querySelector('#function-content');
 function render(category,message=''){detail.querySelector('h2').textContent=category.label;detail.querySelector('p').textContent=message;content.replaceChildren();
 function action(label,fn,disabled=false){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.addEventListener('click',fn);content.append(b);}
 if(category.id==='crafting'){for(const recipe of crafting.recipes){const costs=Object.entries(recipe.costs);const label=costs.map(([id,n])=>ITEMS[id].name+' '+inventory.count(id)+'/'+n).join(' · ');action('Craft '+ITEMS[recipe.output].name+' — '+label,()=>render(category,crafting.craft(recipe)?'Crafted successfully':'Not enough materials or inventory space'),costs.some(([id,n])=>inventory.count(id)<n));}}
 else if(category.id==='tools'){const tools=inventory.snapshot().filter(s=>s?.toolType);if(!tools.length)detail.querySelector('p').textContent='No tools available yet.';for(const tool of tools){const active=equipment.active?.instanceId===tool.instanceId;action(tool.icon+' '+tool.name+' '+tool.durability+'/'+tool.maxDurability+(active?' · Equipped':''),()=>{equipment.equip(tool.instanceId);close();});}if(equipment.active)action('Unequip',()=>{equipment.unequip();close();});}
 else if(category.id==='building'){action('Small house · 4 × 5 m',()=>{close();onBuilding('house');});}else detail.querySelector('p').textContent=category.empty;
 }
 function back(){wheel.hidden=false;detail.hidden=true;}
 function close(){overlay.hidden=true;options.disabled=false;back();}
 function show(){back();overlay.hidden=false;options.disabled=true;}
 categories.forEach((category,i)=>{
 const button=document.createElement('button');button.type='button';button.className='function-choice';button.style.setProperty('--angle',(i*120-90)+'deg');button.textContent=category.icon+' '+category.label;
 button.addEventListener('click',()=>{render(category);wheel.hidden=true;detail.hidden=false;});wheel.append(button);
 });
 document.querySelector('#functions-close').addEventListener('click',close);
 document.querySelector('#functions-back').addEventListener('click',back);
 document.querySelector('#functions-done').addEventListener('click',close);
 addEventListener('keydown',e=>{if(!overlay.hidden&&!e.repeat&&(e.code==='Escape'||e.code==='KeyF')){e.preventDefault();e.stopImmediatePropagation();close();}},true);
 return {get open(){return !overlay.hidden;},show,close};
}
