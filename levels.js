'use strict';
// Handcrafted level layouts (~45-60 s each, classic flat-road pacing).
// Physics reference: run speed 184 px/s, single jump ~196 px (apex 148),
// double-jump flip ~270-340 px (apex 198), slide ~216 px (dodges `red`).
const buildCourse=(()=>{
 function makeBuilder(levelIndex){
  const actors=[],puddles=[],belts=[],bowls=[];
  let throwerVariant=0,guestVariant=levelIndex;
  function actor(kind,x){
   actors.push({
    kind,
    skin:kind==='thrower'?throwerVariant++%3:guestVariant++%5,
    home:x,x,phase:actors.length,face:1,fired:0,hit:false
   });
  }
  function puddle(x,w){puddles.push({x,w})}
  function rice(x,h){bowls.push({x,h})}
  function row(x,step,h,count){
   for(let i=0;i<count;i++)rice(x+i*step,h);
  }
  function arc(cx,span,sideH,peakH){
   rice(cx-span,sideH);
   rice(cx,peakH);
   rice(cx+span,sideH);
  }
  function belt(coverLeft,{totalWidth=160,count=3,gap=180,stage=0,speed}={}){
   // Align to the outer left edge of the left metal housing (left - 32).
   const start=coverLeft+(beltCoverWidth-beltCoverInset)+115;
   const group=terminalBags(start,totalWidth,count,gap);
   const unit=terminalBelt(group,stage,gap,speed);
   puddles.push(...group);
   belts.push(unit);
   return unit.right-beltCoverInset+beltCoverWidth;
  }
  return {actor,puddle,rice,row,arc,belt,done:endX=>({actors,puddles,belts,bowls,endX})};
 }

 // Level 0: Улица Бебеля / Bebel Street (~7400 px, 13 enemies, 18 rice)
 function bebelStreet(){
  const b=makeBuilder(0);
  // 1. Safe intro: first jump, first hugger, first bottle parry.
  b.row(180,45,42,3);
  b.puddle(410,110); b.rice(465,140);
  b.actor('red',710);
  b.puddle(1020,115);
  b.actor('thrower',1280);

  // 2. Three-beat puddle rhythm.
  b.puddle(1540,115); b.rice(1598,136);
  b.puddle(1775,125); b.rice(1838,148);
  b.puddle(2020,135); b.rice(2088,156);
  b.actor('red',2380);

  // 3. First wide puddle (double-jump flip) + follow-up.
  b.puddle(2680,215); b.arc(2788,54,166,214);
  b.actor('thrower',3140);
  b.actor('red',3460);

  // 4. First combinations: puddle + thrower, then hugger + thrower.
  b.puddle(3820,130);
  b.actor('thrower',4130);
  b.actor('red',4520); b.rice(4520,196);
  b.actor('thrower',4770);

  // 5. Brief breather, then staggered double thrower.
  b.row(5060,50,42,2);
  b.actor('thrower',5280);
  b.actor('thrower',5450);
  b.puddle(5740,145);

  // 6. Finale gauntlet: twin huggers, wide flip, last thrower.
  b.actor('red',6050);
  b.actor('red',6250); b.rice(6150,220);
  b.puddle(6520,225); b.arc(6632,54,170,218);
  b.actor('thrower',6960);
  b.rice(7160,235);
  return b.done(7400);
 }

 // Level 1: Красная площадь / Red Square (~8900 px, 16 enemies, 20 rice)
 function redSquare(){
  const b=makeBuilder(1);
  // 1. Opening patrolman + puddle + hugger.
  b.row(175,45,42,3);
  b.actor('thrower',430);
  b.puddle(690,135); b.rice(758,146);
  b.actor('red',950);

  // 2. Four-beat puddle run into a patrolman.
  b.puddle(1220,125); b.rice(1282,140);
  b.puddle(1450,145); b.rice(1522,152);
  b.puddle(1700,130); b.rice(1765,142);
  b.puddle(1935,150); b.rice(2010,158);
  b.actor('thrower',2320);

  // 3. Patrol & hugger ambush, then wide flip into a chaser.
  b.actor('red',2680); b.rice(2680,196);
  b.actor('thrower',2920);
  b.puddle(3190,225); b.arc(3302,54,170,218);
  b.actor('red',3620);

  // 4. Twin patrol checkpoint after a hop + breather.
  b.puddle(3980,140);
  b.actor('thrower',4280);
  b.actor('thrower',4440);
  b.row(4720,50,42,2);

  // 5. Twin wide puddles with a narrow dry island.
  b.puddle(5020,230); b.rice(5135,222);
  b.puddle(5395,235); b.rice(5512,225);
  b.actor('thrower',5890);
  b.actor('red',6150);

  // 6. Square rush: twin huggers + double hop + guard.
  b.actor('red',6420);
  b.actor('red',6610); b.rice(6515,215);
  b.puddle(6890,145); b.rice(6962,150);
  b.puddle(7140,155);
  b.actor('thrower',7420);

  // 7. Finale: hugger + twin staggered patrolmen + final flip.
  b.actor('red',7720);
  b.actor('thrower',7950);
  b.actor('thrower',8120); b.rice(8035,232);
  b.puddle(8380,220); b.rice(8490,220);
  return b.done(8900);
 }

 // Level 2: Аэропорт Шереметьево / Sheremetyevo Airport (~8990 px, 9 enemies, 6 varied belts, 20 rice)
 // Every `red` stays >= 240 px from adjacent belt covers (patrol clamp is home ± 220).
 function sheremetyevo(){
  const b=makeBuilder(2);
  b.row(130,40,42,3);

  // 1. Standard warm-up belt.
  let edge=b.belt(260,{totalWidth:154,count:3,gap:180,stage:0,speed:-54});
  b.rice(Math.round((260+edge)/2),155);

  // Zone 1: lone guard.
  b.rice(edge+150,42);
  b.actor('thrower',edge+320);
  b.rice(edge+450,42);

  // 2. Quick 2-bag sprint belt.
  let start=edge+550;
  edge=b.belt(start,{totalWidth:110,count:2,gap:185,stage:1,speed:-65});
  b.rice(Math.round((start+edge)/2),155);

  // Zone 2: hugger corridor.
  const huggerX=edge+270;
  b.actor('red',huggerX);
  b.arc(huggerX,50,175,210);

  // 3. Tight 3-bag conveyor.
  start=edge+540;
  edge=b.belt(start,{totalWidth:168,count:3,gap:152,stage:2,speed:-74});
  b.rice(start+250,155);
  b.rice(start+520,155);

  // Zone 3: short breather sprint straight onto the next belt.
  b.rice(edge+150,42);

  // 4. Fast 2-bag sprint.
  start=edge+300;
  edge=b.belt(start,{totalWidth:112,count:2,gap:175,stage:3,speed:-82});

  // Zone 4: hugger + guard combo.
  b.actor('red',edge+260); b.rice(edge+260,200);
  b.actor('thrower',edge+540);

  // 5. Long 4-bag express belt.
  start=edge+770;
  edge=b.belt(start,{totalWidth:216,count:4,gap:168,stage:3,speed:-84});
  b.rice(start+330,155);
  b.rice(start+520,155);
  b.rice(start+710,155);

  // Zone 5: twin staggered guards.
  b.rice(edge+160,42);
  b.actor('thrower',edge+340);
  b.actor('thrower',edge+510);

  // 6. Final tight rush belt.
  start=edge+760;
  edge=b.belt(start,{totalWidth:174,count:3,gap:148,stage:4,speed:-92});
  b.rice(Math.round((start+edge)/2),160);

  // Zone 6: final dash to Gate B17 (twin huggers + last guard).
  b.actor('red',edge+255);
  b.actor('red',edge+455);
  b.actor('thrower',edge+730);
  b.rice(edge+910,215);
  return b.done(edge+1120);
 }

 const builders=[bebelStreet,redSquare,sheremetyevo];
 return levelIndex=>builders[levelIndex]();
})();
