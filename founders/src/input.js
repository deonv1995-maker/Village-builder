export function createInput(element,onLook,isPaused=()=>false,onJump=()=>{},onCrouch=()=>{},onInventory=()=>{},onFunctions=()=>{},onCollect=()=>{}){
 const TAP_MS=220, DOUBLE_MS=320, TAP_SLOP=10, TAP_RADIUS=48, SELECT_DISTANCE=22;
 let lastTap=null;
 function select(dx,dy){if(Math.hypot(dx,dy)<SELECT_DISTANCE)return; if(Math.abs(dx)>=Math.abs(dy)){if(dx<0)onFunctions();else onInventory();}else if(dy<0)onJump();else onCrouch();}
 const move={x:0,y:0}; const keys=new Set(); let walking=null,looking=null;
 const stick=document.querySelector('#stick'),knob=document.querySelector('#knob');
 element.addEventListener('pointerdown',e=>{
 if(e.button!==0||isPaused())return;
 const p={id:e.pointerId,x:e.clientX,y:e.clientY};
 if(e.clientX<innerWidth/2){if(looking)return;const now=performance.now(),touch=e.pointerType==='touch',armed=touch&&lastTap&&now-lastTap.time<=DOUBLE_MS&&Math.hypot(p.x-lastTap.x,p.y-lastTap.y)<=TAP_RADIUS;lastTap=null;looking={...p,startX:p.x,startY:p.y,startTime:now,touch,mode:armed?'select':'look',dragged:false};document.querySelector('#look').style.display='none';}
 else{if(walking)return;walking={...p,startTime:performance.now(),dragged:false};stick.style.display='block';stick.style.left=p.x+'px';stick.style.top=p.y+'px';document.querySelector('#walk').style.display='none';}
 element.setPointerCapture(e.pointerId);
 });
 element.addEventListener('pointermove',e=>{
 if(isPaused()){reset();return;}
 if(looking?.id===e.pointerId){
 const p=looking;
 if(Math.hypot(e.clientX-p.startX,e.clientY-p.startY)>TAP_SLOP)p.dragged=true;
 if(p.mode==='look')onLook(e.clientX-p.x,e.clientY-p.y);
 p.x=e.clientX;p.y=e.clientY;
 }
 if(walking?.id===e.pointerId){let x=e.clientX-walking.x,y=e.clientY-walking.y;if(Math.hypot(x,y)>10)walking.dragged=true;if(!walking.dragged)return;const scale=Math.max(50,Math.hypot(x,y));move.x=x/scale;move.y=-y/scale;knob.style.transform='translate(calc(-50% + '+move.x*50+'px),calc(-50% + '+(-move.y*50)+'px))';}
 });
 function release(e){if(looking?.id===e.pointerId){const p=looking;if(e.type==='pointerup'&&!isPaused()){const dx=e.clientX-p.startX,dy=e.clientY-p.startY;if(p.mode==='select')select(dx,dy);else if(p.touch&&!p.dragged&&Math.hypot(dx,dy)<=TAP_SLOP&&performance.now()-p.startTime<=TAP_MS)lastTap={x:e.clientX,y:e.clientY,time:performance.now()};}else lastTap=null;looking=null;}if(walking?.id===e.pointerId){const tap=e.type==='pointerup'&&!isPaused()&&!walking.dragged&&Math.hypot(e.clientX-walking.x,e.clientY-walking.y)<=10&&performance.now()-walking.startTime<=250;walking=null;move.x=move.y=0;stick.style.display='none';knob.style.transform='translate(-50%,-50%)';if(tap)onCollect();}}
 for(const event of ['pointerup','pointercancel','lostpointercapture'])element.addEventListener(event,release);
 addEventListener('keydown',e=>{if(!isPaused()){if(e.code==='Space'&&!e.repeat){e.preventDefault();onJump();}if(e.code==='KeyE'&&!e.repeat){onCollect();return;}if(e.code==='KeyF'&&!e.repeat){onFunctions();return;}if(e.code==='KeyI'&&!e.repeat){onInventory();return;}if(e.code==='KeyC'&&!e.repeat)onCrouch();keys.add(e.code);}});addEventListener('keyup',e=>keys.delete(e.code));
 function reset(){keys.clear();walking=null;looking=null;lastTap=null;move.x=move.y=0;stick.style.display='none';knob.style.transform='translate(-50%,-50%)';}
 addEventListener('blur',()=>reset());document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
 return {read(){if(isPaused()){reset();return {x:0,y:0};}let x=move.x+Number(keys.has('KeyD'))-Number(keys.has('KeyA')),y=move.y+Number(keys.has('KeyW'))-Number(keys.has('KeyS'));const n=Math.max(1,Math.hypot(x,y));return {x:x/n,y:y/n};}};
}