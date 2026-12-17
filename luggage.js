function drawSuitcase(c,sheet,x,y,width,variant,age=Infinity,dir=1){
 const kick=age>=0&&age<.7?Math.exp(-6*age)*Math.sin(age*22):0;
 c.save();c.translate(x+width/2+dir*7*kick,y);c.rotate(dir*kick*.23);
 c.drawImage(sheet,(variant%3)*64,0,64,44,-width/2,-34,width,34);c.restore()
}
const stumbleDuration=1.35;
const suitcaseCount=3;
const suitcaseGap=180;
function terminalBags(start,totalWidth,count=suitcaseCount,gap=suitcaseGap){
 const w=totalWidth/count;
 return Array.from({length:count},(_,variant)=>({x:start+variant*(w+gap),w,variant}))
}
function drawStumble(c,art,x,y,dir,age){
 const trip=age<.18;
 const phase=Math.min(3,Math.max(0,(age-.18)/.39));
 const hop=Math.abs(Math.sin(phase*Math.PI));
 const lift=hop*17;
 const image=trip?art.run:art.hop;
 const height=trip?111:107+hop*7;
 const width=height*image.width/image.height;
 c.save();c.translate(x,y-lift);c.scale(dir,1);
 c.rotate(trip?.36*Math.sin(Math.PI*age/.18):.09*Math.sin(phase*2*Math.PI));
 c.drawImage(image,-width/2,-height,width,height);c.restore();
 c.save();c.font='bold 17px system-ui';c.textAlign='center';c.lineJoin='round';
 c.lineWidth=4;c.strokeStyle='#352135';c.fillStyle='#ffe78b';
 const labelY=Math.max(20,y-lift-height-7);
 c.strokeText(tr('Ауч!',"Ouch!"),x,labelY);c.fillText(tr('Ауч!',"Ouch!"),x,labelY);c.restore()
}
const beltHeight=48;
const beltCoverWidth=62,beltCoverHeight=beltHeight+47;
function beltSurfaces(b){
 const start=b.left+beltCoverInset,end=b.right-beltCoverInset;
 return [
  {left:start-beltCoverWidth,right:start,height:beltCoverHeight,speed:0},
  {left:start,right:end,height:beltHeight,speed:b.speed},
  {left:end,right:end+beltCoverWidth,height:beltCoverHeight,speed:0}
 ]
}
function terminalBelt(group,index=0,gap=suitcaseGap,speed){
 const left=group[0].x-115;
 const track=group.length*(group[0].w+gap);
 const stage=Math.min(index,4);
 return {left,right:left+track+90,track,group,speed:speed??-(54+stage*11),stage}
}
const beltCoverInset=30;
function moveBags(belt,t){
 const start=belt.left+beltCoverInset,end=belt.right-beltCoverInset;
 const count=belt.group.length;
 for(let i=0;i<count;i++){
  const bag=belt.group[i];
  const cycle=end-start+bag.w;
  // A case fully leaves the belt before it reappears at the feed end.
  const offset=count===3?[.12,.46-belt.stage*.016,.78][i]:(i+.12)/count;
  const phase=cycle*offset+t*belt.speed;
  bag.x=start-bag.w+((phase%cycle)+cycle)%cycle;
  bag.clipLeft=Math.max(start,bag.x);
  bag.clipRight=Math.min(end,bag.x+bag.w)
 }
}
function drawBelt(c,x,y,b,t){
 const w=b.right-b.left;
 c.save();c.translate(Math.round(x),y-beltHeight);
 const panel=c.createLinearGradient(0,8,0,45);
 panel.addColorStop(0,'#b3c1ca');panel.addColorStop(.24,'#758596');panel.addColorStop(.29,'#536171');panel.addColorStop(.84,'#394758');panel.addColorStop(1,'#222b39');
 c.fillStyle='#192330';c.fillRect(4,39,w-8,8);
 c.fillStyle=panel;c.beginPath();c.roundRect(0,3,w,40,9);c.fill();
 c.fillStyle='#1f2c38';c.beginPath();c.roundRect(2,0,w-4,17,8);c.fill();
 c.save();c.clip();
 const shift=((t*b.speed)%14+14)%14;
 for(let i=shift-14;i<w;i+=14){
  c.fillStyle='#505f6c';c.fillRect(i,1,11,8);
  c.fillStyle='#788691';c.fillRect(i+1,1,10,2);
  c.fillStyle='#394553';c.fillRect(i+1,11,10,3)
 }
 c.restore();
 for(let i=28;i<w-32;i+=72){
  c.fillStyle='#2e3946';c.fillRect(i,20,1,18);
  c.fillStyle='#c2ccd0';c.fillRect(i+3,21,2,2);
  c.fillStyle='#243341';for(let j=0;j<4;j++)c.fillRect(i+12+j*4,25,2,7)
 }
 for(const hub of [10,w-10]){
  for(const [radius,color] of [[7,'#202935'],[5,'#8a99a3'],[3,'#354554']]){
   c.fillStyle=color;c.beginPath();c.arc(hub,10,radius,0,Math.PI*2);c.fill()
  }
 }
 for(const at of [46,w/2,w-68]){
  c.fillStyle='#efac47';c.fillRect(at,23,23,11);
  c.fillStyle='#38404a';c.beginPath();c.moveTo(at+3,28);c.lineTo(at+9,24);c.lineTo(at+9,27);c.lineTo(at+19,27);c.lineTo(at+19,30);c.lineTo(at+9,30);c.lineTo(at+9,33);c.fill()
 }
 c.restore()
}
function drawBeltCovers(c,b,camera,ground){
 const width=beltCoverWidth,height=beltCoverHeight;
 for(const edge of [b.left+beltCoverInset-width,b.right-beltCoverInset]){
  const x=Math.round(edge-camera);
  if(x+width<0||x>c.canvas.width)continue;
  c.save();c.translate(x,ground-height);
  // A single flat side panel; its inner edge is also the luggage clipping plane.
  c.fillStyle='#192532';c.fillRect(0,0,width,height);
  const metal=c.createLinearGradient(0,1,0,height);
  metal.addColorStop(0,'#a2b3bf');metal.addColorStop(.12,'#74889a');
  metal.addColorStop(.68,'#52687c');metal.addColorStop(1,'#405465');
  c.fillStyle=metal;c.fillRect(2,2,width-4,height-6);
  c.fillStyle='#304250';c.fillRect(2,height-7,width-4,3);
  c.fillStyle='#c2cdd2';c.fillRect(2,1,width-4,2);
  c.fillStyle='#314352';c.fillRect(3,27,width-6,9);
  c.fillStyle='#dc9841';c.fillRect(3,28,width-6,6);
  for(let n=0;n<4;n++){
   c.fillStyle='#394d60';c.fillRect(10+n*6,10,3,9);
   c.fillStyle='#98a8af';c.fillRect(10+n*6,19,3,1)
  }
  c.fillStyle='#304250';c.fillRect(43,10,11,6);
  c.fillStyle='#a5cdb1';c.fillRect(45,12,7,2);
  for(const u of [4,width-6])for(const v of [4,height-11]){
   c.fillStyle='#37485a';c.fillRect(u,v,2,2);c.fillStyle='#c5cfd4';c.fillRect(u,v,1,1)
  }
  c.restore()
 }
}

