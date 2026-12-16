import {ITEMS} from './items.js?v=0.0.14';
export const RECIPES=[{id:'stone-axe',costs:{stone:1,stick:1},output:'axe'}];
export function createCrafting(inventory){return {recipes:RECIPES,craft(recipe){return inventory.exchange(recipe.costs,ITEMS[recipe.output]);}};}
