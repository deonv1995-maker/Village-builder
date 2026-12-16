export function createStance({standingHeight,crouchHeight=1.05,crouchSpeedMultiplier=0.5,transitionSpeed=3}){
 let crouched=false,height=standingHeight;
 return {get crouched(){return crouched;},get speedMultiplier(){return crouched?crouchSpeedMultiplier:1;},toggle(){crouched=!crouched;},step(dt){const target=crouched?crouchHeight:standingHeight;const delta=target-height;height+=Math.sign(delta)*Math.min(Math.abs(delta),transitionSpeed*dt);return height;}};
}
