export function createInventory(capacity=24){
 const slots=Array(capacity).fill(null);
 function add(item){const existing=slots.find(s=>s?.id===item.id&&s.quantity<item.maxStack);if(existing){existing.quantity++;return true;}const index=slots.indexOf(null);if(index<0)return false;slots[index]={id:item.id,name:item.name,icon:item.icon,quantity:1};return true;}
 return {get capacity(){return slots.length;},snapshot(){return slots.map(item=>item?{...item}:null);},add};
}
