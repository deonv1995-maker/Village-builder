export function createInventory(capacity=24){
 const slots=Array(capacity).fill(null);
 return {get capacity(){return slots.length;},snapshot(){return slots.map(item=>item?{...item}:null);}};
}
