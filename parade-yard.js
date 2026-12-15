// The camera travels in the vertical centre plane. One soldier is 192 world units high.
const paradeYard=(()=>{
  let sky,facade,ground,eagle;
  const focal=580,wallZ=3080;
  function layer(w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    return c.getContext('2d')
  }
  // Mirrored gold relief, with two crowned heads above the wings.
  function makeEagle(){
    const c=layer(43,35);
    const half=[
      '.....................Y',
      '....................YYY',
      '.............Y....Y..Y',
      '............YYY...YYYY',
      '...........Y.Y.Y...GGG',
      '...........GGGGG..YYYY',
      '..........YYYYYYY..G..',
      '.........YGYYKYYGG.G..',
      '...Y.....G...GGYGGG...',
      '..YY..........GYYGG...',
      '.YYGYY.........GYGG..G',
      '.YGGGYYY.......GYG..GG',
      '.GG.YGGGYYY..GGYGG.GGY',
      '.Y.YYG.YGGYYYYYYGGYYYY',
      'YG.YG.YYG.YGGGGGGGYYYY',
      'G.YG.YYG.YYY.YGGGGRRRR',
      '.YG.YG..YYG.YYYYYGRRRR',
      '.G.YG..YYG.YG.GYYGRRYR',
      '..YG..YG..YG.Y.GYGRRYR',
      '..G..YG..YG.YG.YYGRRYY',
      '....YG..YG.YG.GGYGGRRR',
      '...Y...YG.YG.GGYYGGGRR',
      '..YYY....YG..YYY.GGYGG',
      '...YG.......YG...GYGYY',
      '....YG...GGYG..GGGYGYY',
      '.....YYYYYYG..GYGY.GYY',
      '.....G.GG.Y..YYYG.GYYY',
      '......G.....YYG..YYGYY',
      '............G...YG.GYY',
      '...............G...GYG',
      '....................GG'
    ];
    const colors={G:'#c27526',Y:'#ffe072',R:'#b51d2b',K:'#442238'};
    for(const outline of [true,false]){
      for(let y=0;y<half.length;y++)for(let x=0;x<=21;x++){
        const color=colors[half[y][x]];
        if(!color)continue;
        c.fillStyle=outline?'#522b26':color;
        for(const a of [x,42-x]){
          if(outline)c.fillRect(a-1,y+1,3,3);
          else c.fillRect(a,y+2,1,1)
        }
      }
    }
    c.fillStyle='#ffeca6';c.fillRect(20,19,3,2);c.fillRect(19,22,5,1);
    return c.canvas
  }
  function prepare(){
    if(sky)return;
    let seed=414;
    const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
    let c=layer(640,360);
    function box(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
    for(let i=0;i<36;i++){
      const a=i/35;
      box('rgb('+Math.round(47+a*175)+','+Math.round(115+a*104)+','+Math.round(193+a*49)+')',0,i*6,640,6)
    }
    for(let i=0;i<30;i++){
      const x=random(720)-60,y=random(150),w=random(62)+18;
      for(let j=0;j<w;j+=3){
        const h=Math.round((4+random(4))*(Math.sin(j*.16)+2)*Math.sin(j*Math.PI/w));
        box('#d7def0',x+j,y-h,5,h);box('#fff1d2',x+j,y-h,5,Math.round(h*.46))
      }
    }
    sky=c.canvas;
    // Yellow barracks with cornices, recessed windows and a central entrance.
    c=layer(1920,384);
    box('#efb961',0,36,1920,344);
    for(let i=0;i<16000;i++)box(random(2)?'#ffe59845':'#9a493526',random(1920),37+random(340),random(8)+1,random(4)+1);
    for(const y of [41,139,249,351]){
      box('#95503c',0,y,1920,7);box('#c37c45',0,y+7,1920,3);
      box('#fff0bc',0,y-3,1920,5);box('#cb9d77',0,y+1,1920,2)
    }
    box('#51425a',0,27,1920,10);box('#67657a',0,25,1920,5);
    box('#fff0cb',0,33,1920,5);box('#f3bc75',0,36,1920,2);
    function windowBay(x,y,w,h){
      box('#b76a45',x-3,y-3,w+6,h+7);box('#fff0bb',x-3,y-1,w+5,h+2);
      box('#453648',x,y,w,h);box('#284059',x+3,y+4,w-6,h-6);
      box('#557498',x+4,y+6,w-6,h/2|0);
      for(let i=0;i<w-8;i+=3)box('#7fa0b0',x+4+i,y+9+Math.floor((w-i)/2),3,5);
      box('#372e40',x+(w>>1),y+1,3,h-2);box('#b09a87',x+(w>>1),y,1,h);
      for(let j=14;j<h;j+=21){box('#453545',x,y+j,w,3);box('#a2816b',x,y+j,w,1)}
      box('#955137',x-3,y+h+3,w+10,5);box('#ffedbf',x-6,y+h,w+12,4)
    }
    for(let x=0;x<1920;x+=64){
      for(const y of [65,175,273]){
        if(Math.abs(x+32-960)<92&&y===65)continue;
        if(Math.abs(x+32-960)<92&&y===273)continue;
        windowBay(x+17,y,30,y===175?56:52)
      }
    }
    for(let x=0;x<=1920;x+=192){
      box('#c37f52',x-8,43,17,312);box('#ffe39e',x-8,43,12,312);box('#fff3bf',x-8,43,4,312);
      box('#fff3c2',x-12,32,24,12);box('#a37059',x-12,43,24,4);
      box('#584b4d',x+9,37,5,323);box('#a28d7e',x+10,37,2,323)
    }
    box('#66515a',0,359,1920,25);box('#a38172',0,358,1920,5);box('#ffdb98',0,356,1920,3);
    box('#dab287',785,14,350,18);box('#f9d283',785,14,350,12);
    box('#564553',780,10,360,4);box('#ffefc2',780,13,360,4);
    for(let y=0;y<27;y++)box('#c37f49',805+2*y,260+y*4,315-2*y,4);
    for(const x of [883,947,1011]){
      box('#45323b',x-3,274,35,86);box('#67362b',x,278,28,80);
      box('#b06b3d',x+3,282,22,32);box('#392c37',x+4,283,20,30);box('#f1c15a',x+6,324,4,4)
    }
    for(let x=832;x<=1088;x+=256){
      box('#784439',x-3,262,24,102);box('#ffe5a7',x-8,262,19,102);box('#e4aa63',x+4,262,8,102)
    }
    box('#563743',805,251,310,16);box('#ffecb6',805,248,310,6);
    for(let x=810;x<1112;x+=6)box('#2a2936',x,228,2,22);
    box('#342d3b',805,226,310,3);
    for(let j=0;j<4;j++){
      box('#dfc29b',828-6*j,356+7*j,264+12*j,3);box('#776679',828-6*j,359+7*j,264+12*j,4)
    }
    eagle=makeEagle();
    box('#a46a45',892,42,136,97);
    box('#fff0bc',893,41,134,94);
    box('#d7a062',896,44,128,88);
    box('#edbb71',900,48,120,82);
    const light=c.createLinearGradient(0,0,0,384);
    light.addColorStop(0,'#ffecbb22');light.addColorStop(.58,'#b3583620');light.addColorStop(1,'#311d454a');
    box(light,0,0,1920,384);
    facade=c.canvas;
    c=layer(2560,2800);
    c.translate(480,0);
    box('#747785',-480,0,2560,2800);
    for(let y=0;y<2800;y+=96){
      for(let x=-480;x<2080;x+=160){
        box(['#80818b','#7b7f8a','#787a87','#81818c'][random(4)],x,y,160,96);
        box('#646774',x,y,160,1);box('#666a78',x,y,1,96);box('#96949a',x,y+1,160,1)
      }
    }
    for(let i=0;i<65000;i++)box(random(2)?'#aa9f984a':'#45455c42',random(2560)-480,random(2800),1+random(4),1+random(2));
    box('#34375789',-480,0,2560,64);box('#49476765',-480,64,2560,24);
    for(const x of [70,94,550,574,1026,1050,1506,1530]){
      box('#ede3c7',x-1,10,3,2800);
      for(let y=40;y<2800;y+=25)box('#eee6cd',x-6,y,13,2)
    }
    for(let y=110;y<2800;y+=316){
      box('#e9e3ce',-480,y,2560,3);box('#ddd5be',-480,y+10,2560,2);
      for(let x=-434;x<2080;x+=47)box('#e9e1c9',x,y-6,3,17)
    }
    for(let i=0;i<8000;i++)box('#57576d42',random(2560)-480,random(2800),random(4)+1,1);
    ground=c.canvas
  }

  function flag(c,project,t){
    const base=project(-1370,0,480),peak=project(-1370,830,480);
    const x=Math.round(base.x),top=Math.round(peak.y),w=peak.k*305,h=w*.59;
    if(x+w<0||top>360)return;
    const box=(color,a,b,width,height)=>{c.fillStyle=color;c.fillRect(Math.round(a),Math.round(b),Math.max(1,Math.round(width)),Math.round(height))};
    const shadow=project(-842,0,795);
    c.strokeStyle='#28213c70';c.lineWidth=2;
    c.beginPath();c.moveTo(x,base.y);c.lineTo(shadow.x,shadow.y);c.stroke();
    const pole=Math.max(2,Math.round(peak.k*14));
    box('#383149',x-pole/2,top,pole,base.y-top);box('#fff1bc',x-pole/2,top,1,base.y-top);
    box('#3a3042',x-6,base.y-4,14,6);box('#b4b1b2',x-4,base.y-6,10,4);
    box('#463031',x-pole,top-pole,2*pole,2*pole);box('#ffd15a',x-pole,top-pole,2*pole-1,pole);
    const shades=[['#adbad1','#e0e1e2','#fff7db'],['#182b76','#244cae','#426cdc'],['#962038','#d62a39','#fd5340']];
    for(let i=0;i<w;i++){
      const u=i/w,phase=u*10-t*3.1;
      const y=top+4+Math.round((.09+.13*Math.sin(phase))*u*h);
      const light=Math.round(1+.9*Math.cos(phase));
      for(let j=0;j<3;j++)box(shades[j][light],x+pole/2+i,y+Math.round(j*h/3),1,Math.ceil(h/3))
    }
  }

  function draw(c,t,ease,march){
    prepare();paradeArt.prepare();
    c.imageSmoothingEnabled=false;
    const reveal=ease((t-1.85)/2.12);
    const rise=ease((t-4.45)/5.25);
    const travel=Math.max(0,t-march);
    // Dolly back, pause on Atisha, then crane up. The camera never pans sideways.
    const distance=103+108*reveal+2519*rise;
    const pitch=.61*rise*rise;
    const co=Math.cos(pitch),si=Math.sin(pitch);
    const targetH=107+38*reveal-35*rise;
    const progress=travel*96;
    const targetZ=530*rise*rise;
    function project(x,h,z){
      const dz=z-targetZ,dy=h-targetH;
      const k=focal/(distance+dz*co-dy*si);
      return {x:320+x*k,y:180-(dy*co+dz*si)*k,k}
    }
    c.drawImage(sky,0,0);
    // Invert the projection separately for each horizontal strip. Courtyard markings
    // and boots share the same plane, including during the march.
    const edge=project(0,0,wallZ),roof=project(0,864,wallZ);
    for(let j=Math.max(0,Math.floor(roof.y));j<Math.min(360,Math.ceil(edge.y));j++){
      const q=(180-j)/focal;
      const h=targetH+(q*(distance+(wallZ-targetZ)*co)-(wallZ-targetZ)*si)/(co+q*si);
      const w=5760*project(0,h,wallZ).k;
      c.drawImage(facade,0,Math.min(383,Math.max(0,383-Math.floor(h/2.25))),1920,1,320-w*.5,j,w,1)
    }
    const crest=project(0,567,wallZ),crestHeight=Math.round(crest.k*200);
    const crestWidth=Math.round(crestHeight*43/35);
    c.drawImage(eagle,320-Math.floor(crestWidth/2),Math.round(crest.y)-crestHeight,crestWidth,crestHeight);
    for(let j=Math.max(0,Math.floor(edge.y));j<360;j++){
      const q=(180-j)/focal;
      const dz=(targetH*co+q*(distance+targetH*si))/(si-q*co);
      const w=Math.max(642,5120*focal/(distance+dz*co+targetH*si));
      const y=Math.min(2799,Math.max(0,Math.floor((wallZ-targetZ-dz)*.5)));
      c.drawImage(ground,0,y,2560,1,320-w*.5,j,w,1)
    }
    const step=t<march?-1:travel*paradeTempo;
    function rankAt(z){
      const foot=project(0,0,z),head=project(0,192,z);
      const width=192*(head.k+foot.k)*.5;
      const height=foot.y-head.y+width*.1*si;
      return {foot,width,height}
    }
    const soldiers=[];
    for(let row=8;row>=0;row--){
      const z=245*row-progress;
      const {foot,width,height}=rankAt(z);
      if(foot.y<0||foot.y-height>360)continue;
      for(let col=-7;col<=7;col++){
        const wx=col*145+(Math.abs(col)>2?94*Math.sign(col):0);
        const x=320+wx*foot.k;
        if(x+width*.36<0||x-width*.36>640)continue;
        const v=col===0&&row===0?0:1+((col+7)*5+row+(col*col+row)%7)%3;
        soldiers.push([x,foot.y,width,height,v,row]);
        const shade=project(wx+121,0,z+75);
        c.fillStyle='#24274477';
        c.beginPath();c.moveTo(x-width*.125,foot.y);c.lineTo(shade.x-width*.15,shade.y-1);
        c.lineTo(shade.x+width*.08,shade.y-3);c.lineTo(shade.x+width*.17,shade.y);
        c.lineTo(x+width*.095,foot.y+1);c.fill();
        c.fillStyle='#26213791';c.beginPath();c.ellipse(x,foot.y,width*.17,Math.max(1,width*.025),0,0,Math.PI*2);c.fill()
      }
    }
    flag(c,project,t);
    for(const [x,y,w,h,v,row] of soldiers){
      c.globalAlpha=1-row*.033;
      paradeArt.draw(c,x,y,w,h,v,t,step)
    }
    c.globalAlpha=1;
    const {foot,height}=rankAt(490);
    paradeArt.officer(c,320+1360*foot.k,foot.y,height,t)
  }
  return {draw}
})();
