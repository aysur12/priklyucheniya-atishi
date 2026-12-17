'use strict';

const storyIntro = document.getElementById('storyIntro');
const storyImage = document.getElementById('storyImage');
const storyCaption = document.getElementById('storyCaption');
const storyNotice = document.getElementById('storyNotice');
const storyNext = document.getElementById('storyNext');
const storySkip = document.getElementById('storySkip');

const storyBeats = [
 {scene:'meditation', get caption(){return tr('В батарее тихонько щёлкает. На подоконнике между кружкой и геранью белеет вершина Кайласа. Атиша сидит у окна и считает вдохи. Семь… Восемь…',
  "The radiator ticks softly. Between a mug and a geranium on the windowsill, the white peak of Mount Kailash gleams. Atisha sits by the window, counting breaths. Seven… Eight…")}},
 {scene:'envelope', get caption(){return tr('На девятом вдохе — три коротких стука. Из-под двери выскальзывает конверт. Атиша поднимает его с пола. Шаги почтальона затихают на лестнице.',
  "On the ninth breath, three sharp knocks. An envelope slides under the door. Atisha picks it up as the postman’s footsteps fade down the stairs.")}},
 {scene:'envelope', get caption(){return tr('Красный листок дрожит в руках. Атиша начинает сначала. Раз, два, три… На счёт «пять» он вдруг понимает, что считает удары сердца.',
  "The slip of red paper trembles in his hands. Atisha starts over. One, two, three… At five, he realizes he’s counting heartbeats.")}, notice:true},
 {scene:'packing', get caption(){return tr('«Пора включать поросёнка Петю, — шепчет Атиша. — Летим в Дели». Первым в сумку летит паспорт. За ним — любимая чаша для подаяний.',
  "“Time to take a leaf out of Petya the Pig’s book,” Atisha whispers. “We’re flying to Delhi.” His passport goes into the bag first. Then his favorite alms bowl.")}},
 {scene:'entrance', get caption(){return tr('«Вы должны сами сделать усилие, Татхагаты лишь указывают путь», — вспоминает Атиша слова из «Дхаммапады». «А бежать, стало быть, мне». Он оглядывается на подъезд и прибавляет ходу. До аэропорта ещё через всю Москву.',
  "“You must make the effort yourselves. The Buddhas only show the way,” Atisha recalls from the Dhammapada. “So I’m the one who has to run.” He glances back at the door and picks up the pace. The airport is all the way across Moscow.")}}
];

const petrovBeats = [
 {scene:'phone-ring', get caption(){return tr('Из-за крыш выглядывает кремлёвская звезда. Звонок с незнакомого номера. «Эмиль Валерьевич? — слышит Атиша. — Я у вашего подъезда. Вы далеко?»',
  "A Kremlin star peeks over the rooftops. His phone rings. Unknown number. “Emil Valeryevich? I’m outside your building. Are you far away?”")}},
 {scene:'phone-call', get caption(){return tr('«Да я уже у Красной площади! А вы, простите, кто?» В трубке тихо усмехаются. «Военный комиссар Петров. Вы пока отдышитесь. Я подъеду».',
  "“I’m practically at Red Square! Sorry, who’s this?” A quiet chuckle. “Military Commissar Petrov. Take a moment to catch your breath. I’ll be right there.”")}},
 {scene:'patrol-radio', get caption(){return tr('За углом хрипит рация. «Всем постам. Красная площадь. Монах в очках, с оранжевой сумкой…» Атиша замирает. «Далеко. Можно же было просто сказать „далеко“».',
  "A radio crackles around the corner. “All units. Red Square. A monk with glasses and an orange bag…” Atisha freezes. “Far away. All I had to say was ‘far away.’”")}}
];

