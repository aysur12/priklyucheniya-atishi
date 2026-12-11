'use strict';

const storyIntro = document.getElementById('storyIntro');
const storyImage = document.getElementById('storyImage');
const storyCaption = document.getElementById('storyCaption');
const storyNotice = document.getElementById('storyNotice');
const storyNext = document.getElementById('storyNext');
const storySkip = document.getElementById('storySkip');

const storyBeats = [
 {panel:0, caption:'На улице Бебеля зажигают фонари. Атиша сидит у окна и медитирует. На обороте открытки с Кайласом — строка из «Дхаммапады»: «Вы должны сами сделать усилие, Татхагаты лишь указывают путь».'},
 {panel:1, caption:'Три коротких стука. Из-под двери показывается угол конверта. Пока Атиша поднимается с ковра, почтальон уже спускается по лестнице.'},
 {panel:1, caption:'Бумага дрожит у Атиши в руках. Он пробует медленно выдохнуть и вдруг прислушивается. Шаги за дверью уже стихли, а он всё ждёт нового стука.', notice:true},
 {panel:2, caption:'Атиша быстро собирает вещи: паспорт и свою любимую чашу для подаяний. «Пора включать поресёнка Петю и бежать отсюда», — говорит он вполголоса.'},
 {panel:3, caption:'Дверь подъезда захлопывается за спиной. До аэропорта ещё через всю Москву. Атиша поправляет сумку и пускается бегом.'}
];

function playStoryIntro(onFinish, playKnock){
 let step=0;
 let knocks=[];
 function clearKnocks(){
  for(const knock of knocks)clearTimeout(knock);
  knocks=[];
 }
 function finish(){
  clearKnocks();
  storyIntro.close();
  onFinish();
 }
 function showBeat(){
  clearKnocks();
  const {panel,caption,notice}=storyBeats[step];
  const scene=['meditation','envelope','packing','entrance'][panel];
  storyImage.style.backgroundImage=`url("art/atisha-${scene}.png")`;
  storyCaption.textContent=caption;
  storyNotice.hidden=!notice;
  storyNext.textContent=step===storyBeats.length-1?'На улицу':'Дальше';
  if(step===1)knocks=[0,170,340].map(delay=>setTimeout(playKnock,delay));
 }
 function advance(){
  step++;
  if(step===storyBeats.length)finish();
  else showBeat();
 }
 storyNext.onclick=advance;
 storySkip.onclick=finish;
 storyIntro.oncancel=event=>{event.preventDefault();finish()};
 storyIntro.showModal();
 showBeat();
}

storyIntro.addEventListener('keydown',event=>event.stopPropagation());
