// All poses face right. The anchor is at ground level under the hips.
const petrovClips={
  walk:{fps:12,frames:12},
  run:{fps:20,frames:12},
  grab:{fps:20,frames:12},
  caught:{fps:10,frames:6},
  pen:{fps:20,frames:30,columns:15},
  paper:{fps:20,frames:30,columns:15,release:20},
  rush:{fps:20,frames:60,columns:12}
};

// Shared by the sprite painter and the monk's shoulder anchor during a grab.
function petrovGrip(frame){
  if(frame===36)return {x:38,h:82};
  if(frame===37)return {x:52,h:100};
  const phase=(frame-24)*Math.PI/3;
  return {x:44+5*Math.sin(phase),h:96-10*Math.cos(phase)}
}

function drawPetrov(ctx,images,motion,frame,x,floor){
  const clip=petrovClips[motion];
  const columns=clip.columns||clip.frames;
  const index=frame%clip.frames;
  ctx.drawImage(images[motion],(index%columns)*288,Math.floor(index/columns)*256,288,256,Math.round(x)-68,Math.round(floor)-132,153,136);
}

function drawPetrovPaper(ctx,x,y,angle){
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(angle);
  ctx.strokeStyle='#59414b';ctx.fillStyle='#fff0d6';ctx.lineWidth=1;
  ctx.fillRect(-6,-4,12,8);ctx.strokeRect(-6,-4,12,8);
  ctx.fillStyle='#bb9290';ctx.fillRect(-4,-2,7,1);ctx.fillRect(-4,0,5,1);
  ctx.restore()
}

// The throw sprites and the flying sheet use the same curled, stamped form.
function drawPrescription(c,x,y,angle,curl){
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  c.scale(1,1-.23*Math.abs(curl));
  const bend=4*curl;
  const edge=(y)=>c.bezierCurveTo(-3,y-bend,3,y+bend,9,y);
  c.beginPath();
  c.moveTo(-9,-12);
  edge(-12);
  c.lineTo(9,12);
  c.bezierCurveTo(3,12+bend,-3,12-bend,-9,12);
  c.closePath();
  const paper=c.createLinearGradient(-9,0,9,0);
  paper.addColorStop(0,'#ffb599');
  paper.addColorStop(.5+.32*curl,'#ffefe1');
  paper.addColorStop(1,'#ff9883');
  c.fillStyle=paper;
  c.fill();
  c.lineWidth=1.5;
  c.strokeStyle='#481c30';
  c.stroke();
  c.clip();
  c.strokeStyle='#fff2ca';
  c.lineWidth=1;
  c.beginPath();c.moveTo(-9,-11);edge(-11);c.stroke();
  c.lineWidth=1.8;c.strokeStyle='#981e2c';
  c.beginPath();c.moveTo(-6,-7);c.quadraticCurveTo(-1,-7-bend*.42,6,-7);c.stroke();
  c.strokeStyle='#855055';c.lineWidth=1;
  for(let i=0;i<4;i++){
    const row=-3+3*i;
    c.beginPath();c.moveTo(-6,row);c.quadraticCurveTo(-2,row-bend*.4,i===3?0:5,row);c.stroke()
  }
  c.strokeStyle='#bf1426';c.lineWidth=1.6;
  c.beginPath();c.arc(3.6,6,3,0,Math.PI*2);c.stroke();
  c.restore()
}
