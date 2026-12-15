// B17 · «Отпустил». Each shot uses its own pixel grid and the same film clock.
function createVictoryFilm(assets){
  const PI=Math.PI, ink='#1a1223', gold='#ffd275', skin='#f8a065', light='#ffce89', shadow='#aa4836';
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{const u=clamp(x);return u*u*(3-2*u)};
  function layer(w,h){
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    return ctx
  }
  const screen=layer(640,360), apron=layer(480,270), cabin=layer(480,270);
  let c=screen;
  function box(color,x,y,w,h){
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  function polygon(fill,...points){
    c.fillStyle=fill;c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(Math.round(points[i]),Math.round(points[i+1]));
    c.closePath();c.fill()
  }
  function stroke(color,width,...points){
    c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.stroke()
  }
  function oval(fill,x,y,rx,ry){
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI*2);c.fill()
  }
  function rounded(color,x,y,w,h,r){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  function gradient(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g
  }
  function label(text,x,y,size,color){
    c.font='bold '+size+'px Arial, sans-serif';c.fillStyle=color;
    c.textAlign='center';c.fillText(text,x,y)
  }
  function star(x,y,angle,r){
    c.save();c.translate(x,y);c.rotate(angle);
    const points=[];
    for(let i=0;i<10;i++){
      const radius=i%2?r*.48:r;
      points.push(radius*Math.cos(i*PI/5),radius*Math.sin(i*PI/5))
    }
    polygon('#ffdf56',...points);c.strokeStyle='#7a3624';c.lineWidth=1;c.stroke();c.restore()
  }
  function folder(x,y,w,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(w/60,w/60);
    rounded(ink,-31,-40,63,81,3);rounded('#7d1124',-29,-38,59,76,2);
    box('#c42a36',-25,-36,53,71);box('#91172d',-23,-34,49,67);
    box('#fa7560',-28,-36,1,71);
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      polygon(gold,0,-2,7,-4,15,-11,16,-4,13,1,8,4,14,9,10,10,3,6,0,13);
      stroke(gold,2,1,-1,5,-10,9,-9);box(gold,4,-14,4,3);
      stroke('#71142a',1,7,0,14,-4);
      for(const row of [-1,1]){
        box(gold,22,36*row-1,8,2);box(gold,28,row>0?30:-36,2,7)
      }
      c.restore()
    }
    box(gold,-2,-16,5,4);box('#b71b2e',-3,-3,7,8);box(gold,-1,-1,3,4);
    c.restore()
  }

  const frameSkin=layer(416,234), exterior=layer(416,234), enlarged=layer(1664,936);
  function paintAirframe(){
    c=frameSkin;
    function pane(color,w,h,r,dy=0){
      for(let j=-h;j<h;j++){
        const d=Math.max(0,Math.abs(j+.5)-h+r);
        const b=w-r+Math.round(Math.sqrt(r*r-d*d));
        box(color,80-b,45+dy+j,2*b,1)
      }
    }

    c.save();c.translate(128,72);
    box('#9e839f',-128,-72,416,234);
    // Specular bands follow the curved fuselage above the window line.
    for(const [y,color] of [[-60,'#a78da9'],[-44,'#be9aac'],[-32,'#d2a4a4'],[-20,'#e1aca0'],[-7,'#e9b4a0']]){
      box(color,-128,y,416,162-y)
    }
    for(const [y,color] of [[7,'#ffcf9f'],[11,'#ffe7bb'],[15,'#ffd3ab'],[21,'#efb8a7'],[31,'#d7a4aa'],[42,'#ba98b2'],[56,'#9b8cb0'],[69,'#7c77a2'],[74,'#343669'],[78,'#292752'],[81,'#aba1bb'],[82,'#a7304a'],[85,'#74203c'],[91,'#5b1d3d'],[93,'#9b7894'],[95,'#897794'],[102,'#746989'],[116,'#645a80'],[130,'#51486b'],[140,'#393556'],[150,'#252441']]){
      box(color,-128,y,416,162-y)
    }
    for(const y of [-27,112,145]){
      box('#29294a77',-128,y,416,1);box('#fff7c853',-128,y+1,416,1);
      for(let x=-128;x<288;x+=9){
        box('#673c5a80',x,y-3,2,2);box('#fff0cbce',x,y-3,1,1)
      }
    }
    for(const x of [11,148]){
      box('#29294a77',x,-72,1,234);box('#fff7c853',x+1,-72,1,234);
      for(let y=-68;y<162;y+=9)for(const col of [x-3,x+4]){
        box('#673c5a80',col,y,2,2);box('#fff0cbce',col,y,1,1)
      }
    }
    for(const dx of [-137,0,137]){
    c.save();c.translate(dx,0);
    for(let y=4;y<90;y+=9)for(const x of [33,125]){
      box('#673c5a80',x,y,2,2);box('#fff0cbce',x,y,1,1)
    }
    pane('#332c56',44,52,22);
    pane('#fff2c0',43,51,21);
    pane('#d59893',42,50,21);
    pane('#86628a',41,49,20);
    pane('#574367',40,48,20);
    pane('#271e43',39,47,19);
    pane('#16132a',37,46,19,1);
    pane('#be8b92',36,44,18,1);
    pane('#493352',35,43,18);
    c.globalCompositeOperation='destination-out';pane('#000',34,42,18);
    c.restore()
    }
    c.restore();c=screen
  }
  paintAirframe();
  // Exterior close-up. All animation cels share the same 160 x 90 pixel grid.
  const glass=layer(160,90);
  function porthole(t){
    c=glass;
    const night='#18142e',deep='#292145',pearl='#ffe1b9';
    const dark='#914140';
    const mid='#c45d47',tan='#e67c51',sun='#ffa764',rim='#ffda85';
    const tick=Math.floor(t*18), beat=tick/18;
    // Scan-convert polygon edges so silhouettes, folds and lids have no soft pixels.
    function shape(color,...p){
      const ys=p.filter((_,i)=>i%2);
      for(let y=Math.min(...ys);y<Math.max(...ys);y++){
        const xs=[];
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
          const a=p[i+1],b=p[j+1];
          if((a>y)!==(b>y))xs.push(Math.round(p[i]+(p[j]-p[i])*(y+.5-a)/(b-a)))
        }
        xs.sort((a,b)=>a-b);
        for(let i=0;i<xs.length;i+=2)box(color,xs[i],y,xs[i+1]-xs[i],1)
      }
    }
    // Side of the cabin. The seat reclines to the left, the nose is to the right.
    box(night,0,0,160,90);
    box('#392c51',42,0,76,23);
    box('#695078',42,5,76,6);
    box('#a76167',42,11,76,4);
    box('#ffc080',42,11,76,2);
    box(pearl,42,11,76,1);
    box('#514062',42,16,76,5);
    box('#251e3e',42,25,76,42);
    for(const x of [49,92]){
      box('#392f55',x,27,32,1);
      box('#18142e',x+2,29,1,16)
    }
    // A row across the aisle, glimpsed in front of his chest.
    shape(night,91,90,88,49,92,42,111,42,115,47,120,90);
    shape('#59466c',92,90,90,49,93,44,110,44,113,48,118,90);
    shape('#352955',94,90,92,49,94,46,109,46,111,49,115,90);
    shape(deep,97,90,94,56,110,56,115,90);
    // Edge of his headrest and the bolster behind his back.
    shape(night,41,20,58,20,62,24,64,43,61,51,68,90,40,90);
    shape('#685781',41,22,57,22,60,25,62,43,59,50,66,90,41,90);
    shape('#3d335f',41,24,56,24,58,27,60,43,57,48,41,48);
    shape(deep,41,29,53,29,55,32,56,45,41,45);
    shape('#433460',41,52,58,52,64,90,41,90);
    shape('#211d39',41,55,55,55,61,90,41,90);
    box('#df987b',56,24,2,1);
    // Separate shoulder and head timing. A breath, a long blink, then a slight dip.
    const breath=Math.round(1.45*Math.sin(beat*1.72-.8));
    const settle=Math.round(2*ease((beat-2.55)/.76));
    const nod=settle-Math.round(.74*Math.sin(beat*1.72-1.6));
    // The torso is seen in profile. The near (right) arm overlaps the chest.
    c.save();c.translate(80,61-breath+settle);
    shape(ink,-21,35,-21,14,-19,8,-15,3,-11,1,-10,-12,9,-12,10,-4,17,1,22,12,25,21,26,35);
    // Neck turned towards the glass, in shadow under the jaw.
    shape(mid,-18,18,-16,6,-10,0,-9,-11,8,-11,9,-3,15,2,19,14,16,29);
    shape(dark,-9,-9,8,-10,9,-3,5,2,-1,5,-9,0);
    shape(tan,-8,0,0,4,8,-1,15,6,16,15,0,23);
    shape(sun,2,5,8,1,14,8,14,13,9,10);
    // Far shoulder covered in maroon, fabric wraps under the near arm.
    shape('#320d26',8,-6,13,-4,18,1,22,11,25,20,26,35,-19,35,-20,17,2,21,13,10);
    shape('#8e1136',10,-4,16,1,20,10,23,20,24,32,-18,32,-18,19,2,23,15,11);
    shape('#d33b49',10,-4,16,2,19,9,16,11,14,4);
    shape('#5a0e30',3,26,14,19,19,13,20,9,21,16,14,23);
    shape('#bf1c40',1,21,14,12,17,7,16,14,9,21);
    shape('#da3846',1,23,12,13,16,10,13,15);
    shape('#450c28',2,31,20,20,22,16,22,21,19,24);
    shape('#b6213b',10,30,22,22,23,26);
    // The upper arm descends toward his lap, with the back against the seat.
    shape('#390f26',-21,35,-20,12,-16,6,-6,35);
    shape('#891333',-19,35,-19,17,-16,10,-10,35);
    shape('#b92945',-19,24,-15,14,-16,23,-19,28);
    shape(ink,-17,35,-18,14,-16,8,-13,4,-10,2,-10,4,-15,18,-13,35);
    shape(ink,4,11,8,17,11,25,16,35,10,35);
    shape(mid,-15,35,-17,14,-15,8,-12,4,-9,0,-3,1,3,6,7,15,10,24,14,35);
    shape(tan,-12,35,-15,14,-13,7,-10,4,-8,2,-2,2,3,6,6,14,8,22,12,35);
    shape(sun,-13,15,-11,8,-8,4,-5,3,-1,4,3,9,5,16,7,24,10,34,-5,34);
    shape(rim,-13,11,-11,7,-8,5,-4,4,-9,7);
    shape(dark,3,7,7,11,8,16,6,13);
    c.restore();

    c.save();c.translate(80,13+nod);
    const blink=(tick>=46&&tick<49)||(tick>=94&&tick<96);
    paradeArt.atishaFace(c,assets.face,tick>=46?1:0);
    // In the close-up the lids must stay inside the frames of the glasses.
    if(blink)for(const x of [-8,7]){
      box('#ffb26a',x-4,27,9,4);box('#361c22',x-3,29,7,1)
    }
    c.restore();

    // Runway lamps sliding across the curved glass and the two lenses.
    for(let i=0;i<9;i++){
      const x=Math.floor((160+17*i-beat*13)%153)-2;
      if(Math.abs(x-80)<16)continue;
      const y=65-Math.round(Math.pow((x-80)/13,2));
      box('#ff974834',x-3,y-1,6,3);box('#ffb16060',x-2,y,4,1);box('#ffe89baa',x,y,1,1)
    }
    const sheen=126-Math.round(beat*14);
    shape('#bfd9ff14',sheen,0,sheen+13,0,sheen-23,90,sheen-36,90);
    shape('#ffdbaa23',sheen-3,0,sheen-2,0,sheen-38,90,sheen-39,90);
    shape('#928de538',40,8,58,8,45,67,40,68);
    shape('#b0c1ff30',115,6,122,10,115,74,103,78);
    // Fuselage and bevel are cut out once; no subpixel drift.
    c=exterior;
    c.drawImage(glass.canvas,128,72);
    for(const x of [71,345]){
      c.save();c.translate(x,117);
      box('#201e40',-34,-42,68,84);
      shape('#373265',-34,-42,34,-42,34,32,8,2,-34,-10);
      shape('#534579',-34,-42,34,-42,34,-5,-34,-20);
      for(let i=0;i<3;i++){
        const a=-15+i*19;
        box('#e68a5b',a,-20,11,4);box('#ffde93',a+1,-20,9,2)
      }
      // Seat backs and the scalloped lower edge of a sliding blind.
      for(const a of [-32,9]){
        shape('#191934',a,42,a,-2,a+5,-6,a+26,-6,a+29,0,a+29,42);
        box('#2c2850',a+4,-3,23,9)
      }
      const shade=x===71?9:-29;
      box('#463452',-34,-42,68,shade+46);box('#926278',-34,-42,68,shade+44);
      box('#d28c80',-34,-42,68,shade+42);
      box('#ffb988',-30,shade-2,60,2);
      box('#71475f',-9,shade-7,18,4);box('#ab6a6d',-7,shade-5,14,2);
      shape('#82a4ff30',-13,-42,26,-42,-10,42,-34,42);
      shape('#ffe4be20',24,-40,29,-40,-6,42,-11,42);
      for(let i=0;i<5;i++){
        const a=(i*17+146-Math.round(beat*13))%85-42;
        box('#ffb47566',a,25,4,1);box('#ffeab4',a+1,25,1,1)
      }
      c.restore()
    }
    c.drawImage(frameSkin.canvas,0,0);
    // Dolly back on axis. Oversampling smooths camera travel between pixel steps.
    const zoom=ease((t-1.6)/5.7);
    const span=160+240*zoom;
    c=screen;
    if(zoom===0)c.drawImage(exterior.canvas,128,72,160,90,0,0,640,360);
    else{
      enlarged.drawImage(exterior.canvas,0,0,1664,936);
      c.imageSmoothingEnabled=true;
      c.drawImage(enlarged.canvas,832-2*span,468-span*1.125,4*span,span*2.25,0,0,640,360);
      c.imageSmoothingEnabled=false
    }
  }
  function sky(offset){
    box(gradient(0,186,'#232863','#5557ae','#c472ad','#ff9965','#ffda84'),0,0,480,270);
    const glow=c.createRadialGradient(345,144,8,345,144,104);
    glow.addColorStop(0,'#ffec93ee');glow.addColorStop(1,'#ff754400');
    box(glow,230,25,225,230);oval('#fff5b4',345,144,21,21);
    for(let i=0;i<74;i++){
      const x=((i*147+offset+700)%700)-115,y=(i*41)%150;
      const w=10+(i*73)%85;
      box(y<90?'#37387477':'#a4507966',x,y,w,3);
      box('#ffc09c70',x+6,y+3,w*.7,1);
      box('#71468488',x+w*.48,y-2,w*.5,2)
    }
  }
  function aircraft(angle,t){
    c.save();c.rotate(-angle);
    const gear=1-ease((t-2.75)/1.07);
    for(const dx of [-20,75]){
      stroke('#303049',3,dx,6,dx+3,8+14*gear);
      for(const wheel of [0,5]){
        oval(ink,dx+wheel,7+14*gear,4,4);oval('#9c8b87',dx+wheel,7+14*gear,1.5,1.5)
      }
    }
    polygon('#343552',-103,0,-126,-49,-107,-48,-68,-3);
    polygon('#ffebbe',-124,-48,-107,-47,-94,-32,-119,-39);
    polygon('#305aab',-119,-38,-92,-30,-81,-17,-116,-27);
    polygon('#cc3846',-116,-25,-80,-16,-72,-6,-112,-13);
    polygon('#717297',-24,0,-77,-27,-62,-27,22,-4);
    polygon(ink,-131,-9,-79,-12,74,-12,89,-8,104,1,103,7,87,12,-59,12,-114,2);
    polygon(gradient(-11,22,'#fff6d8','#dfd8e1','#8586ac','#464562'),-128,-8,-76,-11,73,-11,89,-7,102,2,101,6,85,11,-59,11,-114,1);
    stroke('#ffe6a9',1,-119,-8,70,-11,84,-8);
    for(let x=-78;x<73;x+=5)box('#36375a',x,-5,2,3);
    for(const x of [-80,-13,70]){
      box('#8e8192',x,-7,5,12);box('#ded1c9',x+1,-6,3,10)
    }
    polygon('#292544',81,-7,89,-6,96,-1,81,-3);
    polygon('#604c70',-6,1,-76,19,-91,18,-41,2);
    polygon('#a5a3c5',-6,1,-79,16,-87,15,-43,0);
    stroke('#ffd6a2',1,-88,15,-40,0);
    rounded(gradient(4,17,'#ffe0bd','#9390aa','#3b3e60'),-20,4,35,17,7);
    oval('#dfb5a4',11,12,6,9);oval('#27273e',11,12,5,7);oval('#a8939b',12,12,2,2);
    if(t%1<.14){oval('#ff5a4499',-13,-13,6,5);box('#fff7c0',-14,-14,3,2)}
    c.restore()
  }
  // Back view at the glass. The coat is anchored at the base of the collar.
  function dressCoat(turn){
    const seam='#231929',fold='#362631',wool='#4c3933',lit='#886140',edge='#ffc070';
    const spine=-5*turn;
    // The sleeves hang from the shoulder seams and continue below the shot.
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      const rim=side>0;
      polygon(ink,48,13,64,14,73,18,78,26,80,54,84,78,82,86,86,99,88,135,49,135);
      polygon(rim?'#604334':'#4a3332',52,16,68,17,75,24,78,53,82,77,80,87,84,101,86,132,52,132);
      polygon(rim?'#91603a':'#6f4939',61,18,70,20,74,27,77,55,80,73,74,67,72,48,68,38,61,44);
      polygon(fold,58,47,65,41,70,56,66,54,71,81,80,90,68,85,81,103,71,100,77,128,56,129);
      polygon(seam,56,34,64,55,66,75,78,90,65,83,70,98,63,94,58,109,55,125);
      polygon(lit,71,81,81,78,80,85);
      stroke(rim?edge:'#c17149',2,66,16,73,20,76,26,78,50);
      stroke(rim?'#fc8c45':'#825044',1,78,51,82,77,80,86,84,101);
      stroke(seam,2,68,76,73,81,80,84);
      stroke('#251b29',1,83,97,76,93,71,94);
      c.restore()
    }
    polygon(ink,-54,133,-54,104,-58,78,-68,37,-68,19,-63,12,-24,-2,-18,-9,18,-9,24,-2,64,12,68,20,68,38,57,79,55,98,55,133);
    polygon(gradient(0,116,'#765639','#574033','#433030','#2b2030'),-51,131,-52,105,-56,78,-66,37,-65,18,-60,13,-21,-1,22,-1,62,13,66,19,65,38,55,78,52,98,52,131);
    // Scapulae, centre seam and compressed folds at the waist.
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      const back=side*spine;
      polygon(side>0?'#755135':'#654534',back+4,18,24,7,57,16,63,22,44,32,55,33,27,38,back+3,53);
      polygon(side>0?'#90653b':'#785139',back+4,18,21,6,56,15,62,18,48,20,23,17);
      polygon(wool,back+3,58,32,42,60,37,48,56,37,61,49,61,32,82,back+4,106);
      polygon(fold,64,29,60,53,54,68,42,78,52,77,36,95,50,91,52,106,43,99,22,110,44,89,29,94,46,71,30,78,52,60);
      polygon(seam,62,47,55,76,48,80,53,80,51,97,44,98,51,84,44,85,54,69,46,71,55,61);
      stroke('#2b2028',1,62,18,60,27,63,42,59,56);
      stroke('#9f6b3e',1,60,20,59,28,61,39);
      stroke('#31222e',1,back,31,25,26,59,23);
      stroke('#865a3f',1,back,32,25,27,58,24);
      stroke('#624034',1,46,83,31,93,23,96);
      c.restore()
    }
    stroke('#291d28',2,spine,13,spine,76,spine+2,130);
    stroke('#79513c',1,spine+1,19,spine+1,57);
    stroke('#634237',1,spine+1,63,spine+2,95);
    // Shoulder boards foreshortened from behind, with three stars at the outer end.
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      c.translate(21,-2);c.rotate(.315);
      polygon(seam,-4,1,1,-2,46,-2,49,1,47,12,0,12,-4,8);
      polygon('#aa3032',-2,2,1,-1,46,-1,46,10,1,10,-2,8);
      polygon('#40312a',0,2,2,0,45,0,45,8,2,8);
      stroke(side===1?edge:'#c17a46',1,1,-1,45,-1);
      oval('#995327',5,4,3.5,3);oval(gold,5,3,2.4,2);
      for(const [x,y] of [[30,4],[39,1.5],[39,7]])star(x,y,-PI/2,3.7);
      c.restore()
    }
    polygon(seam,-26,1,-21,-12,-12,-14,15,-14,22,-11,27,1,19,12,spine,17,-20,11);
    polygon('#63442f',-24,1,-20,-10,19,-10,24,1,14,9,spine,13,-16,9);
    polygon(wool,-22,2,-9,-3,14,-4,23,1,15,7,spine,12,-14,8);
    stroke('#9c683f',1,-23,1,-15,6,spine,8,13,6,24,1);
    stroke('#ed9850',1,20,-8,24,0,21,5)
  }
  function watchingHead(yaw,pitch){
    const dark='#1d1320',base='#341e23',umber='#4b2925',warm='#73412a';
    // At this angle only the ears, nape and comb lines shift across the skull.
    const side=Math.sin(yaw),nape=-29*side;
    c.save();
    c.translate(15*side,-43-1.6*pitch);
    polygon(dark,-30,-7,-29,-17,-24,-27,-14,-34,-4,-37,10,-37,21,-33,28,-25,30,-15,29,4,22,18,nape+16,27,nape-14,27,-26,14);
    polygon(base,-28,-8,-27,-18,-21,-27,-10,-34,6,-35,19,-31,26,-24,28,-16,26,4,20,16,nape+14,25,nape-13,24,-24,12);
    polygon(umber,-28,-13,-23,-24,-13,-31,2,-33,20,-28,26,-19,23,-6,11,6,nape+2,13,-17,9,-26,3);
    polygon(warm,-27,-8,-24,-21,-14,-30,1,-33,19,-29,25,-20,9,-23,-8,-18);
    // Keep the comb lines continuous around the crown.
    for(let i=0;i<5;i++){
      const y=-15+6*i;
      stroke(i<2?warm:umber,2,-27,y-2,-21,y+3,nape,y+8,nape+11,y+7,21,y+1);
      stroke(base,1,-26,y,-18,y+6,nape,y+10,nape+10,y+9,23,y+2)
    }
    for(let i=0;i<4;i++){
      const y=-31+i*5;
      stroke(i<2?'#a05f33':warm,2,-25,y+13,-15,y+4,nape,y,15,y-1,24,y+4);
      stroke(umber,2,-24,y+16,-13,y+6,nape+3,y+2,18,y+3,23,y+6)
    }
    stroke('#ffc366',1,-5,-36,10,-36,20,-32,27,-25,29,-17);
    stroke('#b96134',1,-24,-25,-14,-32,-6,-34);

    const lit='#ffb858',cheek='#ef8f48',red='#853c32';
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      c.translate(28*Math.cos(yaw)-dir*7*side,4+pitch);
      c.scale(.53+dir*side,1);
      polygon(ink,-5,-4,-1,-8,4,-7,7,-4,6,6,3,12,-2,13,-5,8);
      polygon('#ce6639',-4,-3,0,-6,4,-5,5,-2,4,6,2,10,-1,11,-4,7);
      stroke(dir>0?lit:cheek,1.5,-4,-1,-3,-4,1,-6,4,-4,5,0);
      polygon(red,-3,0,0,-3,3,-1,1,2,2,5,-1,7,-2,4,0,1);
      stroke(umber,1,-2,1,0,-1,2,0);
      stroke(cheek,1,3,6,1,9,-1,9);c.restore()
    }
    c.restore()
  }
  function watchDeparture(t,move,planeX,planeY){
    const x=156-move*.54;
    const yaw=(5*PI/180)*ease((planeX-x)/365);
    const pitch=ease((180-planeY)/127);
    c.save();c.translate(Math.round(x),147+Math.round(.85*Math.sin(t*2.15)));
    // Keep the neck planted in the collar as the sightline rises.
    polygon(ink,-20,-4,-17,-37,17,-37,21,-4,6,2);
    polygon('#863b30',-18,-4,-16,-35,16,-35,19,-3,1,1);
    polygon('#bb5733',-16,-5,-16,-19,9,-24,17,-7,2,-3);
    polygon('#5b2a2a',-16,-18,5,-28,16,-24,14,-9,4,-6);
    polygon('#e58c53',14,-28,17,-23,19,-4,15,-8);
    watchingHead(yaw,pitch);
    dressCoat(0);
    c.restore()
  }
  function takeoff(t){
    c=apron;sky(-t*2);
    for(let i=0;i<70;i++){
      const x=i*9-50-t*4,y=166-((i*39)%17);
      box('#554065',x,y,10,178-y);box('#ffbc73',x+2,y+2,2,1)
    }
    box('#3a3654',0,172,480,98);
    box('#70617a',0,182,480,35);
    for(let i=0;i<45;i++){
      const x=(i*15-t*19+960)%660-8;
      box(i%3?'#ffc080':'#88d2ff',x,177,3,2);
      box('#f6995644',x-1,180,4,10+i%6);
      box('#e0bfa5',((i*81-35*t+880)%890)-50,210,49,2)
    }
    const lift=ease((t-1.42)/3.2);
    const x=80+44*t+6*t*t,y=180-lift*127;
    c.save();c.translate(x,y);c.scale(1-.055*t,1-.055*t);
    aircraft(.235*ease((t-1.12)/1.45),t);c.restore();
    // Pan past the terminal mullions, then reveal Petrov at the glass.
    const move=125*ease(t/4.2);
    for(let i=0;i<5;i++){
      const x=i*171+39-move;
      box('#191933',x,0,10,270);box('#776484',x+1,0,2,270);box('#f2916d',x+9,0,1,270);
      polygon('#ffe4bb10',x-65,0,x-31,0,x-122,237,x-156,237)
    }
    box('#16142c',0,219,480,51);box('#b0796d',0,218,480,2);
    box('#322644',0,224,480,6);
    watchDeparture(t,move,x,y);
    c=screen;c.drawImage(apron.canvas,0,0,640,360)
  }

  // Timings below are relative to the first sample of finale.mp3.
  const cue={music:2.05,cabin:14.95,wide:21.97,peek:22.28,eyes:24.95,black:25.68,title:25.77,end:42.919};
  // One camera for both banks of seats, the overhead bins and the aisle.
  const vanX=340,vanY=114;
  const cabinSet=layer(480,270);
  let setReady=false;

  function seat(){
    // Upholstery and the side bolsters are symmetric in each seat's local space.
    c.save();c.translate(182,0);
    rounded('#100f24',-87,34,174,276,24);
    rounded(gradient(36,175,'#73668c','#444469','#232242','#19162d'),-84,36,168,264,22);
    rounded('#1b1b37',-80,40,160,262,20);
    rounded(gradient(42,169,'#474773','#30335a','#20203b'),-78,42,156,246,19);
    for(let y=139;y<240;y+=5)for(let x=-59;x<60;x+=6){
      box('#a8a0cf20',x+(y%2?3:0),y,2,1)
    }
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      const rim=dir>0?'#686588':'#f09a6b';
      stroke(rim,2,41,38,64,38,74,41,80,48,83,60,83,134);
      stroke('#191735',3,62,47,70,56,71,79,69,101,64,123,64,155,70,182,70,237);
      stroke('#56547e',1,73,71,72,98,67,124,67,150,73,182);
      polygon('#1c1c38',80,134,81,233,74,214,69,152,69,126,76,105);
      stroke('#15162e',2,14,147,50,148,65,161);
      stroke('#50496c',1,14,149,50,150,62,162);
      stroke('#1b1b38',2,51,172,46,203,49,222);
      stroke('#50496c',1,53,172,48,203,51,222);
      c.restore()
    }
    // Soft cotton headrest cover tucked between the padded wings.
    rounded('#18162e',-68,49,136,86,13);
    rounded(gradient(44,88,'#fff6d8','#efdec7','#d6b7ad','#b59396'),-67,44,134,85,11);
    stroke('#fff2d6',2,-64,63,-63,51,-58,47,-46,46,46,46,58,47);
    stroke('#9c7778',1,-63,98,-62,122,-52,125,55,125,62,121,63,90);
    stroke('#e1c1ac',1,-57,126,55,126);
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      polygon('#211f3d',70,50,79,59,80,109,74,129,62,133,57,127,61,83,61,58);
      polygon(gradient(55,80,'#585785','#3d406a','#222440'),69,53,76,59,77,107,71,127,62,130,60,125,63,83,63,60);
      stroke(dir<0?'#d3937b':'#76729a',1,61,121,64,65,66,57,70,54);
      c.restore()
    }
    c.restore()
  }

  function armrests(){
    // Project the front ends of both padded arms towards the camera.
    for(const x of [98,268]){
      const near=x+(x-vanX)*.15;
      polygon('#18172d',x-11,207,x+11,207,near+15,223,near+15,288,near-15,288,near-15,223);
      polygon('#534f6a',x+9,215,near+14,226,near+14,279,x+9,268);
      polygon('#282844',x+8,218,near+14,237,near+14,273,x+8,259);
      polygon('#706987',x-10,206,x+10,206,near+13,224,near-13,224);
      polygon('#3f405f',x-8,207,x+8,207,near+10,224,near-11,224);
      stroke('#b59b9e',1,x-10,207,near-13,222);
      stroke('#8d819c',1,x-9,206,x+8,206);
      box('#12132a',near-14,230,28,51);
      box('#292941',near-11,236,22,47);
      box('#444364',near-10,241,2,41);
      rounded('#141329',near-15,221,30,18,5);
      rounded(gradient(223,13,'#76728e','#47435f','#32324b'),near-13,223,26,13,4);
      box('#a198a5',near-9,223,19,1);
      box('#151329',near-5,229,11,4);box('#c2846c',near-3,230,7,1)
    }
  }

  // Seat-local coordinates. Only the aisle-side edge of a distant passenger
  // is visible around the headrest in the row ahead.
  function seatedPassenger(row,side,t=0){
    const near=row===0;
    const style=near?0:(row*3+(side<0?3:0))%5;
    const [coat,mid,edge,hair,shine]=[
      ['#292340','#4d4166','#876082','#2b1d30','#784039'],
      ['#303346','#505774','#7481a0','#3b2937','#a36346'],
      ['#412337','#784153','#b66359','#543539','#d69d64'],
      ['#28364a','#35586a','#63848a','#332336','#6b4142'],
      ['#3d3049','#785a62','#ad8065','#574855','#b8a799']
    ][style];
    const face=style===3?'#b16c51':'#e19a73';
    const breath=near?Math.sin(1.63*t)*1.25:0;
    c.save();c.translate(near?185:192,breath);
    // Jacket with a folded sleeve resting against the armrest.
    polygon('#161428',-71,284,-66,164,-54,142,-13,120,23,118,61,136,73,157,77,205,64,237,59,284);
    polygon(gradient(123,135,edge,mid,coat),-68,284,-63,164,-50,143,-12,123,24,121,59,139,70,158,73,203,60,237,56,284);
    polygon(coat,34,152,45,177,47,194,61,208,42,217,18,246,13,232,34,193);
    polygon(mid,39,159,51,140,61,144,70,169,72,206,47,193);
    polygon(coat,47,190,57,195,66,182,61,193,71,190,73,204,49,202);
    polygon(edge,46,149,55,140,62,143,69,166,60,153,56,149,53,165);
    stroke(edge,3,56,141,63,148,69,166,71,186);
    polygon('#1f1b33',76,192,74,213,29,245,-6,248,-13,226,49,192);
    polygon(mid,73,194,70,211,27,242,5,243,0,222,48,195);
    polygon(coat,72,203,70,214,29,242,9,242,20,237,53,220);
    stroke(edge,1,39,212,59,201,67,200);
    stroke(edge,2,18,216,49,198,66,195);
    stroke(coat,3,31,218,40,232,25,223);
    polygon(coat,-22,125,17,114,48,138,30,162,-2,196,-32,145);
    polygon('#bb7252',-13,112,22,101,26,135,0,154,-15,137);
    polygon(edge,4,162,28,125,42,136,29,147,36,149,3,185);
    stroke('#b48a81',1,27,152,0,185,0,209);
    // Sleepers tilt towards the aisle by different amounts.
    c.save();
    c.translate(near?19:[7,23,15,20,10][style],near?90:83+style*3);
    c.rotate(near?.23+.018*breath:[-.12,.2,.08,.17,-.05][style]);
    if(style===1||style===2){
      rounded('#22182a',-39,-47,80,113,33);
      rounded(hair,-36,-46,74,108,32);
      stroke(shine,4,26,-32,35,-12,33,23,38,43)
    }
    polygon('#22152b',-35,-12,-29,-32,-12,-40,15,-38,30,-26,35,-4,30,24,20,37,8,44,-6,43,-23,34,-32,18);
    polygon('#9e5047',-33,-10,-24,-31,10,-37,31,-16,30,14,24,27,14,38,5,42,-7,41,-26,25);
    polygon(face,-28,-20,1,-32,27,-16,27,14,18,31,7,39,-6,38,-24,24);
    polygon('#ffbe88',16,-21,28,-14,25,13,21,21,20,0);
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      stroke(hair,3,6,-5,13,-8,20,-7);
      stroke('#472337',2,5,5,11,7,17,7,21,4);
      stroke('#ffc197',1,10,9,16,9);
      c.restore()
    }
    stroke('#a35444',2,1,7,5,16,0,17);
    stroke('#80403d',2,-4,26,3,26,8,25);
    polygon('#211629',-33,9,-40,-18,-31,-40,-14,-50,10,-51,28,-44,39,-25,35,3,29,13,22,-9,11,-21,-10,-10,-26,-8);
    polygon(hair,-34,1,-37,-20,-28,-38,-12,-48,11,-48,26,-42,36,-23,33,-1,24,-13,12,-26,-9,-14,-27,-12);
    polygon(shine,-24,-37,-10,-45,10,-45,23,-40,31,-31,15,-37,3,-36,-15,-24,0,-38);
    stroke(shine,2,16,-32,27,-23,32,-10);
    if(near){
      // Closed-back headphones on the nearest sleeping passenger.
      stroke('#141227',8,-37,-1,-38,-23,-29,-40,-12,-51,9,-52,26,-45,36,-31,39,-10,37,0);
      stroke('#81708b',2,2,-54,18,-51,31,-42,39,-29,41,-13);
      rounded('#171327',24,-10,23,38,10);
      rounded('#51415c',29,-8,17,33,8);
      rounded('#29263f',32,-5,13,27,6);
      stroke('#443854',2,36,1,39,1,41,12,39,18,36,18);
      box('#ca855c',36,15,2,1);
      stroke('#b48c88',2,37,-4,41,-2,43,6);
      stroke('#131427',2,36,26,46,52,48,80,37,107,32,115)
    }
    c.restore();c.restore()
  }

  function cabinInterior(){
    box(gradient(0,270,'#a48c97','#dcc0ad','#b58777','#493950','#17172f'),0,0,480,270);
    // Wall panels follow the cabin axis, with reflected light from the window.
    for(const x of [3,110,184]){
      box('#5a435998',x,0,1,261);box('#ffe4c249',x+1,0,1,261)
    }
    for(const [offset,color] of [[106,'#76515d'],[109,'#e1ab83'],[111,'#513948'],[116,'#3b3047']]){
      stroke(color,3,0,vanY+offset,vanX,vanY)
    }
    polygon('#282338',0,235,vanX,vanY,480,227,480,270,0,270);
    // Distances are in row pitches, perspective scale falls as 1 / depth.
    const z=i=>1/(1+.53*i);
    const X=(x,k)=>vanX+(x-vanX)*k;
    const Y=(y,k)=>vanY+(y-vanY)*k;
    function strip(x1,y1,x2,y2,fill,a=1.5,b=z(10)){
      polygon(fill,X(x1,a),Y(y1,a),X(x2,a),Y(y2,a),X(x2,b),Y(y2,b),X(x1,b),Y(y1,b))
    }
    // Recessed ceiling and floor runner.
    strip(90,-46,2*vanX-90,-46,gradient(0,115,'#494260','#736686','#393654'));
    strip(260,315,2*vanX-260,315,gradient(vanY,140,'#211d37','#41354d','#211d39'));
    for(const dir of [-1,1]){
      c.save();
      if(dir===1){c.translate(vanX*2,0);c.scale(-1,1)}
      strip(0,-90,237,-80,'#423954');
      strip(0,4,236,-50,'#75637a');
      strip(0,6,236,-47,'#574662');
      strip(0,10,57,-4,'#805d66');
      strip(0,13,57,-1,'#b78379');
      strip(0,11,14,7,'#ffd891');
      strip(0,8,7,6,'#ffefbc');
      strip(57,-4,207,-38,'#37314e');
      strip(207,-38,232,-44,'#4e425e');
      strip(232,-44,240,-53,'#92809a');
      strip(240,-53,244,-89,'#a597a6');
      strip(243,-89,247,-90,'#3c344f');
      strip(251,-64,257,-63,'#ffab70');
      strip(253,-64,256,-64,'#fff8cd');
      strip(273,315,276,315,'#b8937f');
      for(let i=0;i<10;i++){
        const a=z(i),b=z(i+1);
        strip(69,-6,177,-30,'#1c1c37',a,(a+b)*.5);
        strip(75,-8,158,-26,'#edac76',a*.978,(a+b)*.51);
        strip(80,-9,153,-25,'#fff2ca',a*.962,(a+b)*.515);
        stroke('#30273f',1,X(2,a),Y(6,a),X(233,a),Y(-46,a),X(244,a),Y(-89,a));
        stroke('#9b8290',1,X(2,a),Y(8,a),X(233,a),Y(-44,a))
      }
      c.restore()
    }
    for(let i=1;i<10;i++){
      const s=z(i);
      box('#403a55',vanX-92*s,Y(-46,s),184*s,1);
      rounded('#312b49',vanX-36*s,Y(-46,s)+3*s,72*s,10*s,3*s);
      box('#fff3cb',vanX-31*s,Y(-46,s)+5*s,62*s,5*s)
    }
    rounded('#464057',vanX-43,86,86,61,4);
    rounded('#736578',vanX-19,91,38,55,3);
    rounded('#29253e',vanX-16,94,32,51,2);
    for(let i=-14;i<15;i+=4){
      box(gradient(96,49,'#645573','#453958','#30283f'),vanX+i,96,3,47);
      box('#91728366',vanX+i,96,1,39)
    }
    box('#efd5a8',vanX-7,89,14,2);
    // Both sides use exactly the same seats, rendered back to front.
    for(let i=9;i>=1;i--){
      const k=z(i);
      for(const side of [1,-1]){
        c.save();c.translate(vanX,vanY);c.scale(k*side,k);c.translate(-vanX,-vanY);
        seat();seatedPassenger(i,side);armrests();
        c.restore()
      }
    }
  }

  // Project the curved reveal of the window onto the side wall. All rims
  // share the aisle's vanishing point; the outer pane sits deeper in the wall.
  function cabinWindow(t){
    function rim(inset,recess,fill){
      const halfW=43-inset*.56,halfH=83-inset;
      const project=(u,v)=>{
        const k=1/(1+u/282);
        return [vanX+(55-recess-vanX)*k,vanY+(v+2)*k]
      };
      c.beginPath();
      const rx=halfW*.91,ry=halfH*.57;
      for(let j=0;j<4;j++){
        for(let i=0;i<=12;i++){
          const a=(j+i/12)*PI/2;
          const u=(j===0||j===3?1:-1)*(halfW-rx)+rx*Math.cos(a);
          const v=(j<2?1:-1)*(halfH-ry)+ry*Math.sin(a);
          c.lineTo(...project(u,v))
        }
      }
      c.closePath();c.fillStyle=fill;c.fill()
    }
    const glow=c.createRadialGradient(41,140,26,41,140,106);
    glow.addColorStop(0,'#ffb65c88');glow.addColorStop(1,'#ffb65c00');
    box(glow,0,22,92,198);
    rim(0,0,'#745666');
    rim(1,0,gradient(25,175,'#a47b7a','#f7ccb0','#ffddae','#f3be8c','#ab7c73'));
    rim(5,0,gradient(32,165,'#fff0c4','#f0c49f','#b48b80','#ffe2b6'));
    rim(7,0,'#745266');
    rim(8,0,gradient(42,160,'#392c48','#62485c','#a78176','#fff0ba'));
    rim(12,2,'#2a233e');
    rim(14,3,'#76576a');
    c.save();
    rim(15,3,gradient(40,143,'#313e85','#7566b4','#ec8999','#ffc17e','#fdaf78','#72578a'));
    c.clip();
    const sun=c.createRadialGradient(36,117,6,36,117,38);
    sun.addColorStop(0,'#fff8aadd');sun.addColorStop(1,'#ff995500');
    box(sun,0,68,92,90);oval('#ffedac',36,117,11,11);
    for(let i=0;i<36;i++){
      const x=(i*41+t*(1+i%3)*1.6)%144-31;
      const y=70+i*21%59;
      box(i%3?'#fbaf9eaa':'#82518180',x,y,i%17+7,1);
      box('#ffd2af88',x+5,y-1,8,1)
    }
    for(let i=0;i<22;i++){
      const x=(i*39+6*t)%140-35,y=129+i*17%43;
      box('#996383',x,y,30,7);box('#e99885',x+4,y-2,23,4);
      box('#ffce93',x+8,y-3,13,2)
    }
    // Swept wing and upturned tip, seen across the lower part of the glass.
    polygon('#483967',0,145,66,125,72,112,76,111,72,134,0,173);
    polygon('#ffd29f',0,144,67,125,72,111,76,110,71,130,0,166);
    polygon('#d55d51',65,126,72,111,76,110,71,128);
    polygon('#afa0b1',0,151,68,127,71,130,0,165);
    stroke('#7e6589',1,21,155,68,129);
    stroke('#8a6988',1,40,142,44,149);
    polygon('#fff4cf22',12,40,38,40,5,129);
    polygon('#fff4cf19',41,41,47,45,11,142);
    c.restore()
  }

  function cabinWall(t){
    if(!setReady){
      c=cabinSet;cabinInterior();setReady=true;c=cabin
    }
    c.drawImage(cabinSet.canvas,0,0);
    cabinWindow(t)
  }

  function sleeper(t){
    const waking=ease((t-cue.eyes)/.2);
    const glance=Math.round(2*ease((t-cue.eyes-.23)/.12));
    const breath=1.8*Math.sin((t-cue.cabin)*1.93)*(1-waking);
    const rise=Math.round(breath+2*waking);
    c.save();c.translate(180,0);
    // Robe and the corner of the bare shoulder visible above the blanket.
    c.save();c.translate(0,-rise);
    polygon(ink,-69,201,-64,154,-54,140,-21,125,-20,102,16,101,18,123,53,136,65,157,72,207);
    polygon(shadow,-64,171,-58,149,-49,141,-18,126,-17,112,13,114,17,133,-6,169);
    polygon(skin,-62,165,-56,147,-21,132,-12,132,5,140,-20,168);
    polygon(light,-58,147,-47,140,-24,133,-45,145);
    polygon('#410e2a',-60,196,12,129,15,118,48,128,63,145,72,191);
    polygon('#a31738',-44,185,16,127,17,121,44,131,56,141,69,194);
    for(let i=0;i<3;i++){
      stroke('#5e0d2b',5,-20+i*14,164,15+i*11,137,19+i*12,125+4*i);
      stroke('#d83d48',1,-19+i*14,162,15+i*11,135,19+i*12,123+4*i)
    }
    c.restore();

    c.save();
    c.translate(-3+3*waking,132-breath*.42-3*waking);
    c.rotate(-.128+.056*waking);
    // Same head size and glasses as the front-facing game cel, drawn at 2x.
    c.scale(2,2);c.translate(0,-46);
    c.save();
    c.beginPath();c.roundRect(-20,2,40,44,16);
    c.rect(-20,21,40,12);c.clip();
    paradeArt.atishaFace(c,assets.face,0);
    c.restore();
    stroke('#321923',1.25,-13,36,-10,40,-5,45,4,45,10,40,13,35);
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      // Relaxed brows. Raise them just as the lids open.
      box('#ffb36b',2,18,13,6);
      box('#ffb36b',4,17,9,2);
      const h=21-Math.round(3*waking);
      stroke('#46212a',1.8,4,h+1,7,h,11,h,13,h+1);
      c.restore()
    }
    for(const x of [-8,7]){
      box('#241722',x-5,24,11,8);
      box('#ffb16c',x-4,25,9,6);
      const gap=Math.round(5*waking);
      if(gap){
        box('#fff3e1',x-4,30-gap,9,gap);
        box('#211825',x-1+glance,30-gap,3,gap);
        if(gap>3)box('#fff',x+1+glance,26,1,1)
      }
      box('#472028',x-3,28-Math.round(4*waking),7,1);
      if(!gap){box('#713429',x-4,27,1,1);box('#713429',x+3,27,1,1)}
    }
    if(waking<.8){
      box('#ffb16c',-4,37,8,5);box('#8e422e',-3,39,6,1);
      box('#df8050',-1,40,3,1)
    }
    c.restore();

    // Chocolate wool follows the chest. The folded edge rises with the breath.
    c.save();c.translate(0,-rise);
    const quilt=[-75,283,-76,216,-71,175,-63,150,-54,144,-26,149,0,150,42,139,55,138,67,147,74,182,76,281];
    polygon('#281529',...quilt);
    polygon(gradient(151,112,'#8f4e32','#64321e','#502519','#341b20'),-73,280,-73,213,-67,173,-60,152,55,141,65,150,72,186,74,280);
    c.save();c.clip();
    polygon('#412019',-65,164,-38,187,-25,218,3,241,-32,223,-54,196);
    polygon('#a35c36',-58,163,-36,182,-16,212,-36,197);
    polygon('#391a1c',71,166,43,196,12,214,-28,219,24,202);
    polygon('#925032',70,164,44,187,6,204,36,184);
    polygon('#713c27',-76,243,-48,216,14,240,40,241,65,219,72,246,15,257,-31,236);
    polygon('#32181a',-67,260,-39,244,1,258,23,260,5,268,-40,250);
    for(let j=0;j<8;j++){
      const x=-79+j*22;
      stroke('#e5a56424',3,x,166,x+6,199,x-2,231,x+1,278);
      stroke('#ffd99222',1,x+3,166,x+9,199,x+1,231,x+4,278)
    }
    for(let y=175;y<281;y+=22){
      stroke('#ffb36324',3,-76,y,-14,y+11,34,y+6,75,y-4);
      stroke('#ffe69824',1,-76,y+4,-14,y+15,34,y+10,75,y)
    }
    c.restore();
    const hem=[-66,155,-57,147,-29,152,-8,154,15,152,50,141,60,143,64,159,44,164,12,174,-20,175,-52,169,-66,166];
    polygon('#3d1d1b',...hem);
    polygon('#975232',-66,154,-57,146,-29,151,-7,153,15,151,50,140,60,143,62,156,40,162,10,170,-20,171,-52,165,-66,163);
    stroke('#d6874d',2,-64,154,-57,147,-27,152,-7,154,15,152,50,141,58,143);
    c.save();c.setLineDash([3,3]);
    stroke('#f1b878',1.2,-64,160,-19,168,8,167,60,154);c.restore();
    c.restore();c.restore()
  }


  function flower(x,y,r){
    for(let i=0;i<5;i++){
      const a=i*PI*.4;
      oval('#ffb55a',x+Math.cos(a)*r,y+Math.sin(a)*r,r*.7,r*.68)
    }
    oval('#df4b32',x,y,r*.54,r*.54)
  }
  function peekingPetrov(t){
    if(t<cue.peek)return;
    // A quick entrance, a small overshoot, then the slower lean towards Atisha.
    const age=t-cue.peek;
    const lean=ease((age+.055)/.42);
    const settle=ease((age-.2)/.16)-ease((age-.36)/.24);
    const folderLift=ease((age-.28)/.68);
    const tip=ease((age-.81)/1.69);
    // His entire starting silhouette is hidden inside the foreground seat.
    c.save();
    // Pivot the entire upper body at the waist, including the neck and collar.
    c.translate(185+154*lean+3*settle,163-38*lean-4*settle+Math.sin(age*2)*lean);
    c.translate(4,105);
    c.rotate(-.08*tip);
    c.translate(-4,-105);
    polygon('#10162a',-70,167,-66,23,-50,0,-29,-10,-15,-18,13,-21,23,-8,55,0,66,13,78,61,69,76,61,78,70,170);
    polygon(gradient(-5,145,'#29c9b5','#108388','#104363'),-68,166,-63,23,-49,2,-26,-8,16,-11,53,2,63,14,75,60,67,73,55,75,67,163);
    c.save();c.clip();
    for(let j=0;j<8;j++)for(let i=0;i<5;i++){
      const x=-62+30*i+12*(j%2),y=4+22*j;
      polygon('#085561',x,y,x+12,y-8,x+9,y-2);
      polygon('#086369',x-3,y,x-9,y+8,x-8,y+1);
      flower(x,y,3+(j+i)%2)
    }
    c.restore();
    polygon('#31172b',-23,-45,15,-51,18,-26,25,-14,-8,18,-27,-10);
    polygon('#903f32',-21,-42,13,-48,16,-25,21,-14,-8,14,-24,-10);
    polygon('#c05a37',-18,-7,4,-21,14,-38,17,-23,21,-14,-8,13);
    polygon('#e68847',-8,-10,5,-16,15,-30,18,-22,19,-16,-7,10);
    polygon('#ffb364',-1,-5,16,-24,18,-19,8,-10);
    polygon('#064557',-44,2,-25,-19,-8,11,19,-22,39,-3,25,26,13,16,-9,32,-32,15,-45,23);
    polygon('#20ad9e',-42,1,-26,-15,-10,19,-33,10,-42,17);
    polygon('#60dac4',20,-18,35,-2,24,18,14,10,-6,21);
    stroke('#99eed1',1,20,-17,33,-2,24,16);
    stroke('#064453',3,-7,34,-1,107);
    for(let j=0;j<5;j++)oval('#ffe8a5',-6+1.6*j,40+j*16,1.8,1.8);
    // The small nod pivots under the ear. The nape overlaps the collar at every angle.
    c.save();c.translate(2,-43);
    c.rotate(-.045-.055*tip);c.scale(-1.28,1.28);c.translate(7,2);
    c.beginPath();c.moveTo(-24,-36);c.lineTo(37,-36);c.lineTo(37,34);
    c.lineTo(19,28);c.lineTo(-5,17);c.lineTo(-18,10);c.lineTo(-24,0);c.closePath();c.clip();
    c.drawImage(assets.walk,115,12,56,64,-26,-34,56,64);
    c.translate(0,-6);
    stroke('#191226',2.4,-12,-2,6,0,26,0);
    polygon('#111329',1,-2,21,-1,19,7,15,10,7,10,3,7);
    polygon('#151528',21,-1,25,-1,24,5,21,7);
    stroke('#75aac2',1,5,0,14,0,8,6);
    stroke('#456187',1,17,1,11,7);
    c.restore();
    // Bent elbow, forearm, then the thumb in front of the folder.
    const handX=32-17*folderLift,handY=110-35*folderLift;
    stroke('#31172b',25,58,66,62,94,handX,handY);
    stroke('#aa4e3e',21,58,66,62,94,handX,handY);
    stroke(skin,17,58,65,62,91,handX,handY-2);
    stroke(light,3,61,72,65,86,handX,handY-8);
    polygon('#0b4650',34,35,47,43,73,36,77,64,43,72);
    polygon('#1c9e96',36,32,49,39,70,34,74,60,44,68);
    stroke('#4bc9b2',2,45,65,74,58);
    flower(56,51,5);flower(67,40,3);
    c.save();c.translate(handX,handY);c.rotate(-.14-.09*folderLift);
    folder(-28,-9,65,0);
    rounded('#5a2731',-10,-12,24,27,6);rounded(skin,-9,-11,21,23,5);
    for(let j=0;j<4;j++){
      rounded('#823832',-17+j,-11+j*5,19,6,3);
      rounded(j===0?light:skin,-16+j,-11+j*5,19,4,2)
    }
    c.restore();c.restore()
  }

  function passengers(t){
    c=cabin;cabinWall(t);
    peekingPetrov(t);
    c.save();c.translate(2*vanX,0);c.scale(-1,1);
    seat();seatedPassenger(0,-1,t);armrests();c.restore();
    seat();sleeper(t);
    armrests();
    // Let the viewer see the empty aisle for a beat before Petrov pops out.
    const pull=ease((t-cue.cabin-.25)/(cue.wide-cue.cabin-.25));
    const w=148+332*pull;
    const x=98*(1-pull),y=54*(1-pull);
    c=screen;c.drawImage(cabin.canvas,x,y,w,w*9/16,0,0,640,360)
  }

  // Wide, bevelled director card on a pure black background.
  const glyphs={
    D:'M1 0H10L14 3V9L10 12H1Z', I:'M1 0V12', R:'M1 13V0H12L14 2V5L12 7H1M8 7L14 13',
    E:'M14 0H1V12H14M1 6H12', C:'M14 0H3L1 2V10L3 12H14',T:'M0 0H15M7.5 0V13',
    B:'M1 0H12L14 2V4L12 6H1M12 6L14 8V10L12 12H1V0',Y:'M0 0L7.5 7L15 0M7.5 7V13',
    A:'M0 13L7.5 0L15 13M3 8H12', S:'M14 0H3L1 2V4L3 6H12L14 8V10L12 12H1',
    U:'M1 0V10L3 12H12L14 10V0', N:'M1 13V0L14 12V-1'
  };
  function silverText(text,width,y,height){
    const advance=ch=>ch==='I'?7:ch===' '?10:20;
    const units=[...text].reduce((n,ch)=>n+advance(ch),-5);
    c.save();c.translate((640-width)/2,y);c.scale(width/units,height/12);
    c.strokeStyle=gradient(-1,15,'#bbbaca','#fff','#cacad1','#efeff5','#8b8b9b');
    c.lineWidth=1.85;c.lineJoin='round';c.lineCap='butt';
    c.shadowBlur=2;c.shadowColor='#edeaff88';
    for(const ch of text){
      if(glyphs[ch])c.stroke(new Path2D(glyphs[ch]));
      c.translate(advance(ch),0)
    }
    c.restore()
  }
  // The director's custom lettering is shared by all translations.
  const creditText={
    ru:{
      starring:'В ГЛАВНЫХ РОЛЯХ',cast:'АТИША И КОМИССАР ПЕТРОВ',
      dedication:'Посвящается моему другу Эмилю-Атише-Йонтену.'
    },
    en:{
      starring:'STARRING',cast:'ATISHA AND COMMISSAR PETROV',
      dedication:'Dedicated to my friend Emil-Atisha-Yonten.'
    }
  };
  function credits(t){
    c.save();
    if(t<30){
      c.globalAlpha=1-ease((t-29.54)/.46);
      silverText('DIRECTED BY',119,162,7.5);
      silverText('AYSUR SABIN',212,181,13);
    }else{
      const lang=document.documentElement.lang.toLowerCase().split('-')[0];
      const copy=creditText[lang]??creditText.ru;
      if(t<34.5){
        c.globalAlpha=ease((t-30)/.45)*(1-ease((t-34)/.5));
        c.letterSpacing='2px';
        label(copy.starring,320,167,11,'#d3d4de');
        label(copy.cast,320,196,18,'#f1f0f8')
      }else{
        c.globalAlpha=ease((t-34.5)/.65);
        c.letterSpacing='0.5px';
        label(copy.dedication,320,186,17,'#f1f0f8')
      }
    }
    c.restore()
  }
  const blackout=t=>ease((t-.12)/1.45);
  function paint(out,t){
    const songTime=t-cue.music;
    c=screen;box('#000',0,0,640,360);
    if(t<1.6&&assets.lastFrame){
      c.globalAlpha=1-blackout(t);c.drawImage(assets.lastFrame,0,0,640,360);c.globalAlpha=1
    }
    if(songTime>=0&&t<10.5){
      c.globalAlpha=ease(songTime/1.65)*(1-ease((t-9.87)/.63));
      porthole(songTime);
      c.globalAlpha=1
    }else if(t>=10.5){
      if(songTime<cue.cabin)takeoff(t-10.5);
      else if(songTime<cue.black)passengers(songTime);
      else if(songTime>=cue.title)credits(songTime);
      for(const cut of [10.5,cue.music+cue.cabin]){
        const fade=1-ease(Math.abs(t-cut)/.36);
        if(fade>0){c.globalAlpha=fade;box('#000',0,0,640,360);c.globalAlpha=1}
      }
    }
    out.imageSmoothingEnabled=false;out.drawImage(screen.canvas,0,0)
  }
  return {paint,blackout,cue,duration:cue.music+cue.end}
}

