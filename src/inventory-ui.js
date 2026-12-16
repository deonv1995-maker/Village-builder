export function createInventoryUI(inventory){
 const panel=document.querySelector('#inventory'),grid=document.querySelector('#inventory-grid'),options=document.querySelector('#options');
 function close(){panel.hidden=true;options.disabled=false;}
 function show(){grid.replaceChildren(...inventory.snapshot().map((item,i)=>{const slot=document.createElement('div');slot.className='inventory-slot';slot.setAttribute('aria-label','Slot '+(i+1)+(item?' '+item.name+' '+item.quantity:' empty'));slot.textContent=item?item.icon+' '+item.name+(item.maxDurability?' '+item.durability+'/'+item.maxDurability:' ×'+item.quantity):'';return slot;}));panel.hidden=false;options.disabled=true;}
 document.querySelector('#inventory-close').addEventListener('click',close);
 addEventListener('keydown',e=>{if(!panel.hidden&&(e.code==='Escape'||e.code==='KeyI')&&!e.repeat){e.preventDefault();close();e.stopImmediatePropagation();}},true);
 return {get open(){return !panel.hidden;},show,close};
}
