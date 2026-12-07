function drawSuitcase(c,sheet,x,y,width,variant,age=Infinity,dir=1){
 const kick=age>=0&&age<.7?Math.exp(-6*age)*Math.sin(age*22):0;
 c.save();c.translate(x+width/2+dir*7*kick,y);c.rotate(dir*kick*.23);
 c.drawImage(sheet,(variant%3)*64,0,64,44,-width/2,-34,width,34);c.restore()
}
const stumbleDuration=1.35;
const suitcaseCount=3;
const suitcaseGap=180;
function terminalBags(start,totalWidth){
 const w=totalWidth/suitcaseCount;
 return Array.from({length:suitcaseCount},(_,variant)=>({x:start+variant*(w+suitcaseGap),w,variant}))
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
 c.strokeText('Ауч!',x,labelY);c.fillText('Ауч!',x,labelY);c.restore()
}
const beltHeight=48;
function terminalBelt(group,index=0){
 const left=group[0].x-115;
 const track=group.length*(group[0].w+suitcaseGap);
 const stage=Math.min(index,4);
 return {left,right:left+track+90,track,group,speed:-(54+stage*11),stage}
}
function moveBags(belt,t){
 const start=belt.left+30,end=belt.right-30;
 for(const bag of belt.group){
  const cycle=end-start+bag.w;
  // A case fully leaves the belt before it reappears at the feed end.
  const offsets=[.12,.46-belt.stage*.016,.78];
  const phase=cycle*offsets[bag.variant]+t*belt.speed;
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
