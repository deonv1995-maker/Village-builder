import {ITEMS} from './items.js?v=0.0.50';
export const DEV_STARTING_INVENTORY=Object.freeze({enabled:true,quantity:100});
export function seedDeveloperInventory(inventory,config=DEV_STARTING_INVENTORY){
 if(!config.enabled)return;
 const materials=Object.values(ITEMS).filter(item=>!item.toolType&&!item.maxDurability&&!['meat','driedMeat','cookedMeat','campfire','fur','leather','berry','chamomile','yarrow','lavender','bow','arrow'].includes(item.id));
 const required=materials.reduce((n,item)=>n+Math.ceil(config.quantity/item.maxStack),0);
 if(required>inventory.capacity)throw new Error('Developer starting inventory exceeds capacity');
 for(const item of materials)if(!inventory.add(item,config.quantity))throw new Error('Unable to seed '+item.id);
}
