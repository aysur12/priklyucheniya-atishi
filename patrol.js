function patrolFrame(elapsed){
 return elapsed<.20?0:elapsed<.48?1:elapsed<.68?2:elapsed<.95?3:0
}
function drawBaton(context,angle){
 context.rotate(angle);
 context.lineCap='round';
 for(const [color,width] of [['#10121b',5],['#343945',3]]){
  context.strokeStyle=color;context.lineWidth=width;context.beginPath();
  context.moveTo(-14,0);context.lineTo(13,0);
  context.moveTo(-6,0);context.lineTo(-6,7);context.stroke()
 }
}
function saluteFrame(age){return age<.14?0:age<.34?1:age<.53?2:3}
function drawPass(context,x,y){
 context.save();context.font='bold 14px system-ui';context.textAlign='center';
 context.strokeStyle='#202335';context.lineWidth=4;context.lineJoin='round';
 context.strokeText(tr('Проходите!',"Go ahead!"),x,y);context.fillStyle='#fff4c9';
 context.fillText(tr('Проходите!',"Go ahead!"),x,y);context.restore()
}
function drawShock(c,velocity,t){
 c.save();c.scale(Math.sign(velocity)||1,1);
 const spark=Math.sin(t*90)*3;
 c.beginPath();c.moveTo(-15,spark);c.lineTo(-8,-3);c.lineTo(-5,3);c.lineTo(1,-2);c.lineTo(5,0);
 c.strokeStyle='#2398be';c.lineWidth=4;c.stroke();
 c.strokeStyle='#d5ffff';c.lineWidth=1.5;c.stroke();c.restore()
}
function drawZappedGuard(c,sheet,x,feet,height,face,age){
 const frame=age<.20?0:age<.48?1:age<.74?2:3;
 const jitter=age<.42?2*Math.sin(age*73):0;
 const bounce=age>.74&&age<1?5*Math.sin((age-.74)*Math.PI/.26):0;
 c.save();c.translate(x+jitter,feet-bounce);c.scale(-face,1);
 // The reaction sheet leaves room above the head for the raised tie and sparks.
 // Match the body in the standing sheet and keep the floor as the scale origin.
 const reactionSize=height*1.18;
 c.drawImage(sheet,frame*192,0,192,192,-reactionSize/2,-reactionSize,reactionSize,reactionSize);
 c.restore()
}
function drawBowlSpark(c,x,y,age){
 if(age<0||age>.23)return;
 c.save();c.translate(x,y);c.globalAlpha=1-age/.23;
 for(let n=0;n<7;n++){
  c.rotate(Math.PI*2/7);c.strokeStyle=n%2?'#fff5b4':'#75efff';c.lineWidth=2;
  c.beginPath();c.moveTo(4+age*28,0);c.lineTo(10+age*48,0);c.stroke()
 }
 c.restore()
}
const monkShockImpact=.92;
const monkShockDuration=2.35;
function drawMonkShock(c,sheet,x,feet,height,face,t){
 const hold=.35;
 const progress=Math.min(1,Math.max(0,(t-hold)/(monkShockImpact-hold)));
 const angle=-(Math.PI/2)*progress*progress;
 const shake=t<.18?1.6*Math.sin(t*90)*(1-t/.18):0;
 c.save();c.translate(x,feet);c.scale(face*height/192,height/192);
 // Rotate the rigid standing pose about its heel; settle the back on the floor.
 c.translate(shake,20*Math.sin(angle));c.rotate(angle);
 c.drawImage(sheet,0,0,192,192,-96,-189,192,192);
 c.restore()
}
const barsDuration=4.2;
function drawMonkBars(c,sheet,x,feet,height,t,idle,face){
 const scale=height/188;
 const rise=Math.min(1,Math.max(0,(t-.12)/.77));
 const roof=Math.min(1,Math.max(0,(t-.89)/.25));
 const frame=t<1.38?0:t<1.66?1:t<2.55?2:3;
 c.save();c.translate(Math.round(x),Math.round(feet));c.scale(scale,scale);
 if(t<1.14){
  const w=188*idle.width/idle.height;
  c.save();c.scale(face,1);c.drawImage(idle,-w/2,-188,w,188);c.restore()
 }else c.drawImage(sheet,144*frame,0,144,192,-72,-190,144,192);
 const top=-Math.round(213*rise*(2-rise));
 for(const center of [-81,-54,-26,0,26,54,81]){
  const steel=c.createLinearGradient(center-5,0,center+5,0);
  steel.addColorStop(0,'#17202b');steel.addColorStop(.24,'#667888');
  steel.addColorStop(.38,'#d1dce2');steel.addColorStop(.6,'#637485');steel.addColorStop(1,'#141e2e');
  c.fillStyle=steel;
  // Fingers cover the front of the two inner bars when the grip closes.
  if(frame>=2&&Math.abs(center)===26){
   c.fillRect(center-5,top,10,-139-top);
   c.fillRect(center-5,-122,10,122)
  }else c.fillRect(center-5,top,10,-top)
 }
 if(roof>0){
  const length=182*roof;
  c.fillStyle='#192737';c.fillRect(-91,-222,length,13);
  c.fillStyle='#718697';c.fillRect(-91,-220,length,7);
  c.fillStyle='#d2e0eb';c.fillRect(-91,-220,length,2)
 }
 c.restore()
}