const airportBeats = [
 {scene:'train', get caption(){return tr('За окном аэроэкспресса плывут огни Москвы. Атиша снова считает вдохи. Восемь… Девять… Невольно прислушивается. Только стук колёс. Десять.',
  "The lights of Moscow drift past the Aeroexpress window. Atisha counts his breaths again. Eight… Nine… He catches himself listening. Just the clatter of wheels. Ten.")}},
 {scene:'departures', get caption(){return tr('Шереметьево. Атиша в третий раз пробегает глазами по табло. Наконец-то! Дели. Идёт посадка. «Успел», — выдыхает он.',
  "Sheremetyevo Airport. Atisha scans the departures board for the third time. There! Delhi. Boarding. “Made it,” he breathes.")}},
 {scene:'shoulder', get caption(){return tr('«Я тоже», — отзывается знакомый голос у самого уха. На плечо Атиши ложится тяжёлая ладонь. «Ну что, Эмиль Валерьевич, отдышались?»',
  "“So did I,” says a familiar voice in his ear. A heavy hand settles on his shoulder. “Well, Emil Valeryevich? Caught your breath?”")}},
 {scene:'petrov-airport', get caption(){return tr('Петров протягивает ручку. «Одна подпись — и вы свободны. До завтра».\n«Но я буддийский монах! Я дал обет не причинять вреда ничему живому!»',
  "Petrov holds out a pen. “One signature and you’re free to go. Until tomorrow.”\n“But I’m a Buddhist monk! I’ve sworn to do no harm to any living thing!”")}},
 {scene:'chaplain', get caption(){return tr('«Монах?» Петров расплывается в улыбке. «А я-то вас в инструкторы записал. Зачеркнём. Будете боевым капелланом!»',
  "“A monk?” Petrov breaks into a grin. “And here I put you down as an instructor. Let’s cross that out. You’ll be a combat chaplain!”")}},
 {scene:'escape', get caption(){return tr('«КЕРГИЛОВ! СТОЯТЬ!» К выходу на посадку мчится Атиша. За ним — Петров. За Петровым — всё, что лежало в красной папке.',
  "“KERGILOV! HALT!” Atisha races toward the gate. Right behind him, Petrov. Right behind Petrov, the entire contents of his red folder.")}}
];

const gateBeats = [
 {scene:'last-call', get caption(){return tr('«Последний вызов на рейс в Дели. Пассажиров просят срочно пройти к выходу B17». До выхода двадцать шагов. Атиша успевает сделать девятнадцать.',
  "“Final call for Delhi. All passengers, please proceed immediately to Gate B17.” Twenty steps to the gate. Atisha makes it nineteen.")}, get alt(){return tr('Атиша бежит к выходу B17. За стеклом его ждёт самолёт.',
  "Atisha runs toward Gate B17. His plane waits beyond the glass.")}},
 {scene:'gate-petrov', get caption(){return tr('На двадцатом — Петров. Он ослабляет галстук и усмехается. «Помните, Эмиль Валерьевич, я вам советовал отдышаться? Теперь моя очередь».',
  "On the twentieth, Petrov. He loosens his tie and smirks. “Remember when I told you to catch your breath, Emil Valeryevich? My turn.”")}, get alt(){return tr('Запыхавшийся Петров преграждает путь к самолёту. Под мышкой у него красная папка.',
  "An out-of-breath Petrov blocks the way, a red folder under his arm.")}},
 {scene:'gate-bowl', get caption(){return tr('Атиша достаёт из сумки чашу для подаяний.\n— Отпустите меня, товарищ комиссар. Привязанность — источник страданий.',
  "Atisha takes his alms bowl out of his bag.\n“Let me go, Comrade Commissar. Attachment is the root of suffering.”")}, get alt(){return tr('Атиша спокойно смотрит на Петрова, держа перед собой медную чашу с узором из лепестков лотоса.',
  "Atisha calmly faces Petrov, holding a copper bowl engraved with lotus petals.")}},
 {scene:'gate-refusal', get caption(){return tr('— От привязанностей я вас избавлю. Начнём со свободы.',
  "“I’ll rid you of your attachments. Starting with your freedom.”")}, get alt(){return tr('Петров наклоняется вплотную к Атише и сквозь зубы отвечает ему, глядя прямо в глаза.',
  "Petrov leans in, looks Atisha in the eye and speaks through clenched teeth.")}}
];

function playStoryIntro(onFinish, playKnock, beats=storyBeats, lastButton=tr('На улицу','Head outside'), title=tr('Конверт под дверью','The Envelope Under the Door')){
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
  storyNext.textContent=step===beats.length-1?lastButton:tr('Дальше','Next');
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
