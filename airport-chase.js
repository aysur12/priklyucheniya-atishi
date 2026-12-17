// The airport chase uses world coordinates and the same clock as the conveyors.
const petrovImages={};
let pursuer=null;

function startChase(){
  pursuer={
    x:12, height:0, vy:0, stride:0, motion:'walk', frame:0,
    attack:null, nextAttack:2.4, sprintUntil:0, retreatUntil:0,
    line:()=>tr('Кергилов!',"Kergilov!"), lineUntil:1.55, nextLine:7, lineIndex:0, papers:[]
  }
}

function petrovSpeech(text,x,y){
  ctx.save();
  ctx.font='bold 14px system-ui';
  ctx.textAlign='center';
  ctx.lineJoin='round';
  ctx.lineWidth=4;
  const w=Math.min(width-20,ctx.measureText(text).width);
  const position=Math.max(w/2+9,Math.min(width-w/2-9,x));
  ctx.strokeStyle='#251829';
  ctx.fillStyle='#ffe2a2';
  ctx.strokeText(text,position,Math.max(20,y),w);
  ctx.fillText(text,position,Math.max(20,y),w);
  ctx.restore()
}

function movePetrov(p,dt,pace,stopX){
  const platform=surfaceAt(p.x);
  const grounded=p.height===(platform?.height??0)&&p.vy===0;
  // He has to jump onto the metal housings, and clear each moving case.
  if(grounded&&pace>0&&stopX>p.x+1){
    const edge=surfaces.find(s=>s.height>p.height&&s.left>p.x&&s.left-p.x<76);
    if(edge)p.vy=p.height===0?505:420;
    else if(platform?.speed&&puddles.some(b=>b.clipRight>b.clipLeft&&b.clipLeft-p.x<65&&b.clipRight>p.x)){
      p.vy=337
    }
  }
  const drift=grounded&&!p.vy?(platform?.speed??0):0;
  const oldX=p.x;
  p.x=Math.min(stopX,p.x+Math.max(0,pace+drift)*dt);
  p.height+=p.vy*dt-gravity*dt*dt/2;
  p.vy-=gravity*dt;
  const target=surfaceAt(p.x);
  if(target&&target!==platform&&target.height>(platform?.height??0)&&p.height<target.height){
    p.x=target.left-.01
  }
  const under=surfaceAt(p.x)?.height??0;
  if(p.height<=under){p.height=under;p.vy=0}
  const walk=pace<100;
  p.stride+=Math.max(0,p.x-oldX-drift*dt)/(walk?5:9);
  p.motion=walk?'walk':'run';
  p.frame=p.vy?(p.vy>0?4:5):Math.floor(p.stride)%12
}

function updateChase(dt){
  const p=pursuer;
  const gap=playerX-p.x;
  const safe=devInvincible||auraRemaining>0||inv>0;
  const close=()=>Math.abs(p.height-altitude)<23;
  const starting=time<.65||(time<1.8&&playerX<118);
  let pace=starting?45:Math.min(206,162+Math.max(0,gap-110)*.29);
  if(time<p.sprintUntil)pace+=35;
  if(time<p.retreatUntil)pace=68;
  if(p.attack===null&&!safe&&time>=p.nextAttack&&gap<96&&close()&&!p.vy&&onFloor){
    p.attack=time;
    p.line=()=>tr('Стоять!',"Halt!");
    p.lineUntil=time+.41;
    p.nextLine=time+6
  }
  const age=p.attack===null?0:time-p.attack;
  if(p.attack!==null)pace=age<.2?95:210;
  movePetrov(p,dt,pace,Math.max(p.x,playerX-76));
  if(p.motion==='run'&&p.papers.length<3&&time>.8+p.papers.length*.78){
    p.papers.push({at:time,x:p.x-12,y:ground-p.height-70})
  }
  if(p.attack!==null){
    p.motion='grab';
    p.frame=Math.min(11,Math.floor(age*20));
    if(age>=.35){
      if(!safe&&playerX-p.x<=83&&close()&&action!=='slide'&&onFloor&&!p.vy){
        catchMonk();
        return
      }
      p.attack=null;
      p.nextAttack=time+1.15;
      p.retreatUntil=time+.45;
      p.line=()=>tr('Эх, мимо!',"Missed!");
      p.lineUntil=time+.75
    }
  }else if(time>p.nextLine&&p.x-camera>0){
    const lines=[()=>tr('Эмиль Валерьевич!',"Emil Valeryevich!"),()=>tr('Всего одна подпись!',"Just one signature!"),()=>tr('У меня и ручка есть!',"I even have a pen!"),()=>tr('Ну куда же вы?',"Where are you going?")];
    p.line=lines[p.lineIndex++%lines.length];
    p.lineUntil=time+1.4;
    p.nextLine=time+9
  }
}

