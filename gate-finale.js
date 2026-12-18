// B17, phase two. Use the simulation clock so the whole throw pauses together.
function startGateFinal(standalone=false){
  gateFinal={mode:'cuffs',at:time,started:time,folderX:gateOfficer,dir:-1,left:gateRushes,chain:0,feinted:false,frame:12,standalone};
  updateGateMeter(true);
  endX=gateWidth-gateMargin;
  message(()=>tr('«Ну всё. По-хорошему не захотели».',"“Fine. We’ll do this the hard way.”"),1.85)
}

function gateHeld(){
  const mode=gateFinal?.mode;
  return mode==='shake'||mode==='flight'||mode==='land'
}

function gatePose(mode,frame){
  gateFinal.mode=mode;
  gateFinal.frame=frame;
  gateFinal.at=time
}

function grabAtGate(){
  const g=gateFinal;
  g.chain=0;g.feinted=false;
  g.from=gateOfficer;
  // Step backwards with the monk when the charge caught him in a corner.
  g.brace=g.dir<0?Math.max(g.from,gateMargin+340):Math.min(g.from,endX-340);
  g.lift=altitude;
  g.contact=playerX;
  held.clear();
  action='run';remaining=0;moving=false;vertical=0;flipDuration=0;
  onFloor=false;facing=-g.dir;
  gatePose('shake',24);
  if(typeof petrovGrabSound!=='undefined'){
    petrovGrabSound.currentTime=0;
    petrovGrabSound.play().catch(()=>{})
  }else tone(155)
}

function updateGateGrab(){
  const g=gateFinal,t=time-g.at;
  if(g.mode==='shake'){
    const u=Math.min(1,t/1.05);
    gateOfficer=g.from+(g.brace-g.from)*u;
    // Three complete shakes, a short pull towards the chest and a shove.
    g.frame=t<1.05?24+Math.floor(t*18/1.05)%12:t<1.24?36:37;
    const grip=petrovGrip(g.frame);
    const lift=Math.min(1,t/.12);
    playerX=g.contact+(gateOfficer+g.dir*(grip.x+12)-g.contact)*lift;
    altitude=g.lift+(grip.h-77-g.lift)*lift;
    if(t>=1.31){
      g.launch=playerX;
      g.height=altitude;
      const clearance=76;
      g.target=Math.max(clearance,Math.min(gateWidth-clearance,playerX+g.dir*325));
      gatePose('flight',38);
      tone(235)
    }
  }else if(g.mode==='flight'){
    const u=Math.min(1,t/.88);
    g.frame=t<.18?38:t<.42?39:44;
    playerX=g.launch+(g.target-g.launch)*u;
    altitude=g.height*(1-u)+.5*gravity*.88*.88*u*(1-u);
    if(u===1){
      altitude=0;
      onFloor=true;jumpsUsed=0;
      hp=Math.max(0,hp-1);
      hud();tone(108);
      gatePose('land',44);
      message(()=>tr('−1 самообладание',"−1 composure"),.85)
    }
  }else if(g.mode==='land'){
    altitude=8*Math.max(0,Math.sin(Math.min(1,t/.23)*Math.PI));
    if(t>=.62){
      altitude=0;
      if(!hp){
        finishDefeat();
        return
      }
      inv=.85;
      gatePose('ready',44)
    }
  }
  camera=gateCamera()
}

function updateGateFinal(dt){
  const g=gateFinal,t=time-g.at;
  const done=gateRushes-g.left;
  if(g.mode==='cuffs'){
    g.frame=12+Math.min(11,Math.floor(t*7));
    if(t>=1.85){
      message(()=>tr('Перепрыгните Петрова! ↑',"Jump over Petrov! ↑"),1.4);
      gatePose('ready',44)
    }
  }else if(g.mode==='ready'){
    g.dir=Math.sign(playerX-gateOfficer)||Math.sign(gateWidth/2-gateOfficer)||g.dir;
    if(t>=Math.max(.18,.44-done*.05)){
      g.feinted=false;
      tone(325);
      gatePose('windup',44)
    }
  }else if(g.mode==='windup'){
    const delay=g.chain>0?Math.max(.24,.34-done*.015):Math.max(.26,.48-done*.04);
    g.frame=44+Math.min(3,Math.floor(t*4/delay));
    g.dir=Math.sign(playerX-gateOfficer)||g.dir;
    if(t>=delay){
      // Pump-fake on odd late openings to punish jumping on the first beep.
      if(g.left<=3&&g.chain===0&&!g.feinted&&g.left%2===1){
        g.feinted=true;
        tone(220);
        gatePose('windup',44);
        return
      }
      g.passed=false;
      gatePose('charge',0)
    }
  }else if(g.mode==='charge'){
    const pace=430+done*40+g.chain*28;
    gateOfficer=Math.max(gateMargin,Math.min(endX,gateOfficer+g.dir*pace*dt));
    g.frame=Math.floor(t*pace/12)%12;
    const gap=(playerX-gateOfficer)*g.dir;
    if(!g.passed&&gap<=58&&gap>=-14&&altitude<104&&!inv&&!auraRemaining&&!devInvincible){
      grabAtGate();
      return
    }
    if(gap<0)g.passed=true;
    if(gateOfficer===gateMargin||gateOfficer===endX){
      const maxChain=g.left<=1?3:g.left<=3?2:g.left<=5?1:0;
      if(g.chain<maxChain){
        g.chain++;
        g.dir=-g.dir;
        tone(340+g.chain*40);
        gatePose('windup',44)
      }else{
        g.chain=0;
        g.left--;
        updateGateMeter();
        gatePose('dizzy',40);
        if(typeof petrovWallSound!=='undefined'){
          petrovWallSound.currentTime=0;
          petrovWallSound.play().catch(()=>{})
        }else tone(124)
      }
    }
  }else if(g.mode==='dizzy'){
    const recover=Math.max(.58,.98-done*.07);
    if(t<.35)g.frame=t<.1?40:t<.19?41:t<.27?42:43;
    else g.frame=48+Math.min(11,Math.floor((t-.35)*12/(recover-.35)));
    if(t>=recover){
      if(g.left)gatePose('ready',44);
      else{
        clearAura();held.clear();
        if(!devMode)saveCheckpoint(0,0);
        showGateVictory()
      }
    }
  }
  camera=gateCamera()
}

