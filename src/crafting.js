import {ITEMS} from './items.js?v=0.0.19';
export const RECIPES=[{id:'stone-axe',costs:{stone:1,stick:1},output:'axe'},{id:'wooden-shovel',costs:{stick:1,log:1},output:'shovel'},{id:'wooden-hammer',costs:{stick:1,log:1},output:'hammer'}];
export function createCrafting(inventory){return {recipes:RECIPES,craft(recipe){return inventory.exchange(recipe.costs,ITEMS[recipe.output]);}};}
