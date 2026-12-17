export function createInput(element,onLook,isPaused=()=>false,onJump=()=>{},onCrouch=()=>{},onInventory=()=>{},onFunctions=()=>{},onCollect=()=>{},wheelGesture={}){
 const HOLD_MS=100, JUMP_MS=200, CROUCH_MS=350, MENU_SWIPE_MS=250, SWIPE_DISTANCE=48, HOLD_SLOP=12;
 function deadline(p){return p.horizontalStarted?MENU_SWIPE_MS:p.downStarted?CROUCH_MS:p.upStarted?JUMP_MS:HOLD_MS;}
 function swipe(dx,dy,elapsed,p){if(Math.abs(dx)>=40&&Math.abs(dx)>=Math.abs(dy)*1.5&&elapsed<(p.horizontalStarted?MENU_SWIPE_MS:HOLD_MS)){if(dx>0)onInventory();else {p.mode='wheel';onFunctions(true);}return true;}if(dy<0){if(elapsed>=(p.upStarted?JUMP_MS:HOLD_MS)||-dy<SWIPE_DISTANCE||-dy<Math.abs(dx)*1.8)return false;onJump();}else{if(elapsed>=(p.downStarted?CROUCH_MS:HOLD_MS)||dy<28||dy<Math.abs(dx)*1.25)return false;onCrouch();}return true;}
 const move={x:0,y:0}; const keys=new Set(); let walking=null,looking=null;
 const stick=document.querySelector('#stick'),knob=document.querySelector('#knob');
 element.addEventListener('pointerdown',e=>{
 if(e.button!==0||isPaused())return;
 const p={id:e.pointerId,x:e.clientX,y:e.clientY};
 if(e.clientX<innerWidth/2){if(looking)return;looking={...p,startX:p.x,startY:p.y,startTime:performance.now(),mode:e.pointerType==='touch'?'pending':'look',moved:false,downStarted:false,upStarted:false,horizontalStarted:false};document.querySelector('#look').style.display='none';}
 else{if(walking)return;walking={...p,startTime:performance.now(),dragged:false};stick.style.display='block';stick.style.left=p.x+'px';stick.style.top=p.y+'px';document.querySelector('#walk').style.display='none';}
 element.setPointerCapture(e.pointerId);
 });
 element.addEventListener('pointermove',e=>{
 if(looking?.id===e.pointerId&&looking.mode==='wheel'){wheelGesture.move?.(e.clientX,e.clientY);return;}
 if(isPaused()){reset(true);return;}
 if(looking?.id===e.pointerId){
 const p=looking,dx=e.clientX-p.startX,dy=e.clientY-p.startY,elapsed=performance.now()-p.startTime;
 if(p.mode==='pending'){
 if(elapsed<HOLD_MS&&Math.abs(dx)>HOLD_SLOP&&Math.abs(dx)>Math.abs(dy))p.horizontalStarted=true;
 if(elapsed<HOLD_MS&&dy>HOLD_SLOP&&dy>Math.abs(dx))p.downStarted=true;
 if(elapsed<HOLD_MS&&-dy>HOLD_SLOP&&-dy>Math.abs(dx))p.upStarted=true;
 if(swipe(dx,dy,elapsed,p)){if(p.mode==='wheel')wheelGesture.move?.(e.clientX,e.clientY);else p.mode='consumed';}
 else if(elapsed>=deadline(p)){p.mode=p.moved?'blocked':'look';if(p.mode==='look')onLook(e.clientX-p.x,e.clientY-p.y);}
 else if(Math.hypot(dx,dy)>HOLD_SLOP)p.moved=true;
 }else if(p.mode==='look')onLook(e.clientX-p.x,e.clientY-p.y);
 p.x=e.clientX;p.y=e.clientY;
 }
 if(walking?.id===e.pointerId){let x=e.clientX-walking.x,y=e.clientY-walking.y;if(Math.hypot(x,y)>10)walking.dragged=true;if(!walking.dragged)return;const scale=Math.max(50,Math.hypot(x,y));move.x=x/scale;move.y=-y/scale;knob.style.transform='translate(calc(-50% + '+move.x*50+'px),calc(-50% + '+(-move.y*50)+'px))';}
 });
 function release(e){if(looking?.id===e.pointerId){const p=looking;if(p.mode==='wheel'){if(e.type==='pointerup')wheelGesture.release?.(e.clientX,e.clientY);else wheelGesture.cancel?.();}else if(e.type==='pointerup'&&!isPaused()&&p.mode==='pending'){const dx=e.clientX-p.startX,dy=e.clientY-p.startY;swipe(dx,dy,performance.now()-p.startTime,p);if(p.mode==='wheel')wheelGesture.release?.(e.clientX,e.clientY);}looking=null;}if(walking?.id===e.pointerId){const tap=e.type==='pointerup'&&!isPaused()&&!walking.dragged&&Math.hypot(e.clientX-walking.x,e.clientY-walking.y)<=10&&performance.now()-walking.startTime<=250;walking=null;move.x=move.y=0;stick.style.display='none';knob.style.transform='translate(-50%,-50%)';if(tap)onCollect();}}
 for(const event of ['pointerup','pointercancel','lostpointercapture'])element.addEventListener(event,release);
 addEventListener('keydown',e=>{if(!isPaused()){if(e.code==='Space'&&!e.repeat){e.preventDefault();onJump();}if(e.code==='KeyE'&&!e.repeat){onCollect();return;}if(e.code==='KeyF'&&!e.repeat){onFunctions();return;}if(e.code==='KeyI'&&!e.repeat){onInventory();return;}if(e.code==='KeyC'&&!e.repeat)onCrouch();keys.add(e.code);}});addEventListener('keyup',e=>keys.delete(e.code));
 function reset(preserveWheel=false){keys.clear();walking=null;if(!preserveWheel||looking?.mode!=='wheel'){if(looking?.mode==='wheel')wheelGesture.cancel?.();looking=null;}move.x=move.y=0;stick.style.display='none';knob.style.transform='translate(-50%,-50%)';}
 addEventListener('blur',()=>reset());document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
 return {read(){if(isPaused()){reset(true);return {x:0,y:0};}if(looking?.mode==='pending'&&performance.now()-looking.startTime>=deadline(looking))looking.mode=looking.moved?'blocked':'look';let x=move.x+Number(keys.has('KeyD'))-Number(keys.has('KeyA')),y=move.y+Number(keys.has('KeyW'))-Number(keys.has('KeyS'));const n=Math.max(1,Math.hypot(x,y));return {x:x/n,y:y/n};}};
}