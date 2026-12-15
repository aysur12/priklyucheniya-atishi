// Pixel cels for the B17 epilogue. Local origin is the centre of the cap.
const paradeArt=(()=>{
  const ink='#170f1b',deep='#22232a',shade='#303938',dark='#494d3b',olive='#686e48',
    sun='#99a260',gold='#ffd07c',edge='#c9be74',leather='#33252a',steel='#626070';
  const skins=[
    ['#713139','#bc6040','#f1985c','#ffca87'],
    ['#703334','#b96047','#e88d60','#ffbf86'],
    ['#633035','#9b4c39','#ce7950','#f3ac6f'],
    ['#703938','#be664e','#f59e70','#ffcc94']
  ];
  const surface=(width,height)=>{
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    return canvas.getContext('2d')
  };
  // Integer scanlines keep the small outlines and the cloth pattern sharp on close-ups.
  function cel(){
    const c=surface(128,208);
    c.translate(64,0);
    c.imageSmoothingEnabled=false;
    function rect(color,x,y,w=1,h=1){c.fillStyle=color;c.fillRect(x,y,w,h)}
    function line(color,...p){
      c.fillStyle=color;
      for(let i=2;i<p.length;i+=2){
        const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y,n=Math.max(Math.abs(dx),Math.abs(dy),1);
        for(let j=0;j<=n;j++)c.fillRect(Math.round(x+j*dx/n),Math.round(y+j*dy/n),1,1)
      }
    }
    function poly(color,...p){
      const ys=p.filter((_,i)=>i%2),bottom=Math.max(...ys);
      c.fillStyle=color;
      for(let y=Math.min(...ys);y<bottom;y++){
        const xs=[];
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
          const a=p[j+1],b=p[i+1];
          if((a>y)!==(b>y))xs.push(Math.round(p[j]+(y-a)*(p[i]-p[j])/(b-a)))
        }
        xs.sort((a,b)=>a-b);
        for(let i=0;i<xs.length;i+=2)c.fillRect(xs[i],y,xs[i+1]-xs[i]+1,1)
      }
      line(color,...p,p[0],p[1])
    }
    function flecks(x,y,w,h,seed){
      c.save();c.globalCompositeOperation='source-atop';
      const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
      for(let i=0;i<w*h/16;i++){
        const a=x+rand(w),b=y+rand(h);
        const color=['#1b2025a0','#b3ac6190','#24282582','#d6c07a58','#131b1c7d'][rand(5)];
        rect(color,a,b,1+rand(4),1+rand(2));rect(color,a+rand(3)-1,b+1,1+rand(3),1+rand(2))
      }
      c.restore()
    }
    return {c,rect,poly,line,flecks}
  }
  function torso(v){
    const {c,rect:r,poly:p,line:l,flecks}=cel();
    const [rust,mid,skin,lit]=skins[v];
    // Silhouette, pockets and folds, lit from upper left.
    p(ink,-10,41,10,41,12,46,30,51,35,55,49,78,49,85,40,90,25,90,24,102,28,112,26,116,-26,116,-27,108,-24,96,-26,91,-33,99,-41,99,-52,84,-52,78,-35,54,-31,51,-13,46);
    p(shade,-9,45,11,45,30,53,33,56,47,78,47,83,40,87,23,87,21,99,25,113,-25,113,-22,96,-24,84,-32,96,-38,97,-50,82,-34,56,-31,53);
    p(olive,-23,54,-13,49,0,55,14,49,26,54,23,66,21,77,18,91,-21,94,-19,75);
    p(dark,0,62,18,53,27,57,20,69,21,86,8,90,18,93,-10,93,0,80);
    p(sun,-28,53,-15,49,-7,54,-2,64,-18,61,-22,75);
    p(olive,-49,80,-34,56,-28,54,-25,65,-32,74,-29,75,-37,79,-33,88,-40,91);
    p(sun,-49,80,-35,57,-31,56,-37,68,-35,69,-44,74);
    p(deep,-40,82,-30,83,-25,67,-22,84,-33,95);
    p(dark,31,55,45,78,36,82,27,73,25,63);
    p(olive,29,55,34,59,39,71,34,68);
    l(deep,-36,65,-30,65,-27,67);l(ink,-46,83,-40,84,-36,88);
    for(const x of [-19,4]){
      r(shade,x-1,65,16,15);r(x<0?olive:dark,x,65,13,13);
      r(deep,x,68,14,2);r(x<0?sun:olive,x,64,14,4);
      r(sun,x,64,13);r(deep,x+6,66,2,2);
      l(olive,x+2,76,x+2,71,x+6,71)
    }
    p(shade,-21,82,-2,86,-16,88,-7,92,-20,90);
    p(deep,19,80,7,87,20,84,12,90,22,89);
    p(olive,-20,102,16,102,21,109,13,108,21,112,-23,112);
    l(shade,-18,106,-3,109,1,104,4,112);
    flecks(-50,48,100,66,921+v*75);
    l(edge,-50,80,-34,55,-16,49);
    l(ink,-31,55,-15,50);l(sun,-30,54,-15,49);
    l(deep,31,55,14,49);
    p(ink,-13,46,-7,41,9,41,14,46,17,56,9,55,0,65,-9,55,-16,58);
    p(rust,-9,41,9,41,6,49,0,55,-8,50);
    p(mid,-7,43,5,45,1,51,-6,48);
    p(sun,-12,45,-1,58,-9,53,-14,55);
    p(dark,12,45,2,59,9,53,14,54);
    l(steel,-1,62,-1,82);l(ink,0,64,0,80);
    for(const y of [65,75,85])r(deep,0,y,2,2);
    // Belt and leather case.
    r(ink,-24,94,49,10);r(leather,-22,95,45,6);r('#946245',-21,95,39);
    r('#bf985e',-5,94,11,9);r(gold,-5,94,11);r(leather,-3,96,7,5);r('#d6a158',1,97,4,2);
    r(ink,13,90,12,16);r(dark,14,91,9,12);r(olive,14,91,8,4);r(deep,14,96,9,2);r(edge,17,95,2,2);
    // Dark diagonal silhouette of the parade prop and its reflected light.
    p(ink,-43,111,-26,91,-22,90,9,59,16,57,35,37,35,33,38,32,40,34,44,30,47,33,23,59,19,67,6,81,-11,94,-20,97,-34,119);
    p(dark,-39,111,-26,95,-23,98,-35,114);
    p(ink,-37,111,-26,98,-25,100,-34,114);
    p('#343139',-25,92,9,59,17,65,-12,93,-20,96);
    l(steel,-24,92,8,61,13,61);l('#b1a99c',-18,86,-11,79);
    l('#777481',-18,90,4,68);l(deep,-17,91,6,68);
    l('#aaa299',20,57,44,32);l(steel,25,55,40,40);
    p(ink,1,76,8,73,16,80,24,82,21,90,13,88,5,83);
    l(steel,5,76,14,83,22,85);l('#48424a',4,78,13,85,21,87);
    p('#51433b',4,65,18,52,22,56,9,70);l('#ad8050',4,65,16,53);
    for(let i=0;i<3;i++)r('#ada8a7',-12+i*4,85-i*4,1,1);
    // Overlapping sleeves and both hands.
    p(ink,43,73,48,78,46,85,41,87,22,80,17,72,23,64);
    p(dark,43,75,46,79,44,84,23,78,21,71,25,66);
    p(olive,42,76,32,75,34,79,25,75,25,67);
    l(sun,26,67,40,75);l(deep,30,71,28,78,27,79);
    p(ink,12,57,17,58,18,61,22,62,25,68,20,76,13,74,5,66,5,63);
    p(mid,12,59,16,60,17,63,21,64,23,68,19,73,13,72,6,65);
    p(skin,12,59,16,61,13,62,20,69,17,72,7,65);
    for(let i=0;i<3;i++){l(rust,8+2*i,64-2*i,13+2*i,69-2*i);l(lit,7+2*i,64-2*i,11+2*i,68-2*i)}
    l(lit,17,63,20,65,21,67);
    p(ink,-48,82,-40,79,-29,88,-24,86,-14,91,-14,97,-19,101,-26,100,-34,95,-39,95);
    p(olive,-46,83,-40,81,-30,88,-34,94,-39,92);
    p(ink,-36,94,-32,86,-28,89,-32,96);
    p(mid,-31,94,-27,87,-23,88,-15,92,-16,97,-21,99,-25,98);
    p(skin,-30,93,-27,88,-23,89,-17,92,-22,97,-27,96);
    for(let i=0;i<3;i++){l(rust,-24-i,91+i*2,-17-i,93+i*2);l(lit,-23-i,90+i*2,-19-i,91+i*2)}
    if(!v)for(let i=0;i<5;i++){
      const x=-32-i,y=85+i*2;r('#642b1f',x,y,4,4);r('#cf6b1c',x+1,y,2,3);r(gold,x+1,y,1,1)
    }
    return c.canvas
  }
  // The parade and the plane window use the same head, before adding the cap.
  function atishaFace(c,sheet,expression){
    c.drawImage(sheet,expression?339:195,3,42,46,-21,1,42,46);
    if(expression===2){
      for(const x of [-9,7]){
        c.fillStyle='#ffb26a';c.fillRect(x-3,24,7,5);
        c.fillStyle='#361c22';c.fillRect(x-2,27,5,1)
      }
    }
  }
  function head(v,expression){
    const {c,rect:r,poly:p,line:l,flecks}=cel();
    if(v===0){
      atishaFace(c,cycles['monk-bars'],expression)
    }else{
      const [rust,mid,skin,lit]=skins[v];
      const jaw=8+v;
      p(ink,-17,14,17,14,17,24,20,24,18,32,15,33,jaw,41,6,46,-6,46,-jaw,41,-15,33,-18,33,-20,24,-17,24);
      p(mid,-16,16,15,16,15,26,18,25,16,31,13,31,9,41,4,44,-6,44,-13,36,-14,30,-17,31,-18,26,-15,27);
      p(skin,-14,19,12,20,11,32,6,39,3,42,-7,42,-12,35);
      p(lit,-14,19,-9,22,-11,30,-7,38,-12,34);
      p(mid,-15,18,14,18,12,24,-1,26,-12,22);
      for(const x of [-11,4]){
        r(leather,x,23,8,2);r('#fff0c8',x,25,8,4);r(ink,x+3,25,3,4);r(rust,x+1,29,6)
      }
      l(rust,1,26,3,32,-2,33);r(lit,-1,30,2,2);
      l(ink,-5,37,5,37);r(mid,-3,39,6);
      if(v===2)p(leather,-7,37,-3,34,3,34,7,37,1,36,-1,36);
    }
    // Shared field cap. Give Atisha's eyebrows and glasses room under the brim.
    if(!v)c.translate(0,-2);
    p(ink,-18,20,-18,9,-14,5,-6,2,8,2,16,6,18,10,18,20,12,19,10,22,-10,22,-14,19);
    p(olive,-16,16,-16,10,-10,6,-5,4,8,4,15,8,16,16);
    p(sun,-16,12,-11,6,6,4,-3,8,-7,13);
    p(shade,11,6,16,10,16,16,9,15);
    flecks(-16,6,32,10,732*(v||1));
    r(deep,-16,15,33,3);r(dark,-13,16,26,2);r(olive,-12,17,20);
    r(leather,-3,9,7,6);r(gold,-1,9,3,5);r('#c24528',-1,10,3,3);
    l(edge,-16,11,-12,7,-4,4,6,4);
    return c.canvas
  }
  // A stride consists of two planted half-cycles. The sole faces the lens at the peak.
  function legs(frame,first=false){
    const {c,rect:r,poly:p,line:l,flecks}=cel();
    const phase=frame/8;
    p(ink,-22,101,21,101,23,123,12,135,0,126,-13,135,-23,125);
    p(shade,-20,103,19,104,19,124,3,121,-13,130,-20,124);
    for(const dir of (phase%2<1?[1,-1]:[-1,1])){
      const u=(phase+(dir>0?1:0))%2;
      const swing=frame!==-1&&u<1;
      const lift=swing?Math.sin(Math.PI*u):0;
      const dz=frame===-1?0:(swing?Math.cos(u*Math.PI):2*u-3)*(first?phase:1);
      const raised=Math.round(37*lift);
      const foot=191-raised-Math.round(dz*16);
      const knee=145-Math.round(21*lift+dz*4);
      const x=12+Math.round(2*lift),b=foot-19;
      c.save();c.scale(dir,1);
      const base=dz>.25?dark:olive;
      p(ink,1,111,22,108,25,118,23,knee-9,26,knee+2,23,knee+8,23,b-6,21,b+3,4,b+3,2,b-2,3,knee+8,1,knee+2,2,knee-5);
      p(shade,3,112,21,110,23,118,21,knee-7,24,knee+2,21,knee+5,21,b-4,19,b+2,6,b+1,4,b-3,6,knee+6,3,knee+1);
      p(base,6,114,19,112,21,119,17,knee-8,20,knee-2,7,knee+1,10,knee-5,6,knee-8);
      p(base,6,knee+5,17,knee+2,18,b-7,15,b-4,18,b-2,7,b-2,10,b-6);
      p(dark,21,117,18,120,18,knee-7,23,knee-5,23,121);
      l(deep,5,knee+1,12,knee-2,21,knee+1);
      l(sun,6,knee-4,13,knee-6,17,knee-5);
      l(deep,5,b-3,14,b-5,19,b-8);
      flecks(5,113,16,Math.max(3,b-115),413);
      l(dir<0?edge:olive,22,116,20,knee-8,23,knee-2);
      p(ink,x-8,b,x+8,b,x+8,foot-11,x+11,foot-5,x+11,foot-1,x+8,foot,x-9,foot,x-9,foot-6,x-7,foot-10);
      r('#3a3235',x-6,b+2,12,10);r(deep,x-3,b+2,8,11);
      for(let j=0;j<3;j++){r(steel,x-3,b+3+j*3,6);r(ink,x-3,b+4+j*3,6)}
      p('#494048',x-7,foot-5,x-3,foot-9,x+5,foot-9,x+9,foot-5,x+9,foot-4,x-7,foot-4);
      r('#958081',x-4,foot-8,6,2);r('#61565e',x-7,foot-3,16);
      if(lift>.35){
        const h=Math.round(lift*12);
        r(ink,x-8,foot-h,17,h+1);r('#413c43',x-6,foot-h+1,13,h-2);
        for(let j=0;j<h-2;j+=3)r(ink,x-6,foot-h+2+j,13);
        r('#867271',x-5,foot-h,9)
      }
      c.restore()
    }
    return c.canvas
  }
  // Paint at the final wide shot's pixel density. Separate cels let the chin,
  // nostrils, hat and sleeves move while the feet remain on the same marks.
  const officerColors={
    k:ink,b:'#322732',d:'#123339',g:'#07523e',m:'#087848',h:'#17a45d',l:'#56c576',
    r:'#d62931',v:'#821f32',a:'#bd681e',y:'#ffcc36',z:'#fff08b',
    s:'#ffe6b1',f:'#ffbd83',p:'#f48658',t:'#b94830',w:'#fffbea',
    u:'#555363',i:'#9994a1',e:'#dac698'
  };
  function officerCel(voice){
    const c=surface(32,36);
    function stamp(x,y,rows){
      rows.forEach((row,j)=>{
        for(let i=0;i<row.length;i++){
          const color=officerColors[row[i]];
          if(color){c.fillStyle=color;c.fillRect(x+i,y+j,1,1)}
        }
      })
    }
    stamp(6,27,[
      '..kkkkkkkkkkkkkkk',
      '..kggmmgdkkhmgrgk',
      '...kmmgdk.kgmmrgk',
      '...kgmgdk.kgmgrdk',
      '...khmgdk..khgrgk',
      '..kkkkkkk..kkkkkk',
      '.kiuuubk..kiuuubk',
      'kuubbbbk.kuubbbbk',
      'kkkkkkkk.kkkkkkkk'
    ]);
    const push=voice===2?1:0;
    stamp(4-push,16,[
      '......kkkkkkkkkkk',
      '....kkmhgddkmhhmyykk',
      '...khhmmykdkmyzaggrk',
      '..klhmmggkmkyagggkmk',
      '.khmmgkggdkgdgggdkggk',
      '.klhmgggdkdggmmmmdgmk',
      'khhmmykgkggmmmmmgdggk',
      'khmmgggkmgmmmmgggdggk',
      'khmmgzkgggmmmmggddgdk',
      'kmmgggkggggggggdggdk',
      'kgggmykgddddgggggddk',
      'kgddddkggggggddddddk',
      '.kkkkkkkkkkkkkkkkkk'
    ]);
    // Cuffs and clenched fists.
    stamp(18-push,17,[
      '.kkkkk',
      'kmyyrgk',
      'khmmggk',
      'kmmgggdk',
      'kgmgggdk',
      '.kdmmgdk',
      '.kmgggdk',
      '.kgrrvdk',
      '.kkkkkkk'
    ]);
    stamp(20-push,25-push,[
      '.kkk..',
      'kfsffk',
      'kpfpfk',
      '.kttk.',
      '..kk..'
    ]);
    stamp(1-push,21-push,[
      '..kkk',
      '.khmgk',
      'kmgdgk',
      'kggdk',
      'krrvk',
      'kkkkk',
      'ksffk',
      'kpptk',
      '.kkk'
    ]);
    const x=4-push;
    // Raised crown, red piping, gold cockade, and a long visor.
    stamp(x,0,[
      '....kkkkkk',
      '...krrrrrrkkk',
      '..krhmmhmmrrrkk...kkk',
      '..khmzmmgggggrrkkkrrk',
      '..kmzyzmgggggggrrrgdk',
      '...kayagmmmmgggggddk',
      '...kzyyyyyyyyaydddk',
      '.kkkkkkkkkkkkzkkk',
      'kiiuuuuuubkfeeebk',
      '.kkkkkkkffffeetpk',
      '....kwsktwwffpkfpk',
      '...kfppffwpffpfspk',
      '.kkfssffpppppfttk',
      'ksfffpfptfffffpk',
      'kffppptbffffppk',
      '.ktttkffffpppk',
      '....kffffpppk',
      '.....kpppttk',
      '......kkkkk'
    ]);
    stamp(x+5,9,voice===1?[
      'k...tkkk',
      'wktkkftp',
      'pfkwkwff'
    ]:[
      'k....kkk',
      'wktkkwfp',
      'pfkwwffp'
    ]);
    if(voice===0){
      stamp(x+4,14,['..tkkk','tkwwwwk','kpppppt'])
    }else if(voice===1){
      stamp(x+4,14,['..tkkk','tkkkkwk','kkvvrkt','ktppptk','.kkkkk'])
    }else{
      stamp(x+3,14,['...kkkk','tkkwwwkk','.kkkkkkkt','.krrrvkkt','.kwwkkpfk','..kppptk','...kkkk'])
    }
    return c.canvas
  }

  const symbols=[
    ['0110','1111','1111','0110','0110','0000','0110','0110'],
    ['011110','100001','101101','101011','101111','100000','011110'],
    ['010010','010010','111111','010010','111111','010010','010010'],
    ['00011','00110','01100','11111','00110','01100','01000'],
    ['11001','11010','00010','00100','01000','01011','10011'],
    ['01110','11011','00011','00110','00100','00000','00100'],
    ['00100','10101','01110','11111','01110','10101','00100']
  ];
  function shout(c,x,y,age,id){
    const glyph=symbols[id%symbols.length];
    const px=age<.17||age>.74||id%3===0?1:2;
    // Alternating arcs keep the rapid bursts legible on a 640-pixel screen.
    const high=id%2===0;
    const left=Math.round(x-5-(high?64:82)*age);
    const top=Math.round(y-4-(high?58:21)*age-(high?13:5)*Math.sin(Math.PI*age));
    c.globalAlpha=Math.min(1,(1-age)*6);
    for(const border of [1,0]){
      c.fillStyle=border?ink:['#ffda36','#fff6da','#ff6242','#ffec80','#ffb43a'][id%5];
      glyph.forEach((bits,row)=>{
        const shear=Math.round((3-row)*Math.sin(id+age*5)*.8);
        for(let i=0;i<bits.length;i++)if(bits[i]==='1'){
          c.fillRect(left+i*px+shear-border,top+row*px-border,px+2*border,px+2*border)
        }
      })
    }
    c.globalAlpha=1
  }
  let officerFrames;
  function officer(c,x,y,height,t){
    if(x>685)return;
    const h=Math.round(y)-Math.round(y-height);
    const w=Math.round(h*32/36);
    x=Math.round(x);y=Math.round(y);
    officerFrames??=[0,1,2].map(officerCel);
    const clock=Math.max(0,t-8.2),interval=.105,beat=Math.floor(clock/interval);
    const voice=[2,2,1,2,1,0,2,1,2,0][beat%10];
    c.fillStyle='#24233e8a';c.beginPath();c.ellipse(x+7,y-1,18,3,-.17,0,Math.PI*2);c.fill();
    c.drawImage(officerFrames[voice],x-Math.floor(w/2),y-h,w,h);
    for(let i=Math.max(0,beat-8);i<=beat;i++){
      const age=(clock-i*interval)/.88;
      if(age<1)shout(c,x-Math.round(14*w/32),y-Math.round(19*h/36),age,i)
    }
  }

  let bodies,faces,paces;
  function prepare(){
    if(bodies)return;
    bodies=[0,1,2,3].map(torso);
    faces=[head(0,0),head(1),head(2),head(3),head(0,1),head(0,2)];
    paces=Array.from({length:17},(_,i)=>legs(i-1));
    for(let i=0;i<8;i++)paces.push(legs(i,true))
  }
  function draw(c,x,y,width,height,v,t,step){
    const cycle=step<0?-1:Math.floor(step*8)%16;
    const bounce=cycle<0?0:Math.round(4*Math.sin(Math.PI*(cycle%8)/8));
    const breath=cycle<0?Math.round(Math.sin(2.6*t+.7*v)):0;
    const dip=v===0&&t>3.74?2:0;
    const face=v||((t>3.7&&t<3.86)||(t>4.7&&t<4.8)?5:t>=3.7?4:0);
    const w=Math.round(width*128/192),h=Math.round(height*208/192);
    const left=Math.round(x-w/2),top=Math.round(y-height);
    const offset=Math.round((breath-bounce)*height/192);
    c.drawImage(paces[step>=0&&step<1?17+cycle:cycle+1],left,top,w,h);
    c.drawImage(bodies[v],left,top+offset,w,h);
    c.drawImage(faces[face],left,top+offset+Math.round(dip*height/192),w,h)
  }
  return {draw,prepare,officer,atishaFace}
})();
