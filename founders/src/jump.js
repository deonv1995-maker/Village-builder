export function createJump({height=0.65,gravity=9.81}={}){
 let offset=0,velocity=0,grounded=true;
 return {get grounded(){return grounded;},request(){if(!grounded)return false;grounded=false;velocity=Math.sqrt(2*gravity*height);return true;},step(dt){if(!grounded){offset+=velocity*dt-0.5*gravity*dt*dt;velocity-=gravity*dt;if(offset<=0){offset=0;velocity=0;grounded=true;}}return offset;}};
}