function victoryPlayer({dialog,assets,song,finish,from=0}){
  const film=createVictoryFilm(assets);
  const view=dialog.querySelector('canvas').getContext('2d');
  const startButton=dialog.querySelector('[data-start]');
  const skip=dialog.querySelector('[data-skip]');
  const replay=dialog.querySelector('[data-replay]');
  const exit=dialog.querySelector('[data-exit]');
  let frameId,started,playing=false,silent=false,session=0;
  function stop(){
    cancelAnimationFrame(frameId);
    session++;
    song.pause();
    playing=false
  }
  function startSong(){
    const current=session;
    playing=true;
    song.currentTime=Math.max(0,from-film.cue.music);
    song.play().catch(error=>{
      if(current!==session)return;
      if(error.name==='NotAllowedError'){
        stop();
        dialog.dataset.mode='start';
        startButton.hidden=false;
        skip.hidden=true;
        startButton.focus({preventScroll:true})
      }else silent=true
    })
  }
  function revealGame(opacity){
    dialog.style.backgroundColor='rgba(0,0,0,'+opacity+')';
    view.canvas.style.opacity=opacity<1?'0':'1'
  }
  function menu(){
    revealGame(1);
    stop();
    skip.hidden=true;
    replay.hidden=false;
    exit.hidden=!finish;
    dialog.dataset.mode='end';
    film.paint(view,film.duration);
    replay.focus({preventScroll:true})
  }
  function frame(now){
    let elapsed=from+(now-started)/1000;
    if(!playing&&elapsed>=film.cue.music)startSong();
    if(playing&&!silent){
      // The decoded song drives all cuts, even when frames are dropped.
      if(song.error)silent=true;
      else if(song.ended){menu();return}
      else elapsed=film.cue.music+song.currentTime
    }
    if(silent&&elapsed>=film.duration){menu();return}
    // Fade the live, uncropped game in place, including its HUD.
    if(!assets.lastFrame&&elapsed<1.6)revealGame(film.blackout(elapsed));
    else {
      if(view.canvas.style.opacity==='0')revealGame(1);
      film.paint(view,elapsed)
    }
    frameId=requestAnimationFrame(frame)
  }
  function play(){
    stop();
    silent=false;
    startButton.hidden=replay.hidden=exit.hidden=true;
    skip.hidden=false;
    dialog.dataset.mode='play';
    if(!dialog.open)dialog.showModal();
    view.canvas.focus({preventScroll:true});
    started=performance.now();
    frame(started)
  }
  function preview(){
    dialog.dataset.mode='start';
    film.paint(view,from?from+1.6:4.2);
    skip.hidden=replay.hidden=exit.hidden=true;
    startButton.hidden=false;
    dialog.showModal();
    startButton.focus({preventScroll:true})
  }
  startButton.onclick=replay.onclick=play;
  skip.onclick=menu;
  exit.onclick=()=>{stop();dialog.close();finish()};
  dialog.onkeydown=event=>event.stopPropagation();
  dialog.oncancel=event=>{
    event.preventDefault();
    if(dialog.dataset.mode==='play')menu();
    else if(finish)exit.click()
  };
  return {play,preview}
}
