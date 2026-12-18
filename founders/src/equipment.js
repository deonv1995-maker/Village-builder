import {ITEMS} from './items.js?v=0.0.47';
export function createEquipment(inventory){
 const selected={right:null,left:null};
 const handOf=item=>ITEMS[item.id]?.hand??'right';
 function replace(item,hand){selected[hand]=inventory.snapshot().find(s=>s?.id===item.id&&s.toolType===item.toolType)?.instanceId??null;}
 return {get active(){return inventory.get(selected.right);},get offhand(){return inventory.get(selected.left);},equip(id){const item=inventory.get(id);if(!item?.toolType)return false;selected[handOf(item)]=id;return true;},toggle(id){const item=inventory.get(id);if(!item?.toolType)return false;const hand=handOf(item);if(selected[hand]===id){selected[hand]=null;return false;}selected[hand]=id;return true;},unequip(hand='right'){selected[hand]=null;},drop(hand='right'){const item=inventory.take(selected[hand]);if(item)replace(item,hand);return item;},wear(amount,hand='right'){const item=inventory.get(selected[hand]);if(!item)return false;const broken=inventory.wear(selected[hand],amount);if(broken)replace(item,hand);return broken;}};
}