function drawChase(){
  const p=pursuer;
  const x=p.x-camera;
  const y=ground-p.height-2;
  for(const paper of p.papers){
    const age=time-paper.at;
    if(age<1.1)drawPetrovPaper(ctx,paper.x-camera+16*age,paper.y-60*age+97*age*age+6*Math.sin(age*12),age*6-.35)
  }
  drawPetrov(ctx,petrovImages,p.motion,p.frame,x,y);
  if(state==='play'&&time<p.lineUntil&&x>-18)petrovSpeech(p.line(),x+10,y-137)
}

function catchMonk(){
  clearAura();
  held.clear();
  shots=[];
  inv=0;
  hp=0;
  hud();
  state='knockout';
  // Leave room for the monk to turn around beside a conveyor housing.
  const wall=surfaces.find(s=>s.height>altitude&&s.left>=playerX&&s.left<playerX+36);
  const pull=wall?36-(wall.left-playerX):0;
  knockout={petrov:true,elapsed:0,fromCamera:camera,startX:playerX,pull,officerHeight:pursuer.height};
  petrovCaptureSound.currentTime=0;
  petrovCaptureSound.play().catch(()=>{});
}

const petrovPenStart=2.15;
function updatePetrovEnding(dt){
  const previous=knockout.elapsed;
  knockout.elapsed+=dt;
  if(previous<petrovPenStart&&knockout.elapsed>=petrovPenStart){
    petrovCaptureSound.pause();
    petrovPenSound.currentTime=0;
    petrovPenSound.play().catch(()=>{});
  }
  playerX=knockout.startX-knockout.pull*Math.min(1,knockout.elapsed/.35);
  const mid=playerX-39;
  const follow=Math.min(1,knockout.elapsed/.55);
  camera=knockout.fromCamera+(mid-width*.48-knockout.fromCamera)*follow*follow*(3-2*follow);
  if(knockout.elapsed>=4.65)finishDefeat()
}

function drawCaptureScene(){
  const progress=Math.min(1,knockout.elapsed/.6);
  const zoom=1+Math.max(0,Math.min(.55,width/210-1))*progress*progress*(3-2*progress);
  const x=width*.48,y=ground-altitude-45;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(zoom,zoom);
  ctx.translate(-x,-y);
  scenery();
  drawPuddles();
  drawPetrovEnding();
  ctx.restore()
}

function drawPetrovEnding(){
  const t=knockout.elapsed;
  const running=t<1.75;
  const x=Math.round(playerX-camera);
  const feet=ground-altitude;
  const tug=running?Math.round(2*Math.sin(t*21)):0;
  // Hold the closed folder pose until the first frame of the pen gesture.
  const penFrame=Math.floor((t-petrovPenStart)*petrovClips.pen.fps+1e-6);
  const motion=penFrame<0?'caught':'pen';
  const clip=petrovClips[motion];
  const frame=Math.min(clip.frames-1,penFrame<0?Math.max(0,Math.floor((t-1.6)*clip.fps)):penFrame);
  const officer=x-80;
  const base=ground-knockout.officerHeight-2;
  if(running){
    character('run',x+tug,feet,119,false,t*16,true);
    // Keep the strap taut between the officer's fist and the swinging bag.
    const handX=officer+65,handY=base-59;
    line(handX,handY,x-3+tug,feet-74,'#532119',5);
    line(handX,handY,x-3+tug,feet-74,'#ff912a',3);
    line(handX,handY,x-10+tug,feet-51,'#ee6d10',3);
    if(t<.32){
      for(let i=0;i<5;i++){
        const angle=2.8+i*.35;
        const r=10+t*54;
        line(handX+r*Math.cos(angle),handY+r*Math.sin(angle),
          handX+(r+6)*Math.cos(angle),handY+(r+6)*Math.sin(angle),'#ffdf67',2)
      }
    }
  }else{
    character('idle',x+10,feet,119,true,0,false)
  }
  drawPetrov(ctx,petrovImages,motion,frame,officer,base);
  if(t>2.65)petrovSpeech(tr('Распишитесь.',"Sign here."),officer+24,base-137)
}
