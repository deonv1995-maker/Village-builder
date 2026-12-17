export function createInput(element,onLook,isPaused=()=>false,onJump=()=>{},onCrouch=()=>{},onInventory=()=>{},onFunctions=()=>{},onCollect=()=>{}){
 const FLICK_MS=110, FLICK_DISTANCE=42, FLICK_SPEED=.65, AXIS_RATIO=1.8, LOOK_SLOP=8;
 function advance(p,x,y,elapsed){if(p.mode!=='pending')return;const dx=x-p.startX,dy=y-p.startY,major=Math.max(Math.abs(dx),Math.abs(dy)),minor=Math.min(Math.abs(dx),Math.abs(dy));
 if(elapsed<=FLICK_MS&&major>=FLICK_DISTANCE&&major>=minor*AXIS_RATIO&&major/Math.max(16,elapsed)>=FLICK_SPEED){const d=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');p.mode=d==='left'?'wheel':d==='right'?'inventory':'consumed';if(d==='up')onJump();if(d==='down')onCrouch();return;}
 if(elapsed>=FLICK_MS||(major>=LOOK_SLOP&&(major<minor*AXIS_RATIO||major/Math.max(16,elapsed)<FLICK_SPEED)))p.mode='look';
 }
 const move={x:0,y:0}; const keys=new Set(); let walking=null,looking=null;
 const stick=document.querySelector('#stick'),knob=document.querySelector('#knob');
 element.addEventListener('pointerdown',e=>{
 if(e.button!==0||isPaused())return;
 const p={id:e.pointerId,x:e.clientX,y:e.clientY};
 if(e.clientX<innerWidth/2){if(looking)return;looking={...p,startX:p.x,startY:p.y,startTime:performance.now(),mode:e.pointerType==='touch'?'pending':'look'};document.querySelector('#look').style.display='none';}
 else{if(walking)return;walking={...p,startTime:performance.now(),dragged:false};stick.style.display='block';stick.style.left=p.x+'px';stick.style.top=p.y+'px';document.querySelector('#walk').style.display='none';}
 element.setPointerCapture(e.pointerId);
 });
 element.addEventListener('pointermove',e=>{
 if(isPaused()){reset(true);return;}
 if(looking?.id===e.pointerId){
 const p=looking,dx=e.clientX-p.startX,dy=e.clientY-p.startY,elapsed=performance.now()-p.startTime;
 const pending=p.mode==='pending';advance(p,e.clientX,e.clientY,elapsed);
 if(p.mode==='look')onLook(e.clientX-(pending?p.startX:p.x),e.clientY-(pending?p.startY:p.y));
 p.x=e.clientX;p.y=e.clientY;
 }
 if(walking?.id===e.pointerId){let x=e.clientX-walking.x,y=e.clientY-walking.y;if(Math.hypot(x,y)>10)walking.dragged=true;if(!walking.dragged)return;const scale=Math.max(50,Math.hypot(x,y));move.x=x/scale;move.y=-y/scale;knob.style.transform='translate(calc(-50% + '+move.x*50+'px),calc(-50% + '+(-move.y*50)+'px))';}
 });
 function release(e){if(looking?.id===e.pointerId){const p=looking;if(e.type==='pointerup'&&!isPaused()){advance(p,e.clientX,e.clientY,performance.now()-p.startTime);if(p.mode==='wheel')onFunctions();else if(p.mode==='inventory')onInventory();}looking=null;}if(walking?.id===e.pointerId){const tap=e.type==='pointerup'&&!isPaused()&&!walking.dragged&&Math.hypot(e.clientX-walking.x,e.clientY-walking.y)<=10&&performance.now()-walking.startTime<=250;walking=null;move.x=move.y=0;stick.style.display='none';knob.style.transform='translate(-50%,-50%)';if(tap)onCollect();}}
 for(const event of ['pointerup','pointercancel','lostpointercapture'])element.addEventListener(event,release);
 addEventListener('keydown',e=>{if(!isPaused()){if(e.code==='Space'&&!e.repeat){e.preventDefault();onJump();}if(e.code==='KeyE'&&!e.repeat){onCollect();return;}if(e.code==='KeyF'&&!e.repeat){onFunctions();return;}if(e.code==='KeyI'&&!e.repeat){onInventory();return;}if(e.code==='KeyC'&&!e.repeat)onCrouch();keys.add(e.code);}});addEventListener('keyup',e=>keys.delete(e.code));
 function reset(preserveWheel=false){keys.clear();walking=null;if(!preserveWheel||looking?.mode!=='wheel'){looking=null;}move.x=move.y=0;stick.style.display='none';knob.style.transform='translate(-50%,-50%)';}
 addEventListener('blur',()=>reset());document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
 return {read(){if(isPaused()){reset(true);return {x:0,y:0};}if(looking?.mode==='pending'&&performance.now()-looking.startTime>=FLICK_MS){const p=looking;p.mode='look';onLook(p.x-p.startX,p.y-p.startY);}let x=move.x+Number(keys.has('KeyD'))-Number(keys.has('KeyA')),y=move.y+Number(keys.has('KeyW'))-Number(keys.has('KeyS'));const n=Math.max(1,Math.hypot(x,y));return {x:x/n,y:y/n};}};
}