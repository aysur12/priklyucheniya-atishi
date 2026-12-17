'use strict';
const $=id=>document.getElementById(id);
const ctx=$('game').getContext('2d');
const art={}, files={bottleKnockout:'bottle-knockout',knockout:'kiss-knockout',malaAura:'mala-aura',rice:'rice-bowl',idle:'monk-idle',run:'monk-profile-v2',jump:'monk-jump-apex',slide:'monk-slide-v2',parry:'monk-bowl-parry',drink:'monk-drink',red:'hug',thrower:'old',thrower1:'old1',thrower2:'old2',market:'quiet-market',redSquare:'red-square',terminal:'sheremetyevo',hop:'monk-hop',bags:'terminal-bags'};
let levels;
gameLanguage.bind(()=>{levels=[tr('Улица Бебеля',"Bebel Street"),tr('Красная площадь',"Red Square"),tr('Аэропорт Шереметьево',"Sheremetyevo Airport")]});
const courses=[
 'red thrower red thrower red',
 'thrower red thrower red thrower red',
 'red thrower red thrower red thrower red'
].map(s=>s.split(' '));
let cues;
gameLanguage.bind(()=>{cues={red:tr('Объятия! Прыжок ↑ или подкат ↓',"Hug! Jump ↑ or slide ↓"),glass:tr('Бутылка! Чаша Z',"Bottle! Bowl Z"),photo:tr('«Все поближе!» Подкат ↓',"“Everyone closer!” Slide ↓")}});
let state='loading',level=0,time=0,hp=3,water=1,action='run',remaining=0,inv=0,notice=null,noticeTime=0,last=0;
let width=800,gatePreview=false;
function resizeField(){
 const canvas=$('game'), bounds=canvas.getBoundingClientRect();
 width=Math.max(200,Math.round(360*bounds.width/Math.max(1,bounds.height)));
 if(gatePreview)width=Math.min(width,gateWidth);
 if(canvas.width!==width)canvas.width=width;
 if(gatePreview){
  if(time===0&&!gateFinal&&playerX===gateStart)stageGate();
  else camera=gateCamera()
 }
}
new ResizeObserver(resizeField).observe($('game'));
const ground=298, speed=184;
let playerX=90,camera=0,facing=1,walkDistance=0,altitude=0,vertical=0,onFloor=true,endX=0;
const bowlReach=39,bowlHeight=63,releaseReach=39,releaseHeight=55;
let shots=[],actors=[],moving=false;
const gravity=1040, flightHeight=57, doubleJumpApex=198;
let jumpsUsed=0, flipElapsed=0, flipDuration=0, flipDirection=1;
const held=new Map(), cycles={};
const size={mala:119,idle:119,run:119,jump:96,slide:83,parry:119,drink:119,red:111,thrower:94};
const devMode=new URLSearchParams(location.search).get('dev')==='1';
files.gate='delhi-gate';
let devInvincible=false;
const ricePerCharge=8, auraDuration=4, malaDrawDuration=1.36, malaReturnDuration=.69;
const checkpointKey='atisha-checkpoint-v2';
function loadCheckpoint(){
 if(!devMode)try{
  const saved=JSON.parse(localStorage.getItem(checkpointKey));
  if(saved){
   if(Number.isInteger(saved.level)&&levels[saved.level]&&Number.isSafeInteger(saved.rice)&&saved.rice>=0)
    return saved
  }else{
   // A previous save between levels resumes at the following cutscene.
   const old=JSON.parse(localStorage.getItem('monk-rice-v1'));
   const next=Number.isInteger(old?.stop)?old.stop+1:old?.checkpoint;
   if(Number.isInteger(next)&&levels[next])return {level:next,rice:0}
  }
 }catch{}
 return null
}
let checkpoint=loadCheckpoint();
let hasProgress=!!checkpoint;
checkpoint??={level:0,rice:0};
let rice=checkpoint.rice,malaReturnRemaining=0,auraRemaining=0;
function saveCheckpoint(level,rice){
 hasProgress=true;
 checkpoint={level,rice};
 if(!devMode)try{localStorage.setItem(checkpointKey,JSON.stringify(checkpoint))}catch{}
}
function refreshMala(){
 const charges=Math.floor(rice/ricePerCharge);
 $('riceCount').textContent=(rice%ricePerCharge)+'/'+ricePerCharge;
 $('chargeCount').textContent='×'+charges;
 $('malaCharge').setAttribute('aria-label',tr('Зарядов чёток — ',"Prayer bead charges: ")+charges);
 $('malaButton').disabled=!charges||auraRemaining>0;
 $('malaCharge').classList.toggle('ready',charges>0||auraRemaining>0);
}
let bowls=[],streetRiceTotal=0,catchStarted=-1;
function placeRice(){
 const layout=level===2?[[120,42],[160,42],[200,42]]:[[175,42],[219,42],[263,42]];
 actors.forEach((a,i)=>{
  const pattern=a.kind==='red'?[[-160,92],[-112,171],[-64,201],[-16,166]]:[[65,44],[105,44]];
  for(const [dx,h] of pattern)layout.push([a.home+dx,h]);
  if(i===actors.length-1)layout.push([a.home+160,248]);
 });
 streetRiceTotal=layout.length;
 return layout.map(([x,h])=>{
  for(const belt of belts){
   const left=belt.left+beltCoverInset-beltCoverWidth;
   const right=belt.right-beltCoverInset+beltCoverWidth;
   if(x+20<left||x-20>right)continue;
   x=x<(left+right)/2?left-28:right+28;
   h=42;
   break
  }
  return {x,h}
 })
}
function collectRice(){
 const reach=action==='slide'?48:onFloor?96:81;
 bowls=bowls.filter(b=>{
  if(Math.abs(b.x-playerX)>20||b.h<altitude-6||b.h>altitude+reach)return true;
  rice++;
  refreshMala();
  playRicePickup();
  if(rice%ricePerCharge===0){
   message(()=>tr('Чётки готовы!  C — защита',"Beads ready!  C for protection"),1.6);
   tone(740)
  }
  return false
 })
}
function drawRice(){
 for(const b of bowls){
  const x=b.x-camera,y=ground-b.h+2*Math.sin(time*3+b.x);
  if(x< -15||x>width+15)continue;
  sprite('rice',x,y+10,21)
 }
}
function drawFlyingGrains(){
 const t=(time-catchStarted)/.36;
 if(catchStarted<0||t>=1)return;
 const arc=4*t*(1-t);
 for(let i=0;i<5;i++){
  const x=playerX-camera+facing*(bowlReach+arc*(i-2)*5);
  const y=ground-altitude-bowlHeight-arc*(20+i*4);
  rect(x,y,3,2,'#fff7dd')
 }
}
function direction(){return Math.sign([...held.values()].reduce((a,b)=>a+b,0))}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function line(x,y,X,Y,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
function scenery(){
 if(gatePreview){drawBoardingGate();return}
 const bg=[art.market,art.redSquare,art.terminal][level];
 const backdropHeight=level===2?360:ground;
 const w=Math.round(bg.width*backdropHeight/bg.height);
 const offset=((camera*.46)%w+w)%w;
 for(let x=-offset;x<width;x+=w)ctx.drawImage(bg,Math.round(x),0,w+1,backdropHeight);
 if(level===2)return;
 rect(0,ground,width,62,'#777175');rect(0,ground,width,4,'#969296');
 for(let row=0;row<4;row++)for(let j=-1;j<width/64+2;j++){
  const x=j*64+(row%2)*32-camera%64,y=ground+7+row*14;
  rect(x,y,59,2,'#696569');rect(x+58,y+1,2,9,'#696569')
 }
}
function sprite(name,x,bottom,h){let im=art[name];if(!im)return;const w=h*im.width/im.height;ctx.drawImage(im,Math.round(x-w/2),Math.round(bottom-h),Math.round(w),Math.round(h))}
const bottleParry = new Audio('audio/hitting-a-metal-object.wav');
bottleParry.preload = 'auto';
const bottleHit = new Audio('audio/swallow-gulp.mp3');
bottleHit.preload = 'auto';
const bottleKnockout = new Audio('audio/1539023074_mario-smert.mp3');
bottleKnockout.preload = 'auto';
const embraceHit = new Audio('audio/female-relaxed-moaning-exhalation.wav');
embraceHit.preload = 'auto';
const embraceKnockout = new Audio('audio/careless-whisper-short.mp3');
embraceKnockout.preload = 'auto';
const ricePickup = new Audio('audio/eating-robot.wav');
ricePickup.preload = 'auto';
function playRicePickup(){
  ricePickup.currentTime = 0;
  ricePickup.play().catch(()=>{});
}
const shockHit = new Audio('audio/electric-shock-sound.wav');
shockHit.preload = 'auto';
const shockKnockout = new Audio('audio/shock-knockout.mp3');
shockKnockout.preload = 'auto';
const puddlePlunge = new Audio('audio/puddle-plunge.mp3');
puddlePlunge.preload = 'auto';
const fatalBaton = new Audio('audio/vladimirskii-tsentral-3.5s.mp3');
fatalBaton.preload = 'auto';
const batonHit = new Audio('audio/fighting-painful-strike.wav');
batonHit.preload = 'auto';
const baggageKnockout = new Audio('audio/73750_1015240.mp3');
baggageKnockout.preload = 'auto';
const baggageHit = new Audio('audio/uoh.mp3');
baggageHit.preload = 'auto';
const petrovCaptureSound=new Audio('audio/cartoon-running-sound-effect.mp3');
petrovCaptureSound.preload='auto';
const petrovPenSound=new Audio('audio/eralash-konec.mp3');
petrovPenSound.preload='auto';
const paperHitSounds=[
 new Audio('audio/petrov-paper-hit-1.mp3'),
 new Audio('audio/petrov-paper-hit-2.mp3')
];
for(const clip of paperHitSounds)clip.preload='auto';
const waterDrink=new Audio('audio/water-drink.mp3');
waterDrink.preload='auto';
const auraSound=new Audio('audio/mala-aura.mp3');
auraSound.preload='auto';
auraSound.loop=true;
const paradeSong=new Audio('audio/parade.mp3');
paradeSong.preload='auto';
const finaleSong=new Audio('audio/finale.mp3');
finaleSong.preload='auto';
// Per-clip trims in dB, measured with EBU R128 at full master volume.
// Aim for -23 to -25 LUFS. Keep pickups, loops and sharp transients softer.
// Keep native media playback for file:// builds and the music-driven film clock.
const clipTrims = new Map([
 [bottleParry,-2.5], [bottleHit,-5], [bottleKnockout,-7],
 [embraceHit,0], [embraceKnockout,-9], [ricePickup,-21],
 [shockHit,-16], [shockKnockout,-6.5], [puddlePlunge,-1],
 [fatalBaton,-12.5], [batonHit,-9.5],
 [baggageKnockout,-12.5], [baggageHit,-5],
 [petrovCaptureSound,-8], [petrovPenSound,-6],
 ...paperHitSounds.map(clip=>[clip,-10]),
 [waterDrink,-9], [auraSound,-11.5],
 [paradeSong,-13], [finaleSong,-14]
]);
const soundRange=$('soundRange'),soundPanel=$('soundPanel'),soundButton=$('soundButton');
const volumeKey='atisha-volume';
let sound,masterGain;
try{
 const savedVolume=localStorage.getItem(volumeKey);
 if(savedVolume!==null&&Number.isFinite(Number(savedVolume)))soundRange.value=savedVolume;
}catch{}
function applyVolume(){
 const volume=Number(soundRange.value)/100;
 for(const [effect,trimDb] of clipTrims){
  effect.volume=volume*10**(trimDb/20);
  effect.muted=volume===0;
 }
 if(masterGain)masterGain.gain.value=volume;
 $('soundValue').textContent=soundRange.value+'%';
 soundButton.textContent=volume===0?'🔇':volume<.5?'🔉':'🔊';
 soundButton.setAttribute('aria-label',tr('Громкость звука ',"Sound volume ")+soundRange.value+'%');
}
function setVolumePanel(open){
 soundPanel.hidden=!open;
 soundButton.setAttribute('aria-expanded',String(open));
 if(open)soundRange.focus();
}
soundButton.onclick=()=>setVolumePanel(soundPanel.hidden);
soundRange.oninput=()=>{
 applyVolume();
 try{localStorage.setItem(volumeKey,soundRange.value)}catch{}
};
$('soundControl').addEventListener('keydown',event=>{
 event.stopPropagation();
 if(event.key==='Escape'){
  setVolumePanel(false);
  soundButton.focus()
 }
});
document.addEventListener('pointerdown',event=>{
 if(!soundPanel.hidden&&!$('soundControl').contains(event.target))setVolumePanel(false)
});
$('soundControl').addEventListener('focusout',event=>{
 if(!$('soundControl').contains(event.relatedTarget))setVolumePanel(false)
});
applyVolume();
function tone(freq){
 if(!masterGain)return;
 const oscillator=sound.createOscillator(),gain=sound.createGain();
 oscillator.connect(gain);gain.connect(masterGain);
 oscillator.frequency.value=freq;
 // Ease in the short cues and give low knocks a little more weight.
 const start=sound.currentTime;
 gain.gain.setValueAtTime(0,start);
 gain.gain.linearRampToValueAtTime(freq<160?.22:.16,start+.004);
 gain.gain.exponentialRampToValueAtTime(.004,start+.24);
 gain.gain.linearRampToValueAtTime(0,start+.26);
 oscillator.start();oscillator.stop(sound.currentTime+.27)
}
function audioStart(){
 try{
  if(!sound){
   sound=new AudioContext();
   masterGain=sound.createGain();
   masterGain.gain.value=Number(soundRange.value)/100;
   masterGain.connect(sound.destination)
  }
  if(sound.state==='suspended')sound.resume().catch(()=>{})
 }catch{}
}
// Resolve the current hint when drawn so switching language on pause keeps its timer.
function message(getText,t=1){notice=getText;noticeTime=t}
function panel(s,h,p,b){state=s;$('card').classList.toggle('paused',s==='pause');$('card').hidden=false;$('title').textContent=h;$('desc').textContent=p;$('go').textContent=b}
let knockout=null; kissLayer.style.display='none';
function enterLevel(n){
 pursuer=null;
 clearAura();
 if(n!==1 && n!==2){begin(n);return}
 state='story';
 held.clear();
 $('card').hidden=true;
 if(n===2)playStoryIntro(()=>begin(n),null,airportBeats,tr('Бежать!',"Run!"),tr('Нежданная встреча',"An Unexpected Encounter"));
 else playStoryIntro(()=>begin(n),null,petrovBeats,tr('На площадь',"To Red Square"),tr('Звонок Петрова',"A Call from Petrov"));
}
function begin(n,atGate=false){
 for(const clip of paperHitSounds)clip.pause();
 gatePreview=atGate;
 $('gateMeter').hidden=!atGate;
 $('game').style.objectFit=atGate?'contain':'';
 resizeField();
 if(knockout?.baggage)baggageKnockout.pause();
 if(knockout?.petrov){
  petrovCaptureSound.pause();
  petrovPenSound.pause();
 }
 knockout=null; kissLayer.style.display='none';
 rice=checkpoint.rice;clearAura();
 level=n;time=0;hp=3;water=1;inv=0;remaining=0;action='run';
 playerX=90;camera=0;facing=1;walkDistance=0;moving=false;altitude=0;vertical=0;onFloor=true;jumpsUsed=0;flipDuration=0;held.clear();shots=[];
 let throwerVariant=0, guestVariant=n;
 actors=(atGate?[]:courses[n]).map((kind,i)=>({kind,skin:kind==='thrower'?throwerVariant++%3:guestVariant++%5,home:640+i*450,x:640+i*450,phase:i,face:1,fired:0,hit:false}));
 catchStarted=-1;
 pursuer=null;
 belts=[];
 if(!atGate)endX=actors.at(-1).home+430;
 puddles=actors.map((a,i)=>({x:a.home-250,w:110+level*22+(i%2)*16}));
 if(atGate){
  resetGateThrow();
  stageGate();
  streetRiceTotal=0;
  message(()=>tr('Отбейте лист чашей · Z',"Deflect the paper with your bowl · Z"),2.4);
 }else if(level===2){
  puddles=[];
  let start=390;
  actors.forEach((actor,i)=>{
   const group=terminalBags(start,154+(i%2)*16);
   puddles.push(...group);
   const last=group[2];
   actor.home=actor.x=last.x+last.w+740;
   start=actor.home+740;
  });
  const finalGroup=terminalBags(start,178);
  puddles.push(...finalGroup);
  for(let i=0;i<puddles.length;i+=3)belts.push(terminalBelt(puddles.slice(i,i+3),i/3));
  endX=finalGroup[2].x+finalGroup[2].w+220;
  startChase();
  camera=-54;
 }
 surfaces=belts.flatMap(beltSurfaces);
 bowls=atGate?[]:placeRice();
 wetUntil=0;splash=null;
 state='play';$('card').hidden=true;$('location').textContent=levels[n];
 if(atGate)$('location').textContent=gateTitle();
 else if(pursuer)message(()=>tr('Петров за спиной!  Беги →',"Petrov’s behind you! Run →"),2);
 else message(()=>rice>=ricePerCharge?tr('C — защита на '+auraDuration+' сек.', 'C for '+auraDuration+' seconds of protection'):tr('← →  Ходьба     ↑  Прыжок',"← →  Walk     ↑  Jump"),3);
 hud()
}
function hud(){
 $('hearts').innerHTML='♥'.repeat(Math.floor(hp))+(hp%1?'<span style="display:inline-block;position:relative">♡<span style="position:absolute;inset:0;clip-path:inset(0 50% 0 0)">♥</span></span>':'')+'♡'.repeat(Math.floor(3-hp));
 $('hearts').setAttribute('aria-label',tr('Самообладание ',"Composure: ")+hp+tr(' из 3'," out of 3"));
 $('waterCount').textContent=water+'/1';
 $('waterBottle').setAttribute('aria-label',water?tr('Один глоток воды',"One sip of water"):tr('Бутылка пуста',"Bottle empty"));
 waterButton.disabled=!water;
 refreshMala()
}
const durations={jump:.95,slide:.87,parry:.48,drink:.8};
const waterButton=document.querySelector('[data-act="drink"]');
let lastLiquidRow=-1;
function waterFill(){
 if(water||action!=='drink'||knockout)return water;
 // Leave a few frames for the full and empty bottle at either end of the sip.
 const t=Math.max(0,Math.min(1,(1-remaining/durations.drink-.1)/.72));
 return 1-t*t*(3-2*t)
}
function animateBottle(){
 const row=Math.round(14*(1-waterFill()));
 if(row===lastLiquidRow)return;
 lastLiquidRow=row;
 $('bottleLiquid').setAttribute('transform','translate(0 '+row+')');
 $('waterBottle').classList.toggle('empty',row===14)
}
function act(a){
 if(state!=='play'||gatePreview&&gateHeld())return;
 if(a==='mala'){
  if(auraRemaining>0)return;
  if(rice<ricePerCharge){message(()=>tr('Для чёток нужно '+ricePerCharge+' плошек','Collect '+ricePerCharge+' bowls to charge the beads'));return}
  rice-=ricePerCharge;
  malaReturnRemaining=0;auraRemaining=auraDuration;
  if(level===2){wetUntil=0;splash=null}
  auraSound.currentTime=0;
  auraSound.play().catch(()=>{});
  refreshMala();message(()=>tr('Защита включена',"Protection active"),.8);
  return
 }
 if(remaining>0)return;
 if(a==='jump'){
  if(jumpsUsed>=2)return;
  jumpsUsed++;
  if(jumpsUsed===1){vertical=555}
  else{
  vertical=Math.sqrt(2*gravity*Math.max(1,doubleJumpApex-altitude));
  flipElapsed=0;flipDirection=facing;flipDuration=.60
 }
 onFloor=false;return
 }
 if(a==='slide'&&!onFloor)return;
 if(a==='drink'){
  if(!water||hp===3){message(()=>water?tr('Самообладание полное',"Composure full"):tr('Бутылка пуста',"Bottle empty"));return}
  const healed=Math.min(1,3-hp);
  water=0;hp+=healed;
  hud();message(()=>healed===1?tr('+1 сердце',"+1 heart"):tr('+½ сердца',"+½ heart"));
  waterDrink.currentTime=0;
  waterDrink.play().catch(()=>{});
 }
 action=a;remaining=durations[a]
}
function showPause(){
 panel('pause',tr('Пауза','Paused'),gatePreview?gateTitle():levels[level],tr('Продолжить','Resume'))
}
function pause(){
 held.clear();
 if(state==='play'){
  auraSound.pause();
  showPause()
 }else if(state==='pause'){
  state='play';$('card').hidden=true;
  if(auraRemaining>0)auraSound.play().catch(()=>{})
 }
}
function proceed(){
 audioStart();
 if(state==='pause')pause();
 else if(gatePreview&&(state==='lost'||devMode&&state==='win')){
  const standalone=gateFinal?.standalone;
  begin(level,true);
  if(standalone)startGateFinal(true)
 }
 else if(state==='lost')begin(level);
 else if(state==='intro'||state==='win'){
  if(checkpoint.level===0)playStoryIntro(()=>{saveCheckpoint(0,0);begin(0)},()=>tone(92));
  else enterLevel(checkpoint.level)
 }
}
$('go').onclick=proceed;$('pause').onclick=pause;document.querySelectorAll('[data-act]').forEach(b=>b.onpointerdown=e=>{e.preventDefault();act(b.dataset.act)});
$('malaButton').onclick=e=>{if(e.detail===0)act('mala')};
window.addEventListener('keydown',e=>{let a={ArrowUp:'jump',Space:'jump',ArrowDown:'slide',KeyZ:'parry',KeyX:'drink',KeyC:'mala'}[e.code]||(/^[cс]$/i.test(e.key)?'mala':null);if(e.defaultPrevented)return;if(a||['KeyP','Escape','Enter'].includes(e.code)){if(e.target.tagName==='BUTTON'&&(e.code==='Enter'||e.target.id==='toMenu'&&e.code==='Space'))return;e.preventDefault();if(e.repeat)return;if(e.code==='Escape'||e.code==='KeyP')pause();else if(state!=='play'&&['Enter','Space'].includes(e.code))proceed();else if(a)act(a)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()});
const movementKeys={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1};
window.addEventListener('keydown',e=>{if(state==='play'&&movementKeys[e.code]){e.preventDefault();held.set(e.code,movementKeys[e.code])}});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',()=>{held.clear();if(state==='play')pause()});
for(const button of document.querySelectorAll('[data-dir]')){
 button.style.touchAction='none';
 button.onpointerdown=e=>{if(state!=='play')return;e.preventDefault();button.setPointerCapture(e.pointerId);held.set(e.pointerId,Number(button.dataset.dir))};
 button.onlostpointercapture=e=>held.delete(e.pointerId);
}
function finishDefeat(){
 if(gatePreview){
  playGateDefeat();
  return
 }
 if(knockout?.petrov){
  panel('lost',tr('Догнал!',"Caught you!"),tr('«Ну вот. А говорили, что опаздываете».',"“There. And you said you were in a hurry.”"),tr('Попробовать ещё',"Try again"));
  return
 }
 if(knockout?.baggage){
  panel('lost',tr('Багаж принят!',"Checked in!"),tr('Атиша отправился в багажное отделение.',"Atisha is on his way to the cargo hold."),tr('Попробовать ещё',"Try again"));
  return
 }
 if(knockout?.bars){
  panel('lost',tr('За решёткой',"Behind Bars"),tr('Атиша опускает голову.',"Atisha hangs his head."),tr('Попробовать ещё',"Try again"));
  return
 }
 if(knockout?.puddle){
  panel('lost',tr('Бульк!',"Glug!"),tr('Лужа оказалась глубже, чем казалось.',"That puddle was deeper than it looked."),tr('Попробовать ещё',"Try again"))
  return
 }
 panel('lost',tr('Минуту тишины…',"A moment of silence…"),tr('Монах поправляет очки и собирается с духом.',"The monk adjusts his glasses and gathers his courage."),tr('Попробовать ещё',"Try again"))
}
function startBaggageKnockout(belt){
 knockout={elapsed:0,baggage:baggageFall(belt,playerX,altitude)};
 state='knockout';
 baggageKnockout.currentTime=0;
 baggageKnockout.play().catch(()=>{});
}
function hurt(attacker,shot,damage=1,hitSound){
 if(devInvincible||hp<=0||(damage===1&&(inv||auraRemaining>0)))return;
 if(pursuer)pursuer.sprintUntil=time+.85;
 hp=Math.max(0,hp-damage);inv=1.35;
 const fatalPuddle=hp===0&&level<2&&damage===.5&&splash?.contact;
 if(hitSound){
  hitSound.currentTime=0;
  hitSound.play().catch(()=>{});
 }else if(shot&&level===2){
  const clip=hp===0?shockKnockout:shockHit;
  clip.currentTime=0;
  clip.play().catch(()=>{});
 }else if(shot&&level===1){
  const clip=hp===0?fatalBaton:batonHit;
  clip.currentTime=0;
  clip.play().catch(()=>{});
 }else if(shot){
  const clip=hp===0?bottleKnockout:bottleHit;
  clip.currentTime=0;
  clip.play().catch(()=>{});
 }else if(attacker?.kind==='red'){
  const clip=hp===0?embraceKnockout:embraceHit;
  clip.currentTime=0;
  clip.play().catch(()=>{});
 }else if(level===2&&damage===.5&&splash?.contact){
  if(hp>0){
   baggageHit.currentTime=0;
   baggageHit.play().catch(()=>{});
  }
 }else if(!fatalPuddle)tone(145);
 if(hp===0)clearAura();
 message(()=>damage===0.5?(level===2?tr('Споткнулся! −½ сердца',"Tripped! −½ heart"):tr('Лужа! −½ сердца',"Puddle! −½ heart")):tr('−1 самообладание',"−1 composure"));hud();
 if(hp>0)return;
 held.clear();
 if(level===2&&damage===.5&&splash?.contact){
  const belt=belts.find(b=>b.group.includes(splash.contact));
  startBaggageKnockout(belt)
 }else if(fatalPuddle){
  knockout={elapsed:0,facing,puddle:fatalPuddle};
  state='knockout'
 }else if(attacker?.kind==='red'){
  knockout={elapsed:0, facing:Math.sign(attacker.x-playerX)||-attacker.face, guest:attacker};
  state='knockout'
 }else if(shot&&level===1){
  knockout={elapsed:0,bars:true};state='knockout'
 }else if(shot&&level===2){
  knockout={elapsed:0,facing,shock:true,floor:surfaceAt(playerX)?.height??0};state='knockout'
 }else if(shot){
  knockout={elapsed:0,facing:-Math.sign(shot.v)||facing,bottle:true};
  state='knockout'
 }else finishDefeat()
}
function updateKnockout(dt){
 if(knockout.petrov){updatePetrovEnding(dt);return}
 if(knockout.baggage){
  const fall=knockout.baggage;
  knockout.elapsed+=dt;
  const t=knockout.elapsed;
  time+=dt*(t<.52?1:245/Math.abs(fall.belt.speed));
  for(const b of belts)moveBags(b,time);
  const target=Math.max(0,baggagePosition(fall,Math.min(t,fall.arrival))-width*.42);
  camera+=(target-camera)*(1-Math.exp(-9*dt));
  if(t>fall.arrival+1.6)finishDefeat();
  return
 }
 if(knockout.bars){
  altitude=Math.max(0,altitude-420*dt);
  if(!altitude)knockout.elapsed+=dt;
  if(knockout.elapsed>=barsDuration)finishDefeat();
  return
 }
 const previous=knockout.elapsed;
 knockout.elapsed+=dt;
 if(knockout.puddle){
  if(previous<plungeSplashTime&&knockout.elapsed>=plungeSplashTime){
   puddlePlunge.currentTime=0;
   puddlePlunge.play().catch(()=>{});
  }
  if(knockout.elapsed>=plungeTime+1.5)finishDefeat();
  return
 }
 if(knockout.shock&&previous<monkShockImpact&&knockout.elapsed>=monkShockImpact)tone(74);
 const floor=knockout.floor||0;
 if(altitude>floor){vertical-=gravity*dt;altitude=Math.max(floor,altitude+vertical*dt)}
 if(knockout.elapsed>=(knockout.shock?monkShockDuration:knockout.bottle?4.4:3.05))finishDefeat()
}
const kissTorsoPoses=[[1,0,199,17],[0.99997,-0.00787,197.23047,17.07776],[0.99963,-0.02704,192.9288,17.32529],[0.99871,-0.05085,187.60453,17.74751],[0.99736,-0.07265,182.74957,18.24569],[0.99631,-0.0858,179.82879,18.59809],[0.99625,-0.08647,179.67875,18.61728],[0.99657,-0.08277,180.50106,18.51345],[0.99704,-0.07682,181.82131,18.35337],[0.99756,-0.06976,183.39249,18.17346],[0.99803,-0.06269,184.96626,18.00474],[0.99839,-0.05673,186.2927,17.87141],[0.99859,-0.05302,187.12073,17.79229],[0.99861,-0.0527,187.19151,17.78567],[0.99841,-0.05638,186.37275,17.86362],[0.99803,-0.06281,184.93909,18.00755],[0.99751,-0.07055,183.21649,18.19304],[0.99694,-0.07814,181.52927,18.38808],[0.99646,-0.08412,180.19955,18.55115],[0.9962,-0.08706,179.54777,18.63411],[0.9959,-0.09046,178.87332,17.43716],[0.99459,-0.10389,176.20844,16.27336],[0.99183,-0.12759,171.48725,15.6275],[0.98688,-0.16147,164.72988,15.75789],[0.97869,-0.20533,155.98925,16.90567],[0.96593,-0.25882,145.36276,19.35034],[0.94696,-0.32137,133.00686,23.42326],[0.91992,-0.39211,119.15398,29.50199],[0.88278,-0.46978,104.13073,38.00299],[0.83341,-0.55265,88.37606,49.37159],[0.7697,-0.63841,72.45734,64.06766],[0.68973,-0.72407,57.08196,82.5453],[0.59196,-0.80597,43.1012,105.24233],[0.47545,-0.87974,31.50273,133.21164],[0.34017,-0.94037,23.3878,166.95989],[0.18722,-0.98232,19.92899,205.26306],[0.0192,-0.99982,22.30512,237.45475],[-0.07879,-0.99689,26.53568,249.83961],[-0.05925,-0.99824,25.52815,246.68401],[-0.04416,-0.99902,24.80929,243.96282],[-0.03596,-0.99935,24.43995,242.48334],[-0.03596,-0.99935,24.43995,242.48334],[-0.04416,-0.99902,24.80929,243.96282],[-0.05925,-0.99824,25.52815,246.68401],[-0.07879,-0.99689,26.53568,249.83961],[-0.08716,-0.99619,26.9938,251.09787],[-0.08716,-0.99619,26.9938,251.09787],[-0.08716,-0.99619,26.9938,251.09787],[-0.08716,-0.99619,26.9938,251.09787],[-0.08716,-0.99619,26.9938,251.09787],[-0.08716,-0.99619,26.9938,251.09787],[-0.08716,-0.99619,26.9938,251.09787],[-0.08716,-0.99619,26.9938,251.09787],[-0.08716,-0.99619,26.9938,251.09787],[-0.08716,-0.99619,26.9938,251.09787],[-0.08716,-0.99619,26.9938,251.09787],[-0.08716,-0.99619,26.9938,251.09787]];
function drawBottleKnockout(){
 const frame=Math.min(105,Math.floor(knockout.elapsed*24));
 const x=Math.round(playerX-camera),y=Math.round(ground-altitude),scale=size.idle/212;
 ctx.save();ctx.translate(x,y);ctx.scale(scale*knockout.facing,scale);
 ctx.drawImage(art.bottleKnockout,frame%10*252,Math.floor(frame/10)*230,252,230,-76,-224,252,230);
 ctx.restore();
 const swaying=frame<38;
 if(swaying||(knockout.elapsed>=3.22&&knockout.elapsed<4.15)){
  const text=swaying?tr('Кажется, нажрался!',"I think I’m wasted!"):tr('Ик!',"Hic!");
  ctx.save();ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.lineWidth=3;
  const margin=ctx.measureText(text).width/2+4;
  const labelX=Math.max(margin,Math.min(width-margin,x+(swaying?0:knockout.facing*119*scale)));
  const labelY=Math.max(17,y-(swaying?size.idle+9:40*scale));
  ctx.strokeStyle='#352634';ctx.fillStyle='#ffedb9';
  ctx.strokeText(text,labelX,labelY);ctx.fillText(text,labelX,labelY);ctx.restore()
 }
}
const plungeTime=.25;
const plungeSplashTime=.055;
function drawPlungeSplash(x,t){
 const age=t-plungeSplashTime;
 if(age<0||age>.72)return;
 ctx.save();
 ctx.translate(x,ground);
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side,1);
  const crest=Math.max(0,Math.sin(Math.PI*Math.min(1,age/.35)));
  if(crest>0){
   ctx.beginPath();ctx.moveTo(2,0);
   ctx.quadraticCurveTo(16,-9,20,-42*crest);
   ctx.lineTo(24,-19*crest);ctx.lineTo(38,-32*crest);
   ctx.quadraticCurveTo(29,-12*crest,42,1);
   ctx.fillStyle='#459dc9';ctx.fill();
   ctx.strokeStyle='#c9f4ff';ctx.lineWidth=2;ctx.stroke()
  }
  for(let i=0;i<11;i++){
   const dt=age-(i%4)*.025;
   const dy=dt*(490*dt-195-(i*37+side*9)%140);
   if(dt<=0||dy>=0)continue;
   ctx.beginPath();
   ctx.ellipse(6+dt*(54+i*10),dy,1.5+i%2,3+i%3,.4,0,Math.PI*2);
   ctx.fillStyle=i%2?'#bcecff':'#4697cc';ctx.fill();
   ctx.strokeStyle='#255d80';ctx.lineWidth=.8;ctx.stroke()
  }
  ctx.restore()
 }
 ctx.restore()
}
function drawSinkingMonk(){
 const {elapsed:t,puddle,facing:dir}=knockout;
 const center=puddle.x+puddle.w/2-camera;
 const drift=Math.min(1,t/plungeTime);
 const x=center+(playerX-camera-center)*(1-drift)**2;
 ctx.save();
 if(t<plungeTime){
  // Clip at the waterline so the robe, shoulders and head disappear in turn.
  const progress=t/plungeTime;
  const depth=size.idle*progress*(.7+.3*progress);
  ctx.save();
  ctx.beginPath();ctx.rect(0,0,width,ground+1);ctx.clip();
  character('idle',x,ground+depth,size.idle,dir<0,0,false);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(x,ground+1,Math.min(20,4+40*t),2.5,0,0,Math.PI);
  ctx.strokeStyle='#c2edff';ctx.lineWidth=1.5;ctx.stroke()
 }else{
  for(let i=0;i<3;i++){
   const age=(t-plungeTime-i*.21)/1.07;
   if(age<0||age>=1)continue;
   const radius=3+(puddle.w*.43-3)*age;
   ctx.globalAlpha=1-age*age;
   ctx.beginPath();ctx.ellipse(center,ground+.5,radius,1+age*5,0,0,2*Math.PI);
   ctx.lineWidth=2.3;ctx.strokeStyle='#286384';ctx.stroke();
   ctx.lineWidth=1.1;ctx.strokeStyle='#def8ff';ctx.stroke()
  }
 }
 drawPlungeSplash(center,t);
 ctx.restore()
}
function drawKnockout(){
 if(knockout.baggage){
  drawBaggageFall(ctx,cycles['monk-baggage'],knockout.baggage,knockout.elapsed,camera,ground);
  return
 }
 if(knockout.bars){
  drawMonkBars(ctx,cycles['monk-bars'],playerX-camera,ground-altitude,size.idle,knockout.elapsed,art.idle,facing);
  return
 }
 if(knockout.puddle){drawSinkingMonk();return}
 if(knockout.shock){
  drawMonkShock(ctx,cycles['monk-shock'],playerX-camera,ground-altitude,size.idle,knockout.facing,knockout.elapsed);return
 }
 if(knockout.bottle){drawBottleKnockout();return}
 const frame=Math.min(56,Math.floor(knockout.elapsed*30));
 ctx.save();
 ctx.translate(Math.round(playerX-camera),Math.round(ground-altitude));
 const scale=size.idle/112;
 const mirror=knockout.facing*scale;
 const [a,b,x,y]=kissTorsoPoses[frame];
 const layer=$('kissLayer'), torso=$('kissTorso');
 layer.style.display='block';
 layer.setAttribute('viewBox','0 0 '+width+' 360');
 $('kissWorld').setAttribute('transform','translate('+Math.round(playerX-camera)+' '+Math.round(ground-altitude)+') scale('+mirror+' '+scale+') translate(-117.5 -120.5) scale(.5)');
 torso.setAttribute('transform','matrix('+[a,b,-b,a,x,y].join(' ')+')');
 Array.from(torso.children).forEach((stamp,i)=>stamp.style.display=frame>i*3.6?'':'none');
 ctx.scale(mirror,scale);
 ctx.drawImage(art.knockout,(frame%8)*288,Math.floor(frame/8)*248,288,248,-117.5,-120.5,144,124);
 ctx.restore();
 if(state==='knockout'&&knockout.elapsed>=1.55){
  const text=tr('Я влюбился!',"I’m in love!");
  ctx.save();ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.lineWidth=3;
  const margin=ctx.measureText(text).width/2+4;
  const labelX=Math.max(margin,Math.min(width-margin,playerX-camera-92*mirror));
  const labelY=Math.max(17,ground-altitude-37*scale);
  ctx.strokeStyle='#352634';ctx.fillStyle='#ffedb9';
  ctx.strokeText(text,labelX,labelY);ctx.fillText(text,labelX,labelY);ctx.restore()
 }
}
function clearAura(){
 auraRemaining=0;
 malaReturnRemaining=0;
 auraSound.pause()
}
function updateMala(dt){
 malaReturnRemaining=Math.max(0,malaReturnRemaining-dt);
 if(auraRemaining>0){
  auraRemaining=Math.max(0,auraRemaining-dt);
  if(!auraRemaining){
   auraSound.pause();
   malaReturnRemaining=malaReturnDuration;
   refreshMala()
  }
 }
}
let belts=[],surfaces=[],puddles=[],wetUntil=0,splash=null;
function surfaceAt(x){
 return surfaces.find(p=>x>=p.left&&x<p.right)
}
function drawPuddles(){
 for(const b of belts)if(b.right>camera&&b.left<camera+width)drawBelt(ctx,b.left-camera,ground,b,time);
 for(const p of puddles){
  const x=p.x-camera;
  if(x+p.w<0||x>width)continue;
  if(level===2){
   ctx.save();if(p.clipLeft>p.x||p.clipRight<p.x+p.w){ctx.beginPath();ctx.rect(p.clipLeft-camera,ground-beltHeight-48,p.clipRight-p.clipLeft,55);ctx.clip()}
   drawSuitcase(ctx,art.bags,x,ground-beltHeight,p.w,p.variant,time-p.hitAt,p.hitDir);ctx.restore()
   continue
  }
  ctx.save();
  ctx.translate(x,ground);
  ctx.scale(p.w,1);
  ctx.beginPath();
  ctx.moveTo(0,1);
  ctx.bezierCurveTo(.03,-4,.18,-2,.26,-6);
  ctx.bezierCurveTo(.39,-11,.53,-4,.67,-6);
  ctx.bezierCurveTo(.81,-8,.98,-4,1,1);
  ctx.bezierCurveTo(.97,5,.82,4,.72,8);
  ctx.bezierCurveTo(.59,12,.48,6,.35,8);
  ctx.bezierCurveTo(.21,10,.03,6,0,1);
  ctx.closePath();
  const water=ctx.createLinearGradient(0,-8,0,10);
  water.addColorStop(0,'#193951');water.addColorStop(.38,'#95cee5');
  water.addColorStop(.63,'#538db0');water.addColorStop(1,'#19364e');
  ctx.fillStyle=water;ctx.fill();ctx.clip();
  for(let i=0;i<5;i++){
   ctx.beginPath();
   ctx.ellipse(.13+i*.18,Math.sin(i*3+p.x)*4,.04+.012*Math.sin(time*2+i),.65,0,0,Math.PI*2);
   ctx.fillStyle='rgba(222,248,255,.86)';ctx.fill();
  }
  ctx.restore();
 }
 if(level===2){for(const b of belts)drawBeltCovers(ctx,b,camera,ground);return}
 if(!splash)return;
 if(knockout?.puddle)return;
 const t=time-splash.at;
 if(t>.42)return;
 for(let i=0;i<10;i++){
  const y=ground-(85+(i%3)*22)*t+300*t*t;
  if(y<ground){ctx.beginPath();ctx.ellipse(splash.x-camera+(i-4.5)*24*t,y,1.8,3,(i-4.5)*.16,0,Math.PI*2);ctx.fillStyle=i%2?'#78bfe5':'#c8efff';ctx.fill();ctx.strokeStyle='#234d69';ctx.lineWidth=1;ctx.stroke()}
 }
}
function update(dt){
 updateMala(dt);time+=dt;remaining=Math.max(0,remaining-dt);if(!remaining)action='run';
 inv=Math.max(0,inv-dt);noticeTime-=dt;
 if(gatePreview&&gateHeld()){updateGateGrab();return}
 const sliding=action==='slide';
 const dir=sliding?facing:direction();if(dir)facing=dir;
 for(const b of belts)moveBags(b,time);
 // Under the aura the belt keeps moving, but cannot carry Atisha backwards.
 const drift=onFloor&&auraRemaining<=0?(surfaceAt(playerX)?.speed??0):0;
 const stride=dir*(sliding?speed*1.35:speed)*(time<wetUntil?.65:1);
 const prevX=playerX;
 playerX=Math.max(gatePreview?gateMargin:0,Math.min(endX,playerX+(drift+stride)*dt));
 if(pursuer&&!devInvincible)playerX=Math.max(playerX,Math.min(prevX,pursuer.x+68));
 let platform=surfaceAt(playerX);
 if(platform&&altitude<platform.height){
  playerX=prevX<platform.left?platform.left-.01:platform.right+.01;
  platform=surfaceAt(playerX);
 }
 const floor=platform?.height??0;
 moving=!!dir&&playerX!==prevX;walkDistance+=Math.abs(playerX-prevX);
 const follow=pursuer?Math.min(width*.47,Math.max(207,width*.35)):width*.35;
 camera=gatePreview?gateCamera():Math.max(pursuer?-54:0,Math.min(endX-width*.76,playerX-follow));
 altitude+=vertical*dt-gravity*dt*dt/2;vertical-=gravity*dt;
 if(flipDuration){flipElapsed+=dt;if(flipElapsed>=flipDuration)flipDuration=0}
 if(altitude<=floor){altitude=floor;vertical=0;onFloor=true;jumpsUsed=0;flipDuration=0}else onFloor=false;
 if(gatePreview){
  if(gateFinal)updateGateFinal(dt);
  else updateGateThrow(dt);
  return
 }
 const puddle=(level===2?floor===beltHeight&&altitude<beltHeight+34:onFloor)&&puddles.find(p=>playerX>=(p.clipLeft??p.x)&&playerX<=(p.clipRight??(p.x+p.w)));
 // Ignore the whole suitcase hit, including the stumble and slowdown.
 // A case first touched under protection can still hit when the aura expires.
 const protectedFromBags=level===2&&(auraRemaining>0||devInvincible);
 if(puddle&&!protectedFromBags&&puddle!==splash?.contact){
  if(level===2){
   puddle.hitAt=time;puddle.hitDir=facing;
  }
  splash={x:playerX,at:time,contact:puddle,dir:facing};wetUntil=time+.85;hurt(null,null,0.5);if(state!=='play')return;
 }
 if(!puddle&&splash)splash.contact=null;
 collectRice();
 for(const a of actors){
 if(a.fall||a.salute)continue;
 const k=a.kind,prev=a.x;
 if(k==='red'){
  const gap=playerX-a.x;
  if(!a.chasing&&Math.abs(gap)<310)a.chasing=true;
  if(a.chasing){
   if(!a.dash || time>=a.dash){a.face=Math.sign(gap)||a.face;a.dash=time+.85}
   a.x+=a.face*144*dt;
   if(level===2)a.x=Math.max(a.home-220,Math.min(a.home+220,a.x));
  }
 }else if(k==='thrower'){
  a.acting=!!a.throwing||Math.abs(playerX-a.x)<360;
  if(!a.acting){a.clock=(a.clock||0)+dt;a.x=a.home+52*Math.sin(a.clock*.85);a.face=a.x>=prev?1:-1}
 }
 a.phase+=Math.abs(a.x-prev)/16;
 const gap=playerX-a.x;
 if(k==='thrower'){
  if(!a.throwing&&Math.abs(gap)<360&&time>=a.fired){
   a.throwing={start:time,dir:Math.sign(gap)||-1,released:false};a.fired=time+2.6
  }
  if(a.throwing){
   const t=a.throwing,age=time-t.start;
   if(age>=.48&&!t.released){
    t.released=true;
    shots.push({owner:a,x:a.x+t.dir*(level>=1?size.red*.43:releaseReach),startH:level>=1?size.red*.73:releaseHeight,h:level>=1?size.red*.73:releaseHeight,age:0,v:t.dir*215,life:2.4})
   }
   if(age>=.95)a.throwing=null
  }
 }
 if(Math.abs(gap)<22&&(k==='red'||k==='photo')){
 const duck=action==='slide';
 if(duck)a.hit=true;
 if(altitude<(k==='red'?size.red-5:55)&&!duck&&!a.hit){hurt(a);a.hit=true}
 }else if(Math.abs(gap)>30)a.hit=false;
 if(state!=='play')return;
 }
 for(const s of shots){
  if(s.reflected){
   const dx=s.owner.x-s.x;
   if(Math.abs(dx)<=12+300*dt){
    if(level===1){
     s.owner.salute??={at:time,face:Math.sign(playerX-s.owner.x)||-1};s.owner.throwing=null;
    }else if(!s.owner.fall){
     s.owner.fall={at:time,dir:Math.sign(dx)||Math.sign(s.v),impact:s.x,face:-Math.sign(s.v)};
     tone(185)
    }
    s.life=0
   }else{s.v=Math.sign(dx)*300;s.x+=s.v*dt}
   continue
  }
  const previousX=s.x;
  s.age+=dt;s.x+=s.v*dt;s.life-=dt;
  s.h=flightHeight+(s.startH-flightHeight)*Math.max(0,1-s.age/.24);
  if(s.life<=0)continue;
  const contactX=playerX+facing*bowlReach;
  if(action==='parry'&&!flipDuration&&facing===-Math.sign(s.v)&&Math.abs(s.h-altitude-bowlHeight)<12&&
     Math.min(previousX,s.x)-9<=contactX&&Math.max(previousX,s.x)+9>=contactX){
   if(rice>0||bowls.length<streetRiceTotal){catchStarted=time;remaining=Math.max(remaining,.36)}
   s.x=contactX;s.reflected=true;if(level===2)s.spark={x:contactX,h:s.h,at:time};s.v=-s.v;
   bottleParry.currentTime=0;
   bottleParry.play().catch(()=>{});
   message(()=>tr('Дзинь!',"Ding!"))
  }else if(auraRemaining>0&&Math.abs(s.x-playerX)<=44&&s.h>=altitude-8&&s.h<=altitude+size.idle+8){
   s.life=0;tone(295)
  }else if(Math.abs(s.x-playerX)<=22&&altitude<=s.h&&altitude+(action==='slide'?58:112)>=s.h){
   hurt(null,s);s.life=0
  }
 }
 shots=shots.filter(s=>s.life>0);
 if(state!=='play')return;
 if(!gatePreview&&playerX>=endX){state='leaving';held.clear();facing=1;moving=true;action='run';flipDuration=0}
 else if(pursuer)updateChase(dt)
}
function playGateStory(){
 clearAura();
 held.clear();
 state='story';
 $('card').hidden=true;
 playStoryIntro(()=>{
  if(!devMode)checkpoint={level:2,rice};
  begin(2,true)
 },null,gateBeats,tr('На арену',"Enter the arena"),tr('Последний вызов на рейс в Дели',"Final Call for Delhi"))
}
function previewGateStory(){
 begin(2,true);
 playGateStory()
}
function leaveStreet(dt){
 if(pursuer)movePetrov(pursuer,dt,138,playerX-76);
 updateMala(dt);time+=dt;playerX+=speed*dt;walkDistance+=speed*dt;
 vertical-=gravity*dt;altitude=Math.max(0,altitude+vertical*dt);onFloor=altitude===0;
 if(playerX-camera<width+65)return;
 if(level<levels.length-1){
  saveCheckpoint(level+1,rice);
  enterLevel(level+1)
 }else playGateStory()
}

