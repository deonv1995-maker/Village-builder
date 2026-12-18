import {itemIcon} from './ui-icons.js?v=visual19';
export function createInventoryUI(inventory){
 const panel=document.querySelector('#inventory'),grid=document.querySelector('#inventory-grid'),options=document.querySelector('#options');
 function close(){panel.hidden=true;options.disabled=false;}
 function show(){const slots=inventory.snapshot();document.querySelector('#inventory-summary').textContent=slots.filter(Boolean).length+' / '+slots.length+' slots occupied';grid.replaceChildren(...slots.map((item,i)=>{const slot=document.createElement('div');slot.className='inventory-slot'+(item?'':' empty');slot.setAttribute('aria-label','Slot '+(i+1)+(item?' '+item.name+' '+item.quantity:' empty'));if(item){const name=document.createElement('span');name.className='slot-name';name.textContent=item.name;const count=document.createElement('span');count.className='slot-count';count.textContent=item.maxDurability?Math.ceil(item.durability)+'/'+item.maxDurability:'×'+item.quantity;slot.append(itemIcon(item.id),name,count);if(item.maxDurability){const bar=document.createElement('progress');bar.max=item.maxDurability;bar.value=item.durability;slot.append(bar);}}return slot;}));panel.hidden=false;options.disabled=true;}
 document.querySelector('#inventory-close').addEventListener('click',close);
 addEventListener('keydown',e=>{if(!panel.hidden&&(e.code==='Escape'||e.code==='KeyI')&&!e.repeat){e.preventDefault();close();e.stopImmediatePropagation();}},true);
 return {get open(){return !panel.hidden;},show,close};
}
