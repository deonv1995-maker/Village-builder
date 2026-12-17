export function createEquipment(inventory){
 let selected=null;
 function replace(item){selected=inventory.snapshot().find(s=>s?.id===item.id&&s.toolType===item.toolType)?.instanceId??null;}
 return {get active(){return inventory.get(selected);},equip(id){const item=inventory.get(id);if(!item?.toolType)return false;selected=id;return true;},unequip(){selected=null;},drop(){const item=inventory.take(selected);if(item)replace(item);return item;},wear(amount){const item=inventory.get(selected);if(!item)return false;const broken=inventory.wear(selected,amount);if(broken)replace(item);return broken;}};
}
