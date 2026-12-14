'use strict';

const storyIntro = document.getElementById('storyIntro');
const storyImage = document.getElementById('storyImage');
const storyCaption = document.getElementById('storyCaption');
const storyNotice = document.getElementById('storyNotice');
const storyNext = document.getElementById('storyNext');
const storySkip = document.getElementById('storySkip');

const storyBeats = [
 {scene:'meditation', caption:'В батарее тихонько щёлкает. На подоконнике между кружкой и геранью белеет вершина Кайласа. Атиша сидит у окна и считает вдохи. Семь… Восемь…'},
 {scene:'envelope', caption:'На девятом вдохе — три коротких стука. Из-под двери выскальзывает конверт. Атиша поднимает его с пола. Шаги почтальона затихают на лестнице.'},
 {scene:'envelope', caption:'Красный листок дрожит в руках. Атиша начинает сначала. Раз, два, три… На счёт «пять» он вдруг понимает, что считает удары сердца.', notice:true},
 {scene:'packing', caption:'«Пора включать поросёнка Петю, — шепчет Атиша. — Летим в Дели». Первым в сумку летит паспорт. За ним — любимая чаша для подаяний.'},
 {scene:'entrance', caption:'«Вы должны сами сделать усилие, Татхагаты лишь указывают путь», — вспоминает Атиша слова из «Дхаммапады». «А бежать, стало быть, мне». Он оглядывается на подъезд и прибавляет ходу. До аэропорта ещё через всю Москву.'}
];

const petrovBeats = [
 {scene:'phone-ring', caption:'Из-за крыш выглядывает кремлёвская звезда. Звонок с незнакомого номера. «Эмиль Валерьевич? — слышит Атиша. — Я у вашего подъезда. Вы далеко?»'},
 {scene:'phone-call', caption:'«Да я уже у Красной площади! А вы, простите, кто?» В трубке тихо усмехаются. «Военный комиссар Петров. Вы пока отдышитесь. Я подъеду».'},
 {scene:'patrol-radio', caption:'За углом хрипит рация. «Всем постам. Красная площадь. Монах в очках, с оранжевой сумкой…» Атиша замирает. «Далеко. Можно же было просто сказать „далеко“».'}
];

const airportBeats = [
 {scene:'train', caption:'За окном аэроэкспресса плывут огни Москвы. Атиша снова считает вдохи. Восемь… Девять… Невольно прислушивается. Только стук колёс. Десять.'},
 {scene:'departures', caption:'Шереметьево. Атиша в третий раз пробегает глазами по табло. Наконец-то! Дели. Идёт посадка. «Успел», — выдыхает он.'},
 {scene:'shoulder', caption:'«Я тоже», — отзывается знакомый голос у самого уха. На плечо Атиши ложится тяжёлая ладонь. «Ну что, Эмиль Валерьевич, отдышались?»'},
 {scene:'petrov-airport', caption:'Петров протягивает ручку. «Одна подпись — и вы свободны. До завтра».\n«Но я буддийский монах! Я дал обет не причинять вреда ничему живому!»'},
 {scene:'chaplain', caption:'«Монах?» Петров расплывается в улыбке. «А я-то вас в инструкторы записал. Зачеркнём. Будете боевым капелланом!»'},
 {scene:'escape', caption:'«КЕРГИЛОВ! СТОЯТЬ!» К выходу на посадку мчится Атиша. За ним — Петров. За Петровым — всё, что лежало в красной папке.'}
];

const gateBeats = [
 {scene:'last-call', caption:'«Последний вызов на рейс в Дели. Пассажиров просят срочно пройти к выходу B17». До выхода двадцать шагов. Атиша успевает сделать девятнадцать.', alt:'Атиша бежит к выходу B17. За стеклом его ждёт самолёт.'},
 {scene:'gate-petrov', caption:'На двадцатом — Петров. Он ослабляет галстук и усмехается. «Помните, Эмиль Валерьевич, я вам советовал отдышаться? Теперь моя очередь».', alt:'Запыхавшийся Петров преграждает путь к самолёту. Под мышкой у него красная папка.'},
 {scene:'gate-bowl', caption:'Атиша достаёт из сумки чашу для подаяний.\n— Отпустите меня, товарищ комиссар. Привязанность — источник страданий.', alt:'Атиша спокойно смотрит на Петрова, держа перед собой медную чашу с узором из лепестков лотоса.'},
 {scene:'gate-refusal', caption:'— От привязанностей я вас избавлю. Начнём со свободы.', alt:'Петров наклоняется вплотную к Атише и сквозь зубы отвечает ему, глядя прямо в глаза.'}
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
  const {scene,caption,notice,alt}=beats[step];
  if(alt){
   storyImage.setAttribute('role','img');
   storyImage.setAttribute('aria-label',alt)
  }else{
   storyImage.removeAttribute('role');
   storyImage.removeAttribute('aria-label')
  }
  storyImage.style.backgroundImage=`url("art/atisha-${scene}.png")`;
  const next=beats[step+1];
  if(next&&next.scene!==scene)new Image().src=`art/atisha-${next.scene}.png`;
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
