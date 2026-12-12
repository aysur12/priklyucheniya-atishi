'use strict';

const storyIntro = document.getElementById('storyIntro');
const storyImage = document.getElementById('storyImage');
const storyCaption = document.getElementById('storyCaption');
const storyNotice = document.getElementById('storyNotice');
const storyNext = document.getElementById('storyNext');
const storySkip = document.getElementById('storySkip');

const storyBeats = [
 {scene:'meditation', caption:'На улице Бебеля зажигают фонари. Атиша сидит у окна и медитирует. На обороте открытки с Кайласом — строка из «Дхаммапады»: «Вы должны сами сделать усилие, Татхагаты лишь указывают путь».'},
 {scene:'envelope', caption:'Три коротких стука. Из-под двери показывается угол конверта. Пока Атиша поднимается с ковра, почтальон уже спускается по лестнице.'},
 {scene:'envelope', caption:'Бумага дрожит у Атиши в руках. Он пробует медленно выдохнуть и вдруг прислушивается. Шаги за дверью уже стихли, а он всё ждёт нового стука.', notice:true},
 {scene:'packing', caption:'Атиша быстро собирает вещи: паспорт и свою любимую чашу для подаяний. «Пора включать поресёнка Петю и бежать отсюда», — говорит он вполголоса.'},
 {scene:'entrance', caption:'Дверь подъезда захлопывается за спиной. До аэропорта ещё через всю Москву. Атиша поправляет сумку и пускается бегом.'}
];

const petrovBeats = [
 {scene:'phone-ring', caption:'У Атиши в руке загорается телефон. Номер незнакомый. Он отвечает на бегу. «Эмиль Валерьевич, вы ещё дома?»'},
 {scene:'phone-call', caption:'«Нет, уже к Красной площади подхожу. А кто это?» Атиша останавливается. «Комиссар Петров. Спасибо, дальше я сам». Короткие гудки.'},
 {scene:'patrol-radio', caption:'За углом трещит рация. «Красная площадь. Монах в очках, оранжевая сумка». Полицейский у кремлёвской стены поднимает голову.'}
];

const airportBeats = [
 {scene:'train', caption:'В аэроэкспрессе Атиша кладёт сумку на колени и закрывает глаза. Впервые за весь вечер ему удаётся досчитать до десяти вдохов.'},
 {scene:'departures', caption:'Шереметьево. Атиша находит на табло рейс в Дели. Посадка уже идёт. «Успел!»'},
 {scene:'shoulder', caption:'На плечо Атиши ложится тяжёлая рука. Знакомый голос произносит у самого уха: «Эмиль Валерьевич! А я вас по всей Москве ищу!»'},
 {scene:'petrov-airport', caption:'— Комиссар Петров. Собственной персоной. Распишитесь вот здесь.\n— Но я буддийский монах! Я дал обет не причинять вреда живым существам!'},
 {scene:'chaplain', caption:'Петров на секунду задумывается и расплывается в улыбке.\n— Так это же прекрасно! Будете боевым капелланом!'},
 {scene:'escape', caption:'Атиша срывается с места. Из папки Петрова веером летят бумаги.\n— КЕРГИЛОВ! А ну стоять!'}
];

function playStoryIntro(onFinish, playKnock, beats=storyBeats, lastButton='На улицу', title='Конверт под дверью'){
 storyIntro.setAttribute('aria-label',title);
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
  const {scene,caption,notice}=beats[step];
  storyImage.style.backgroundImage=`url("art/atisha-${scene}.png")`;
  storyCaption.textContent=caption;
  storyNotice.hidden=!notice;
  storyNext.textContent=step===beats.length-1?lastButton:'Дальше';
  if(playKnock && step===1)knocks=[0,170,340].map(delay=>setTimeout(playKnock,delay));
 }
 function advance(){
  step++;
  if(step===beats.length)finish();
  else showBeat();
 }
 storyNext.onclick=advance;
 storySkip.onclick=finish;
 storyIntro.oncancel=event=>{event.preventDefault();finish()};
 storyIntro.showModal();
 showBeat();
}

storyIntro.addEventListener('keydown',event=>event.stopPropagation());
