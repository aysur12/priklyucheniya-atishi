// Fixed world bounds keep the jet, doorway and fighters at the same scale.
const gateTitle=()=>tr('Шереметьево · Выход B17',"Sheremetyevo · Gate B17");
const gateWidth=810,gateMargin=46;
let gateStart=208,gateOfficer=604;
let gateThrow;
let gateFinal=null;
const gatePatience=6;
const gateRushes=6;

function resetGateThrow(){
  gateFinal=null;
  gateThrow={start:.7,patience:gatePatience,paper:null,hitAt:null,batAt:null,throws:0,hitsOnMonk:0};
  const portrait=$('gatePortrait').getContext('2d');
  portrait.clearRect(0,0,64,64);
  portrait.drawImage(petrovImages.walk,111,12,64,64,0,0,64,64);
  updateGateMeter(true)
}

function stageGate(){
 // Keep both actors in view on portrait screens without shrinking their sprites.
  const gap=Math.max(150,Math.min(396,Math.round(width*.66)));
 gateStart=Math.round((gateWidth-gap)/2);
 gateOfficer=gateStart+gap;
  endX=gateOfficer-144;
 playerX=gateStart;
 camera=gateCamera()
}

function updateGateThrow(dt){
  const g=gateThrow, clip=petrovClips.paper;
  if(!g.patience){
    if(time-g.hitAt>1)startGateFinal();
    return
  }
  const done=gatePatience-g.patience;
  if(!g.paper){
    if(time<g.start+clip.release/clip.fps)return;
    // Position of the sheet at the end of the wrist flick, in game pixels.
    const x=gateOfficer-63;
    // Alternate crisp fastballs and slower floating change-ups after the opening throws
    // so the player has to time each parry instead of pressing Z on autopilot.
    const changeup=done>=2&&g.throws%3===2;
    const fastball=done>=1&&g.throws%3===1;
    g.throws++;
    const base=275+done*30;
    const target=base*(changeup?.74:fastball?1.16:1);
    const minFlight=Math.max(.34,.52-done*.03);
    const span=Math.max(120,gateOfficer-gateStart-63-bowlReach);
    const speed=Math.max(185,Math.min(target,span/minFlight));
    const rallies=g.patience<=1?3:g.patience<=3?2:g.patience<=5?1:0;
    g.paper={x,h:78,speed,age:0,back:false,rallies,volley:0,changeup};
    return
  }
  const p=g.paper;
  p.age+=dt;
  if(p.back){
    p.x+=(400+done*22+p.volley*28)*dt;
    const u=Math.min(1,(p.x-p.fromX)/(gateOfficer-19-p.fromX));
    p.h=p.fromH+(105-p.fromH)*u+15*Math.sin(Math.PI*u);
    if(u>=1){
      if(p.rallies>0){
        p.rallies--;
        p.volley++;
        p.back=false;
        p.changeup=false;
        p.age=0;
        p.x=gateOfficer-63;
        p.h=78;
        const span=Math.max(120,gateOfficer-gateStart-63-bowlReach);
        p.speed=Math.min(490,span/.36,p.speed*1.15);
        g.batAt=time;
        g.start=time-clip.release/clip.fps;
        tone(270+p.volley*55);
        return
      }
      g.patience--;
      updateGateMeter();
      g.hitAt=time;
      g.paper=null;
      g.start=time+Math.max(.32,.72-done*.08);
      tone(175)
    }
    return
  }
  const before=p.x;
  p.x-=p.speed*dt;
  const wave=(p.changeup?7:4)*Math.sin(p.age*(p.changeup?6.5:8.5));
  p.h=bowlHeight+15*Math.max(0,1-p.age/.32)+wave;
  const contact=playerX+bowlReach;
  // Require active parry timing (first 0.28 s of the 0.48 s swing) on B17.
  const activeParry=action==='parry'&&remaining>durations.parry-.28;
  if(activeParry&&!flipDuration&&facing===1&&Math.abs(p.h-altitude-bowlHeight)<18&&
     before+9>=contact&&p.x-9<=contact){
    p.back=true;
    p.fromX=p.x=contact;
    p.fromH=p.h;
    p.turn=time;
    bottleParry.currentTime=0;
    bottleParry.play().catch(()=>{});
    return
  }
  const blocked=auraRemaining>0&&Math.abs(p.x-playerX)<44&&altitude<=p.h+8;
  const hit=Math.abs(p.x-playerX)<21&&altitude<=p.h+8&&action!=='slide';
  if(blocked||hit||p.x<gateMargin-28){
    g.paper=null;
    g.start=Math.max(g.start+clip.frames/clip.fps,time+Math.max(.16,.3-done*.03));
    if(blocked)tone(295);
    else if(hit){
      const previousHealth=hp;
      hurt(null,null,1,paperHitSounds[g.hitsOnMonk]);
      if(hp<previousHealth)g.hitsOnMonk++;
    }
  }
}

