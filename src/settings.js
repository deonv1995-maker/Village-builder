const DEFAULT=100, MIN=25, MAX=250, KEY='village-builder.lookSensitivity';
export function createSettings(){
 let value=DEFAULT;
 try{const saved=localStorage.getItem(KEY);if(saved!==null&&Number.isFinite(Number(saved)))value=Math.max(MIN,Math.min(MAX,Number(saved)));}catch{}
 const button=document.querySelector('#options'),panel=document.querySelector('#settings'),slider=document.querySelector('#sensitivity'),label=document.querySelector('#sensitivity-value');
 if(!button||!panel||!slider||!label)return {get multiplier(){return value/100;},get open(){return false;}};
 slider.min=MIN;slider.max=MAX;slider.step=5;slider.value=value;
 function render(){label.textContent=value+'%';}
 function setOpen(open){panel.hidden=!open;button.setAttribute('aria-expanded',String(open));if(open)document.activeElement?.blur();}
 button.addEventListener('click',()=>setOpen(panel.hidden));
 document.querySelector('#resume').addEventListener('click',()=>setOpen(false));
 slider.addEventListener('input',()=>{value=Number(slider.value);render();try{localStorage.setItem(KEY,String(value));}catch{}});
 render();
 return {get multiplier(){return value/100;},get open(){return !panel.hidden;}};
}