function baggageFall(belt,x,altitude){
 const edge=belt.left+beltCoverInset;
 const landing=Math.max(edge+58,Math.min(x,belt.right-beltCoverInset-59));
 const travel=(landing-edge-58)/245;
 return {belt,edge,landing,x,altitude,arrival:.52+travel}
}
const baggageGripDuration=.52;
function baggagePosition(fall,t){
 if(t<.52)return fall.x+(fall.landing-fall.x)*t/.52;
 if(t<fall.arrival)return fall.landing-245*(t-.52);
 const pull=Math.max(0,(t-fall.arrival-baggageGripDuration)/.49);
 return fall.edge+58-132*pull*pull
}
function drawBaggageFall(c,sheet,fall,t,camera,ground){
 const wait=t-fall.arrival;
 if(wait>=1.01)return;
 const x=baggagePosition(fall,t)-camera;
 const struggling=wait>=0&&wait<baggageGripDuration;
 let frame=t<.18?0:t<.42?1:t<.66?2:3;
 if(struggling)frame=Math.floor(wait*10)%2===0?2:3;
 const lift=Math.max(0,fall.altitude-beltHeight)*Math.max(0,1-t/.42);
 const bounce=t>.42&&t<.62?6*Math.sin((t-.42)*Math.PI/.20):0;
 const baseline=[.98,.87,.735,.71][frame];
 const size=134;
 c.save();
 c.beginPath();c.rect(fall.edge-camera,0,fall.belt.right-beltCoverInset-fall.edge,ground);c.clip();
 c.drawImage(sheet,frame*192,0,192,192,x-size/2,ground-beltHeight-lift-bounce-size*baseline,size,size);
 c.restore()
}
