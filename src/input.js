export function createInput(element,onLook,isPaused=()=>false,onJump=()=>{}){
 const move={x:0,y:0}; const keys=new Set(); let walking=null,looking=null;
 const stick=document.querySelector('#stick'),knob=document.querySelector('#knob');
 element.addEventListener('pointerdown',e=>{
 if(e.button!==0||isPaused())return;
 const p={id:e.pointerId,x:e.clientX,y:e.clientY};
 if(e.clientX<innerWidth/2){if(looking)return;looking={...p,startX:p.x,startY:p.y,startTime:performance.now(),pending:e.pointerType==='touch',consumed:false};document.querySelector('#look').style.display='none';}
 else{if(walking)return;walking=p;stick.style.display='block';stick.style.left=p.x+'px';stick.style.top=p.y+'px';document.querySelector('#walk').style.display='none';}
 element.setPointerCapture(e.pointerId);
 });
 element.addEventListener('pointermove',e=>{
 if(isPaused()){reset();return;}
 if(looking?.id===e.pointerId){
 const p=looking,dx=e.clientX-p.startX,dy=e.clientY-p.startY,elapsed=performance.now()-p.startTime;
 if(p.pending){
 if(elapsed<=180&&dy<=-48&&-dy>=Math.abs(dx)*1.8){p.pending=false;p.consumed=true;onJump();}
 else if(elapsed>180||dy>8||Math.abs(dx)>Math.max(12,-dy*0.65)){p.pending=false;onLook(dx,dy);}
 }else if(!p.consumed)onLook(e.clientX-p.x,e.clientY-p.y);
 p.x=e.clientX;p.y=e.clientY;
 }
 if(walking?.id===e.pointerId){let x=e.clientX-walking.x,y=e.clientY-walking.y;const scale=Math.max(50,Math.hypot(x,y));move.x=x/scale;move.y=-y/scale;knob.style.transform='translate(calc(-50% + '+move.x*50+'px),calc(-50% + '+(-move.y*50)+'px))';}
 });
 function release(e){if(looking?.id===e.pointerId){const p=looking;if(e.type==='pointerup'&&!isPaused()&&p.pending){const dx=e.clientX-p.startX,dy=e.clientY-p.startY;if(performance.now()-p.startTime<=180&&dy<=-48&&-dy>=Math.abs(dx)*1.8)onJump();else onLook(dx,dy);}looking=null;}if(walking?.id===e.pointerId){walking=null;move.x=move.y=0;stick.style.display='none';knob.style.transform='translate(-50%,-50%)';}}
 for(const event of ['pointerup','pointercancel','lostpointercapture'])element.addEventListener(event,release);
 addEventListener('keydown',e=>{if(!isPaused()){if(e.code==='Space'&&!e.repeat){e.preventDefault();onJump();}keys.add(e.code);}});addEventListener('keyup',e=>keys.delete(e.code));
 function reset(){keys.clear();walking=looking=null;move.x=move.y=0;stick.style.display='none';knob.style.transform='translate(-50%,-50%)';}
 addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
 return {read(){if(isPaused()){reset();return {x:0,y:0};}let x=move.x+Number(keys.has('KeyD'))-Number(keys.has('KeyA')),y=move.y+Number(keys.has('KeyW'))-Number(keys.has('KeyS'));const n=Math.max(1,Math.hypot(x,y));return {x:x/n,y:y/n};}};
}