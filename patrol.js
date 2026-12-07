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
 context.strokeText('Проходите!',x,y);context.fillStyle='#fff4c9';
 context.fillText('Проходите!',x,y);context.restore()
}
