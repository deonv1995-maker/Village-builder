export function createEquipment(inventory){
 let selected=null;
 return {get active(){return inventory.get(selected);},equip(id){const item=inventory.get(id);if(!item?.toolType)return false;selected=id;return true;},unequip(){selected=null;},wear(amount){if(selected===null)return false;const broken=inventory.wear(selected,amount);if(broken)selected=null;return broken;}};
}
