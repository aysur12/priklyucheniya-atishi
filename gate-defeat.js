const paradeDialog=document.getElementById('parade');
const paradeFilm=document.getElementById('paradeFilm');
const paradeMarch=9.7,paradeEnd=14.85,paradeTempo=1.875;
const paradeFaceCue=2.74;
let paradeSteps=null;
let paradeTime=0;
let paradeAir=null;

function paradeEase(t){
  const u=Math.max(0,Math.min(1,t));
  return u*u*(3-2*u)
}

function paintParade(c,t){
  const light=paradeEase((t-.75)/1.14)*(1-paradeEase((t-paradeMarch)/4.85));
  c.save();
  c.fillStyle='#000';
  c.fillRect(0,0,640,360);
  if(light>0){
    paradeYard.draw(c,t,paradeEase,paradeMarch);
    c.globalAlpha=1-light;
    c.fillStyle='#000';
    c.fillRect(0,0,640,360)
  }
  c.restore()
}

function prepareParadeSteps(){
  // Soft staggered soles and a short reflected thump, locked to the contact frames.
  const rate=sound.sampleRate,buffer=sound.createBuffer(1,Math.ceil(rate*4.9),rate);
  const samples=buffer.getChannelData(0);
  let seed=127;
  const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1};
  for(let n=1;n<10;n++){
    const at=n/paradeTempo;
    for(let i=0;i<9;i++){
      const offset=Math.floor((at+(noise()+1)*.02+(i>6 ? .115 : 0))*rate);
      let low=0;
      const weight=.082*(i>6 ? .3 : 1)*(1-paradeEase((at-1.6)/3.4));
      for(let j=0;j<rate*.25&&j+offset<samples.length;j++){
        const s=j/rate;
        low+=.18*(noise()-low);
        samples[j+offset]+=weight*(Math.sin(s*(620-920*s))*Math.exp(-24*s)+low*4*Math.exp(-32*s)+noise()*.3*Math.exp(-90*s))
      }
    }
  }
  return buffer
}

let paradeFootfalls=null;
function syncParadeSteps(t){
  if(!masterGain||paradeSteps||t<paradeMarch||t>=paradeMarch+4.9)return;
  paradeSteps=sound.createBufferSource();
  paradeSteps.buffer=paradeFootfalls??=prepareParadeSteps();
  paradeSteps.connect(masterGain);
  paradeSteps.start(0,t-paradeMarch)
}

function stopParadeAir(){
  if(paradeSteps){
    paradeSteps.stop();
    paradeSteps.disconnect();
    paradeSteps=null
  }
  if(!paradeAir)return;
  paradeAir.stop();
  paradeAir.disconnect();
  paradeAir=null
}

function playParadeAir(){
  stopParadeAir();
  if(!masterGain)return;
  const noise=sound.createBuffer(1,sound.sampleRate*2,sound.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  paradeAir=sound.createBufferSource();
  paradeAir.buffer=noise;
  paradeAir.loop=true;
  const start=sound.currentTime;
  const filter=sound.createBiquadFilter();
  filter.type='bandpass';
  filter.Q.value=.85;
  filter.frequency.setValueAtTime(420,start);
  filter.frequency.linearRampToValueAtTime(1280,start+1.35);
  filter.frequency.exponentialRampToValueAtTime(250,start+3.1);
  const gain=sound.createGain();
  for(const [offset,value] of [[0,0],[.45,0],[1.3,.16],[2.65,.015],[6,.055],[8,.11],[12,0]]){
    gain.gain.linearRampToValueAtTime(value,start+offset)
  }
  paradeAir.connect(filter).connect(gain).connect(masterGain);
  paradeAir.start();
  paradeAir.stop(start+12)
}

function playGateDefeat(){
  const replay=paradeDialog.open;
  paradeSong.pause();
  paradeSong.currentTime=0;
  clearAura();
  held.clear();
  state='parade';
  paradeTime=0;
  $('paradeSkip').hidden=false;
  $('paradeReplay').hidden=true;
  $('paradeRetry').hidden=true;
  paradeFilm.setAttribute('aria-label',tr('Поражение у выхода B17',"Defeat at Gate B17"));
  paradeDialog.style.opacity=replay?1:0;
  paintParade(paradeFilm.getContext('2d'),0);
  if(!replay)paradeDialog.showModal();
  $('paradeSkip').focus({preventScroll:true});
  playParadeAir()
}

function previewGateDefeat(){
  begin(2,true);
  hp=0;hud();
  render();
  playGateDefeat()
}

function updateGateDefeat(dt){
  if(document.hidden)return;
  if(paradeTime>=paradeEnd&&$('paradeSkip').hidden)return;
  const before=paradeTime;
  paradeTime+=dt;
  // The song has its own ending, several seconds after the picture fades out.
  if(before<paradeFaceCue&&paradeTime>=paradeFaceCue)paradeSong.play().catch(()=>{});
  syncParadeSteps(paradeTime);
  if(paradeDialog.style.opacity!=='1')paradeDialog.style.opacity=paradeEase(paradeTime/.5);
  if(paradeTime>=paradeEnd&&!$('paradeSkip').hidden){
    paradeFilm.setAttribute('aria-label',tr('Командир кричит. Атиша марширует в первом ряду на плацу. Кадр гаснет.',"The commander shouts. Atisha marches in the front rank on the parade ground. The scene fades to black."));
    $('paradeSkip').hidden=true;
    $('paradeReplay').hidden=false;
    $('paradeRetry').hidden=false;
    $('paradeRetry').focus({preventScroll:true})
  }
  paintParade(paradeFilm.getContext('2d'),paradeTime)
}

function skipParade(){
  if(state!=='parade'||paradeTime>=paradeEnd)return;
  stopParadeAir();
  paradeDialog.style.opacity=1;
  paradeTime=paradeEnd;
  updateGateDefeat(0)
}

document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&paradeDialog.open)stopParadeAir()
});
paradeDialog.onkeydown=event=>event.stopPropagation();
paradeDialog.oncancel=event=>{event.preventDefault();skipParade()};
document.getElementById('paradeStart').onclick=()=>{
  audioStart();
  $('paradeStart').hidden=true;
  previewGateDefeat()
};
document.getElementById('paradeSkip').onclick=skipParade;
document.getElementById('paradeReplay').onclick=()=>{
  audioStart();
  playGateDefeat()
};
document.getElementById('paradeRetry').onclick=()=>{
  paradeSong.pause();
  stopParadeAir();
  paradeDialog.close();
  state='lost';
  proceed()
};
