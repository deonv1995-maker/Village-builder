const categories=[
 {id:'crafting',label:'Crafting',icon:'⚒',empty:'No crafting recipes available yet.'},
 {id:'building',label:'Building',icon:'⌂',empty:'No building plans available yet.'},
 {id:'tools',label:'Tools',icon:'⚙',empty:'No tools available yet.'}
];
export function createFunctionsUI(){
 const overlay=document.querySelector('#functions'),wheel=document.querySelector('#function-wheel'),detail=document.querySelector('#function-detail'),options=document.querySelector('#options');
 function back(){wheel.hidden=false;detail.hidden=true;}
 function close(){overlay.hidden=true;options.disabled=false;back();}
 function show(){back();overlay.hidden=false;options.disabled=true;}
 categories.forEach((category,i)=>{
 const button=document.createElement('button');button.type='button';button.className='function-choice';button.style.setProperty('--angle',(i*120-90)+'deg');button.textContent=category.icon+' '+category.label;
 button.addEventListener('click',()=>{detail.querySelector('h2').textContent=category.label;detail.querySelector('p').textContent=category.empty;wheel.hidden=true;detail.hidden=false;});wheel.append(button);
 });
 document.querySelector('#functions-close').addEventListener('click',close);
 document.querySelector('#functions-back').addEventListener('click',back);
 document.querySelector('#functions-done').addEventListener('click',close);
 addEventListener('keydown',e=>{if(!overlay.hidden&&!e.repeat&&(e.code==='Escape'||e.code==='KeyF')){e.preventDefault();e.stopImmediatePropagation();close();}},true);
 return {get open(){return !overlay.hidden;},show,close};
}