// Interior of the horizontal bottle in monk-drink.png (168 × 225), excluding fingers.
const handBottle=new Path2D('M126 37H131V36H134V35H139V36H144V37H148V38H157V44H155V46H144V41H137V42H135V44H132V41H130V40H126Z');
function drawSip(height){
 const width=Math.round(height*art.drink.width/art.drink.height);
 ctx.save();
 ctx.translate(Math.round(-width/2),-height);
 ctx.scale(width/art.drink.width,height/art.drink.height);
 ctx.clip(handBottle);
 rect(125,34,34,14,'#a7bac8');
 rect(125,40,34,7,'#758ca3');
 const end=126+Math.round(31*waterFill());
 rect(126,35,end-126,12,'#349ddf');
 rect(126,41,end-126,6,'#236eb6');
 if(end>126)rect(end-2,35,2,12,'#80eaff');
 rect(132,36,6,2,'#ecfbff');
 rect(146,37,2,7,'#e1faff');
 rect(153,38,2,4,'#e1faff');
 ctx.restore()
}
function character(k,x,bottom,height,flip,phase,walking,rotation=0){
 ctx.save();ctx.translate(Math.round(x),Math.round(bottom));if(rotation){ctx.translate(0,-height/2);ctx.rotate(rotation);ctx.translate(0,height/2)}if(flip)ctx.scale(-1,1);
 const sheet=cycles[k];
 if(sheet&&walking){const sw=sheet.width/4,sh=sheet.height,w=Math.round(height*sw/sh),f=Math.floor(phase)%4;
 ctx.drawImage(sheet,f*sw,0,sw,sh,-w/2,-height,w,height)}
 else sprite(k,0,0,height);
 if(k==='drink')drawSip(height);
 ctx.restore()
}
function render(){
 animateBottle();
 ctx.imageSmoothingEnabled=false;
 if(knockout?.petrov){
  drawCaptureScene();
  return
 }
 scenery();
 if(state==='intro'||state==='loading'){sprite('run',width*.72,ground,128);return}
 drawPuddles();drawRice();

 for(const a of actors){const k=a.kind;let x=a.x-camera;
 if(knockout?.guest===a)x+=knockout.facing*32*Math.min(1,knockout.elapsed/.85);if(x< -220||x>width+180)continue;
 if(k==='photo'){rect(x-16,ground-82,32,25,'#232338');rect(x-5,ground-77,12,12,'#b3c3cf');line(x,ground-57,x-15,ground,'#262131',3);line(x,ground-57,x+15,ground,'#262131',3);continue}

 let attacking=a.acting;
 let flip=a.face>0;
 if(attacking)flip=playerX>a.x;
 const skin=a.skin?k+a.skin:k;
 if(level===2&&k==='thrower'){
  const age=a.throwing?time-a.throwing.start:0;
  const dir=a.throwing?.dir??(attacking?Math.sign(playerX-a.x):a.face);
  if(a.fall)drawZappedGuard(ctx,cycles['guard-zap'],x,ground,size.red,a.fall.face,time-a.fall.at);
  else character(attacking?'guard-fire':'guard-walk',x,ground,size.red,dir>0,
   attacking?patrolFrame(age):a.phase,true);
  continue
 }
 if(level===1&&k==='thrower'){
  const dir=a.throwing?.dir??(attacking?Math.sign(playerX-a.x):a.face);
  const elapsed=a.throwing?time-a.throwing.start:0;
  if(a.salute){
   const frame=saluteFrame(time-a.salute.at);
   character('patrol-salute',x,ground,size.red,a.salute.face>0,frame,true);
   if(frame===3)drawPass(ctx,x,ground-size.red-6)
  } else if(!attacking)character('patrol-walk',x,ground,size.red,dir>0,a.phase,true);
  else character('patrol',x,ground,size.red,dir>0,patrolFrame(elapsed),true);
  continue
 }
 if(a.fall){
  const age=time-a.fall.at;
  const frame=Math.min(3,Math.floor(age/.19));
  const fallSheet='fall'+(a.skin||'');
  character(fallSheet,x,ground,size[k],a.fall.dir<0,frame,true);
  if(age<.4){
   for(let i=0;i<7;i++){
    const sx=a.fall.impact-camera+Math.cos(i*2.4)*age*96;
    const sy=ground-flightHeight-Math.abs(Math.sin(i*2.4))*age*115+age*age*300;
    rect(sx,sy,4,3,i%2?'#e1b65e':'#955526')
   }
  }
 }else if(a.throwing){
  const age=time-a.throwing.start;
  const frame=age<.20?0:age<.48?1:age<.68?2:3;
  character('throw'+(a.skin||''),x,ground,size[k],a.throwing.dir>0,frame,true)
 }else character(skin,x,ground,size[k],flip,a.phase,!attacking)
 }
 for(const s of shots){if(s.spark)drawBowlSpark(ctx,s.spark.x-camera,ground-s.spark.h,time-s.spark.at);ctx.save();ctx.translate(s.x-camera,ground-s.h);if(level===2){drawShock(ctx,s.v,time);ctx.restore();continue}if(level===1){drawBaton(ctx,time*8*Math.sign(s.v));ctx.restore();continue}ctx.rotate(time*6);rect(-4,-5,9,16,'#633311');rect(-2,-12,4,8,'#84491f');rect(-2,-14,5,3,'#c5a356');rect(-4,1,9,6,'#f3d9a1');ctx.restore()}
 if(pursuer&&!knockout)drawChase();
 if(knockout){drawKnockout();return}
 const usingMala=auraRemaining>0||malaReturnRemaining>0;
 const pose=usingMala?'mala':action==='run'?(!onFloor?'jump':moving?'run':'idle'):action;
 const auraAge=auraDuration-auraRemaining;
 const rise=Math.min(1,auraAge/.45,auraRemaining/.5);
 const lift=rise*rise*(3-2*rise)*(10+2.5*Math.sin(auraAge*2*Math.PI/1.5));
 const monkX=playerX-camera,monkFeet=ground-altitude-lift;
 if(lift>0&&onFloor){
  ctx.beginPath();ctx.ellipse(monkX,ground-1,18-lift*.22,2.5,0,0,Math.PI*2);
  ctx.fillStyle='rgba(25,18,30,'+(.34*rise)+')';ctx.fill()
 }
 if(level===2&&splash&&time-splash.at<stumbleDuration){
  drawStumble(ctx,art,monkX,monkFeet,splash.dir,time-splash.at)
 }else if(!(gatePreview&&gateHeld())&&(state==='leaving'||action==='drink'||auraRemaining>0||!inv||Math.floor(inv*12)%2===0)){
  if(usingMala){
   const stride=onFloor&&moving?2*(1-rise)*Math.abs(Math.sin(walkDistance/9)):0;
   const elapsed=auraAge*(malaDrawDuration+auraDuration)/auraDuration+(malaReturnRemaining>0 ? malaReturnDuration-malaReturnRemaining : 0);
   const frame=Math.min(121,Math.floor(elapsed*20)), scale=size.mala/216;
   ctx.save();ctx.translate(Math.round(monkX),Math.round(monkFeet-stride));
   ctx.scale(facing*scale,scale);
   ctx.drawImage(art.malaAura,(frame%12)*176,Math.floor(frame/12)*240,176,240,-88,-230,176,240);
   ctx.restore();
  }else if(flipDuration){
   const frame=Math.min(3,Math.floor(4*flipElapsed/flipDuration));
   character('flip',monkX,monkFeet,size.jump,flipDirection<0,frame,true)
  }else character(pose,monkX,monkFeet,size[pose],facing<0,walkDistance/15,pose==='run'&&moving)
 }
 if(auraRemaining>0){
  const y=Math.max(12,monkFeet-size.mala-29);
  rect(monkX-14,y,28,21,'#142d44');
  ctx.fillStyle='#b9f4ff';ctx.font='bold 17px system-ui';ctx.textAlign='center';
  ctx.fillText(Math.ceil(auraRemaining),monkX,y+16)
 }
 drawFlyingGrains();
 let near=actors.find(a=>!a.hit&&Math.abs(a.x-playerX)<160&&cues[a.kind]);
 let glassWarning=shots.some(s=>!s.reflected&&Math.abs(s.x-playerX)<170&&(playerX-s.x)*s.v>0);
 let caption=noticeTime>0?notice():glassWarning?(level===2?tr('Разряд!',"Shock!"):level===1?tr('Дубинка! Чаша Z',"Baton! Bowl Z"):cues.glass):near?cues[near.kind]:'';
 if(caption){
  const y=gatePreview?7:42;
  ctx.font='bold 16px system-ui';
  const w=Math.min(width-24,ctx.measureText(caption).width);
  rect(width/2-w/2-12,y,w+24,29,'#251a32');
  ctx.fillStyle='#ffdb9d';ctx.textAlign='center';ctx.fillText(caption,width/2,y+20,width-24)
 }
 if(!gatePreview)rect(0,0,width*playerX/endX,3,'#ffc980')
}
let victory;
function previewGateVictory(waitForSound=false){
 begin(2,true);
 startGateFinal();
 time=12;
 gateFinal.left=0;
 updateGateMeter(true);
 gatePose('dizzy',59);
 gateFinal.at=time-1.45;
 gateOfficer=gateMargin;
 playerX=Math.min(355,Math.round(width*.65));
 camera=gateCamera();
 facing=-1;
 noticeTime=0;
 render();
 showGateVictory(waitForSound)
}
function showGateVictory(preview=false){
 state='victory';
 held.clear();
 clearAura();
 if(!victory){
  victory=victoryPlayer({
   dialog:$('victory'),
   assets:{face:cycles['monk-bars'],walk:petrovImages.walk},
   song:finaleSong,
   finish:()=>{
    state='win';
    openMainMenu()
   }
  })
 }
 if(preview)victory.preview();
 else victory.play()
}
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);
 last=now;
 if(state==='play')update(dt);
 else if(state==='leaving')leaveStreet(dt);
 else if(state==='knockout')updateKnockout(dt);
 if(state==='parade')updateGateDefeat(dt);
 else if(state!=='victory')render();
 requestAnimationFrame(frame)
}
function loadSprite(target,key,file){
 return new Promise((resolve,reject)=>{
  const image=new Image();
  image.onload=()=>{target[key]=image;resolve()};
  image.onerror=()=>reject(new Error(file));
  image.src='art/'+file+'.png';
 })
}
function showInstructions(){
 $('title').textContent=levels[level];
 $('location').textContent=levels[level];
 $('go').disabled=false;$('go').textContent=checkpoint.level?tr('Продолжить',"Resume"):tr('Начать игру',"Start game");
 $('desc').replaceChildren($(tr('help-ru','help-en')).content.cloneNode(true));
 $('riceGoal').textContent=ricePerCharge;
 $('auraSeconds').textContent=auraDuration;
 hud();
}
const walkKeys=['throw','throw1','throw2','fall','fall1','fall2','guard-walk','guard-fire','guard-zap','monk-shock','monk-bars','monk-baggage','patrol','patrol-walk','patrol-salute','flip','run','red','red1','red2','red3','red4','thrower','thrower1','thrower2'];
Promise.all([
 ...Object.keys(petrovClips).map(key=>loadSprite(petrovImages,key,'petrov-'+key+'-cycle')),
 ...Object.entries(files).map(([key,file])=>loadSprite(art,key,file)),
 ...walkKeys.map(key=>loadSprite(cycles,key,key+'-cycle'))
]).then(()=>{
 state='intro';
 level=checkpoint.level;
 showInstructions();
 opening.dispatchEvent(new Event("gameready"));
 if(devMode&&new URLSearchParams(location.search).get('scene')==='victory'){
  $('opening').close();
  previewGateVictory(true)
 }else if(devMode&&new URLSearchParams(location.search).get('scene')==='defeat'){
  $('opening').close();
  // A direct link needs one user gesture before the browser permits music.
  $('paradeStart').hidden=false;
  $('paradeSkip').hidden=true;
  paradeDialog.showModal()
 }else if(devMode&&new URLSearchParams(location.search).get('scene')==='B17'){
  $('opening').close();
  previewGateStory()
 }else if(devMode&&new URLSearchParams(location.search).get('arena')==='B17'){
  $('opening').close();
  begin(2,true);
  if(new URLSearchParams(location.search).get('phase')==='2')startGateFinal(true)
 }
 requestAnimationFrame(frame)
}).catch(error=>{$('desc').textContent=tr('Не удалось загрузить спрайт ',"Could not load sprite ")+error.message+tr('. Проверьте папку art.',". Check the art folder.")});


