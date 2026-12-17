import {ITEMS} from './items.js?v=0.0.44';
export const RECIPES=[{id:'stone-axe',costs:{stone:1,stick:1},output:'axe'},{id:'wooden-shovel',costs:{stick:1,log:1},output:'shovel'},{id:'wooden-hammer',costs:{stick:1,log:1},output:'hammer'},{id:'wooden-spear',costs:{log:1},output:'spear'},{id:'wooden-torch',costs:{stick:1,grass:3},output:'torch'},{id:'firewood',costs:{log:1},output:'firewood'}];
export function createCrafting(inventory){return {recipes:RECIPES,craft(recipe){return inventory.exchange(recipe.costs,ITEMS[recipe.output]);}};}