function drawDiscardedFolder(){
  const g=gateFinal;
  const t=time-g.started;
  // Follow the fist until the first open palm (frame 15).
  const flight=t-3/7;
  const grip=Math.min(3,Math.floor(t*7));
  const u=Math.max(0,Math.min(1,flight/.72));
  const x=g.folderX+[10,22,44,55][grip]+Math.min(105,endX-g.folderX-55)*u;
  const y=ground-6-[61,51,54,60][grip]*(1-u)-154*u*(1-u);
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(-.08+u*Math.PI);
  ctx.scale(1,1-.75*Math.max(0,(u-.82)/.18));
  rect(-19,-11,38,23,'#321524');rect(-17,-10,34,20,'#a21b30');
  rect(-15,-9,30,1,'#ffb361');rect(-15,8,30,1,'#ffb361');
  for(const sign of [-1,1]){
    line(0,0,sign*6,-4,'#ffd56a',3);line(0,2,sign*4,4,'#ffb347',2)
  }
  rect(-1,-5,2,10,'#ffd56a');
  ctx.restore();
  if(flight>0)for(let i=0;i<5;i++){
    const v=Math.min(1,flight/(1.02+i*.15));
    drawPetrovPaper(ctx,g.folderX+55+v*(i*34-52)+Math.sin(v*10+i)*9,
      ground-5-70*(1-v)-(280+i*28)*v*(1-v),v*Math.PI*(i%2?3:-2)+i*.1)
  }
}

function drawThrownMonk(){
  const g=gateFinal,t=time-g.at;
  ctx.save();
  ctx.translate(playerX,ground-altitude);
  ctx.scale(-g.dir,1);
  // Pivot at the cloth by the shoulder. The lower body trails the grip.
  if(g.mode==='shake'){
    ctx.translate(12,-77);
    ctx.rotate(.14*Math.sin(t*6*Math.PI/1.05-.7));
    ctx.drawImage(cycles['monk-baggage'],0,0,192,192,-65,-63,144,144)
  }else if(g.mode==='flight'){
    const u=Math.min(1,t/.88);
    ctx.translate(0,-57+23*u);
    ctx.rotate(-.58*Math.sin(Math.PI*u)-.48*u);
    ctx.drawImage(cycles['monk-baggage'],192,0,192,192,-72,-77,144,144)
  }else if(t<.36||!hp){
    ctx.translate(0,-34);ctx.rotate(-.48);
    ctx.drawImage(cycles['monk-baggage'],192,0,192,192,-72,-77,144,144);
  }else{
    character('monk-shock',0,0,132,false,2,true)
  }
  ctx.restore()
}

function drawGateFinal(){
  const g=gateFinal,t=time-g.at;
  if(gateHeld())drawThrownMonk();
  ctx.save();
  ctx.translate(gateOfficer,ground-2);
  ctx.scale(g.dir,1);
  drawPetrov(ctx,petrovImages,'rush',g.frame,0,0);
  ctx.restore();
  if(g.mode==='dizzy'){
    for(let i=0;i<3;i++){
      const a=t*7+i*2*Math.PI/3;
      ctx.save();
      ctx.translate(gateOfficer+21*Math.cos(a),ground-128+6*Math.sin(a));
      ctx.rotate(a*.8);
      ctx.beginPath();
      for(let j=0;j<10;j++){
        const r=j%2?3:7;
        ctx.lineTo(Math.cos(j*.2*Math.PI)*r,Math.sin(j*.2*Math.PI)*r)
      }
      ctx.closePath();ctx.strokeStyle='#632733';ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle='#ffdc49';ctx.fill();ctx.restore()
    }
  }
  if(g.mode==='land'&&t<.3){
    for(let i=-3;i<=3;i++){
      const x=playerX+i*(12+t*35);
      line(x,ground-3,x+i*4,ground-17+Math.abs(i)*2,'#ffda80',2)
    }
  }
  if(g.mode==='windup'||g.mode==='charge'&&!g.passed&&g.left>=5){
    const gap=Math.abs(playerX-gateOfficer);
    const jump=g.mode==='charge'&&gap<195;
    petrovSpeech(jump?'↑':g.feinted?'!!':g.dir<0?'← !':'! →',gateOfficer-camera,ground-134)
  }
}