const fullButton=$('full');
fullButton.hidden=!document.fullscreenEnabled;
fullButton.onclick=()=>{const pending=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();pending.catch(()=>message(()=>tr('Полный экран недоступен',"Full screen unavailable")))};
function refreshFullScreen(){ fullButton.textContent=document.fullscreenElement?tr('Выйти из полного экрана',"Exit full screen"):tr('На весь экран',"Full screen") }
document.addEventListener("fullscreenchange",refreshFullScreen);

gameLanguage.bind(()=>{
 refreshFullScreen();
 applyVolume();
 if(state==='intro')showInstructions();
 if(state==='pause'){
  showPause();
  $('location').textContent=gatePreview?gateTitle():levels[level];
  if(gatePreview)updateGateMeter(true);
  hud();
 }
});






if(devMode){
 const bar=document.createElement('div');
 bar.setAttribute('role','group');
 gameLanguage.bind(()=>bar.setAttribute("aria-label",tr('Режим разработчика',"Developer mode")));
 bar.style.cssText='display:flex;align-items:center;gap:6px;flex-wrap:wrap';
 const devTitle=document.createTextNode("");
 bar.append(devTitle);
 gameLanguage.bind(()=>{devTitle.data=tr('Тест уровней',"Level testing")});
 document.querySelector('main').prepend(bar);
 for(const index of levels.keys()){
  const button=document.createElement('button');
  gameLanguage.bind(()=>{button.textContent=levels[index]});
  button.onclick=()=>{
   if(state==='loading')return;
   audioStart();
   saveCheckpoint(index,0);
   enterLevel(index);button.blur();
  };
  bar.append(button);
 }
 const toggle=document.createElement('button');
 function showInvincibility(){
  toggle.textContent=tr('Неуязвимость: ',"Invincibility: ")+(devInvincible?tr('вкл',"on"):tr('выкл',"off"));
  toggle.setAttribute('aria-pressed',String(devInvincible));
 }
 toggle.onclick=()=>{devInvincible=!devInvincible;showInvincibility();toggle.blur()};
 gameLanguage.bind(showInvincibility);bar.append(toggle);
 const gateStoryButton=document.createElement('button');
 gameLanguage.bind(()=>{gateStoryButton.textContent=tr('Сцена B17',"B17 scene")});
 gateStoryButton.onclick=()=>{
  if(state==='loading')return;
  gateStoryButton.blur();
  previewGateStory()
 };
 bar.append(gateStoryButton);
 const gateButton=document.createElement('button');
 gameLanguage.bind(()=>{gateButton.textContent=tr('Арена B17',"B17 arena")});
 gateButton.onclick=()=>{
  if(state==='loading')return;
  begin(2,true);
  gateButton.blur()
 };
 bar.append(gateButton);
 const rushButton=document.createElement('button');
 gameLanguage.bind(()=>{rushButton.textContent=tr('Рывки Петрова',"Petrov’s Charges")});
 rushButton.onclick=()=>{
  if(state==='loading')return;
  audioStart();
  begin(2,true);
  startGateFinal(true);
  rushButton.blur()
 };
 bar.append(rushButton);
 const defeatButton=document.createElement('button');
 gameLanguage.bind(()=>{defeatButton.textContent=tr('Поражение B17',"B17 defeat")});
 defeatButton.onclick=()=>{
  if(state==='loading')return;
  audioStart();
  previewGateDefeat()
 };
 bar.append(defeatButton);
 const victoryButton=document.createElement('button');
 gameLanguage.bind(()=>{victoryButton.textContent=tr('Победа B17',"B17 victory")});
 victoryButton.onclick=()=>{
  if(state==='loading')return;
  previewGateVictory()
 };
 bar.append(victoryButton);
 const capturePreview=document.createElement('button');
 gameLanguage.bind(()=>{capturePreview.textContent=tr('Догнал Петров',"Caught by Petrov")});
 capturePreview.onclick=()=>{
  if(state==='loading')return;
  begin(2);
  playerX=161;
  pursuer.x=81;
  catchMonk();
  capturePreview.blur()
 };
 bar.append(capturePreview);
 const preview=document.createElement('button');
 gameLanguage.bind(()=>{preview.textContent=tr('Падение в лужу',"Puddle fall")});
 preview.onclick=()=>{
  if(state==='loading')return;
  begin(level===1?1:0);
  const puddle=puddles[0];
  playerX=puddle.x+5;
  camera=Math.max(0,playerX-width*.42);
  hp=0;hud();
  splash={x:playerX,at:time,contact:puddle,dir:facing};
  knockout={elapsed:0,facing,puddle};state='knockout';
  preview.blur()
 };
 bar.append(preview);
 const luggagePreview=document.createElement('button');
 gameLanguage.bind(()=>{luggagePreview.textContent=tr('Унесло багажом',"Carried off by luggage")});
 luggagePreview.onclick=()=>{
  if(state==='loading')return;
  begin(2);
  const belt=belts[0];
  moveBags(belt,0);
  playerX=belt.group[1].x;altitude=beltHeight;camera=Math.max(0,playerX-width*.42);
  hp=0;hud();
  startBaggageKnockout(belt);
  luggagePreview.blur()
 };
 bar.append(luggagePreview);
}