function drawGateThrow(){
  const g=gateThrow, p=g.paper, clip=petrovClips.paper;
  const age=time-g.start;
  const sinceHit=g.hitAt===null?Infinity:time-g.hitAt;
  const sinceBat=g.batAt===null?Infinity:time-g.batAt;
  const recoil=sinceHit<.4?Math.sin(sinceHit*Math.PI/.4):sinceBat<.25?-.65*Math.sin(sinceBat*Math.PI/.25):0;
  ctx.save();
  ctx.translate(gateOfficer,ground-2);
  ctx.scale(-1,1);
  ctx.rotate(-recoil*.09);
  if(age>=0&&age<clip.frames/clip.fps){
    drawPetrov(ctx,petrovImages,'paper',Math.floor(age*clip.fps),0,0)
  }else drawPetrov(ctx,petrovImages,'caught',5,0,0);
  ctx.restore();
  if(p){
    const phase=p.age*11;
    const flick=p.back?Math.min(1,(time-p.turn)*6):0;
    const angle=-1.35*Math.max(0,1-p.age/.35)+.35*Math.sin(phase*.62)+Math.PI*flick;
    drawPrescription(ctx,p.x,ground-p.h,angle,Math.sin(phase))
  }
  if(sinceHit<.95){
    // Stick to his face for a beat, then peel off and flutter to the floor.
    const fall=Math.max(0,(sinceHit-.32)/.63);
    drawPrescription(ctx,gateOfficer-18+recoil*9-fall*16,ground-105+93*fall*fall,
      -.16+fall*4,Math.sin(fall*12))
  }
}

function updateGateMeter(reset=false){
  const meter=$('gateMeter'),segments=$('gateSegments');
  const total=gateFinal?gateRushes:gatePatience;
  const left=gateFinal?.left??gateThrow.patience;
  if(reset){
    meter.classList.toggle('rush',!!gateFinal);
    $('gateLabel').textContent=gateFinal?tr('Рывки Петрова',"Petrov’s Charges"):tr('Терпение Петрова',"Petrov’s Patience");
    meter.setAttribute('aria-valuemax',total);
    segments.replaceChildren(...Array.from({length:total},()=>document.createElement('i')))
  }
  meter.setAttribute('aria-valuenow',left);
  $('gateCount').textContent=left+'/'+total;
  for(let i=0;i<total;i++){
    const segment=segments.children[i];
    segment.classList.toggle('full',i<left);
    segment.classList.toggle('spent',!reset&&i===left)
  }
}

function gateCamera(){
 const span=gateWidth-width;
 if(gateFinal){
  const limit=Math.max(0,width*.5-76);
  const look=Math.min(limit,Math.max(-limit,(gateOfficer-playerX)*.5));
  return Math.round(Math.max(0,Math.min(span,playerX+look-width*.5)))
 }
 // Show the gate in the initial shot. Pan only when approaching an edge.
 const opening=width>=660?Math.max(0,span-28):span*.5;
 const padding=Math.min(90,width*.21);
 const left=Math.min(playerX-padding,Math.max(opening,playerX-width+padding));
 return Math.round(Math.max(0,Math.min(span,left)))
}

function drawBoardingGate(){
 ctx.drawImage(art.gate,-camera,0,gateWidth,360);
 ctx.save();
 ctx.translate(-camera,0);
 // Brief beacon glints on the distant control tower and runway.
 const pulse=Math.pow(Math.max(0,Math.cos(time*4)),10);
 if(pulse>.01){
  ctx.globalAlpha=pulse;
  for(const [x,y] of [[572,161],[83,189],[418,173]]){
   rect(x-2,y-2,5,5,'#ff91264d');
   rect(x-1,y,3,1,'#ffdf95');
   rect(x,y-1,1,3,'#fffada')
  }
  ctx.globalAlpha=1
 }
 function shadow(x,r,opacity){
  ctx.fillStyle='rgba(20,14,39,'+opacity+')';
  ctx.beginPath();
  ctx.ellipse(x,ground,r,3,0,0,2*Math.PI);
  ctx.fill()
 }
 if(gateFinal)drawDiscardedFolder();
 shadow(playerX,22-altitude*.04,.44-altitude*.0016);
 shadow(gateOfficer,27,.45);
 if(gateFinal)drawGateFinal();
 else drawGateThrow();
 ctx.restore()
}
