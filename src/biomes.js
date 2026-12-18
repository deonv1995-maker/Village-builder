import {shoreAt} from './water.js?v=visual8';
const clamp=v=>Math.max(0,Math.min(1,v));
function hash(x,z,s){let n=Math.imul(x,374761393)^Math.imul(z,668265263)^Math.imul(s,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function noise(x,z,s){const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b,t=u*u*(3-2*u),q=v*v*(3-2*v);return (hash(a,b,s)*(1-t)+hash(a+1,b,s)*t)*(1-q)+(hash(a,b+1,s)*(1-t)+hash(a+1,b+1,s)*t)*q;}
export function biomeAt(x,z){const forest=clamp(.72*noise(x/32,z/32,23)+.28*noise(x/12,z/12,71)),moisture=clamp(.7*noise(x/43,z/43,92)+.3*noise(x/15,z/15,19)),river=1-clamp(shoreAt(x,z)/7),dry=clamp((.49-moisture)*3.5)*(1-river),cover=clamp((forest-.27)*2.1+river*.28-dry*.45),green=clamp(.25+cover*.55+river*.35-dry*.45);return {cover,green,dry,river,kind:river>.55?'riverbank':dry>.45?'rocky':cover>.66?'forest':cover>.32?'woodland':'grassland'};}
