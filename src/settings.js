const DEFAULT=100, MIN=25, MAX=250, STEP=5, KEY='village-builder.lookSensitivity';
function load(key,fallback){try{const saved=localStorage.getItem(key);if(saved!==null&&Number.isFinite(Number(saved)))return Math.max(MIN,Math.min(MAX,Math.round(Number(saved)/STEP)*STEP));}catch{}return fallback;}
export function createSettings(){
 const legacy=load(KEY,DEFAULT);
 const values={horizontal:load(KEY+'.horizontal',legacy),vertical:load(KEY+'.vertical',legacy)};
 const button=document.querySelector('#options'),panel=document.querySelector('#settings');
 function setOpen(open){panel.hidden=!open;button.setAttribute('aria-expanded',String(open));if(open)document.activeElement?.blur?.();}
 if(button&&panel){
 setOpen(false);
 button.addEventListener('click',()=>setOpen(panel.hidden));
 document.querySelector('#resume')?.addEventListener('click',()=>setOpen(false));
 for(const axis of Object.keys(values)){
 const slider=document.querySelector('#sensitivity-'+axis),label=document.querySelector('#sensitivity-'+axis+'-value');
 if(!slider||!label)continue;
 slider.min=MIN;slider.max=MAX;slider.step=STEP;slider.value=values[axis];
 const render=()=>{label.textContent=values[axis]+'%';};
 slider.addEventListener('input',()=>{values[axis]=Number(slider.value);render();try{localStorage.setItem(KEY+'.'+axis,String(values[axis]));}catch{}});
 render();
 }
 }
 return {get horizontalMultiplier(){return values.horizontal/100;},get verticalMultiplier(){return values.vertical/100;},get open(){return !!panel&&!panel.hidden;}};
}
