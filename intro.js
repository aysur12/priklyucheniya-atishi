'use strict';

const storyIntro = document.getElementById('storyIntro');
const storyImage = document.getElementById('storyImage');
const storyCaption = document.getElementById('storyCaption');
const storyNotice = document.getElementById('storyNotice');
const storyNext = document.getElementById('storyNext');
const storySkip = document.getElementById('storySkip');

const storyBeats = [
 {panel:0, caption:'Улица Бебеля. На подоконнике открытка из Бодх-Гаи: «Твоё место всё ещё свободно».'},
 {panel:1, caption:'Три удара в дверь. Почтальон молча просовывает конверт под дверь и уходит.'},
 {panel:1, caption:'Атиша перечитывает предписание. За дверью стихают шаги.', notice:true},
 {panel:2, caption:'Атиша убирает паспорт и чашу в сумку. Пора включать поресёнка Петю и бежать отсюда.'},
 {panel:3, caption:'Атиша выбегает из подъезда. Следующая остановка — Шереметьево. Дальше — Индия.'}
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
  storyImage.classList.toggle('entrance',panel===3);
  storyImage.style.backgroundPosition=`${panel%2*100}% ${Math.floor(panel/2)*100}%`;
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
