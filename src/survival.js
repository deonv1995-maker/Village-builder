import {ITEMS} from './items.js?v=0.0.50';
export function createSurvival(inventory,nearWater){
 const state={day:1,hour:8,food:100,water:100,health:100};
 const clamp=n=>Math.max(0,Math.min(100,n));
 const hud=document.createElement('section');
 hud.style.cssText='position:fixed;left:10px;bottom:12px;z-index:6;background:#17251de8;color:#fff;padding:8px;border-radius:8px;font:12px system-ui;max-width:45vw';
 const label=document.createElement('div');hud.append(label);
 function button(name,action){const b=document.createElement('button');b.textContent=name;b.style.cssText='margin:4px 4px 0 0;padding:8px;background:#344c38;color:white;border:1px solid #809078;border-radius:5px';b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',()=>{action();render();});hud.append(b);return b;}
 const eat=button('Eat',()=>{for(const [id,value] of [['cookedMeat',30],['driedMeat',25],['berry',10]])if(state.food<100&&inventory.consume({[id]:1})){state.food=clamp(state.food+value);break;}});
 const drink=button('Drink',()=>{if(nearWater())state.water=100;});
 document.body.append(hud);
 function render(){label.textContent='Day '+state.day+' · '+String(Math.floor(state.hour)).padStart(2,'0')+':'+String(Math.floor(state.hour%1*60)).padStart(2,'0')+' | HP '+Math.ceil(state.health)+' · Food '+Math.ceil(state.food)+' · Water '+Math.ceil(state.water);eat.disabled=state.food>=100||!['cookedMeat','driedMeat','berry'].some(id=>inventory.count(id)>0);drink.disabled=!nearWater()||state.water>=100;}
 let elapsed=0;
 render();
 return {state,step(dt,paused){hud.hidden=paused;if(paused)return;state.hour+=dt/60;if(state.hour>=24){state.hour-=24;state.day++;}state.food=clamp(state.food-dt/36);state.water=clamp(state.water-dt/24);state.health=clamp(state.health+dt*(state.food===0||state.water===0?-.08:state.food>70&&state.water>70?.04:0));if(state.health===0){state.health=100;state.food=60;state.water=60;state.day++;}elapsed+=dt;if(elapsed>=.5){elapsed=0;render();}}};
}
