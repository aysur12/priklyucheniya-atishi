'use strict';

const menuHome = $('menuHome');
const menuLanguage = opening.querySelector('.language-switch');
const continueButton = $('continueGame');
const newButton = $('newGame');
let returnFocus = null;

function refreshMenu(){
  const ready = state !== 'loading';
  const paused = state === 'pause';
  const resume = paused || hasProgress;
  continueButton.disabled = !ready || !resume;
  newButton.disabled = !ready;
  const primary = resume ? continueButton : newButton;
  menuHome.prepend(primary);
  for(const button of [newButton,continueButton]){
    button.classList.toggle('primary',button===primary);
  }
  $('saveName').textContent = paused ? (gatePreview ? gateTitle() : levels[level])
    : hasProgress ? levels[checkpoint.level] : '';
  const credits = creditText[document.documentElement.lang];
  $('menuStarring').textContent = credits.starring;
  $('menuCast').textContent = credits.cast;
  $('menuDedication').textContent = credits.dedication;
  $('menuFull').hidden = fullButton.hidden;
  $('menuFull').textContent = fullButton.textContent;
  $('menuVolume').value = soundRange.value;
  $('menuValue').textContent = soundRange.value + '%';
}

function showMenuPane(pane, focus){
  for(const item of opening.querySelectorAll('.menu-pane'))item.hidden = item !== pane;
  if(pane === $('menuSettings'))pane.querySelector('h2').after(menuLanguage);
  else if(menuLanguage.parentElement !== opening)opening.append(menuLanguage);
  if(opening.open) (focus || pane.querySelector('h2')).focus({preventScroll:true});
}

function openMainMenu(){
  held.clear();
  setVolumePanel(false);
  refreshMenu();
  if(!opening.open)opening.showModal();
  showMenuPane(menuHome,menuHome.querySelector('.primary'));
}

function showSubmenu(id, from){
  returnFocus = from;
  showMenuPane($(id));
}

function backToHome(){
  showMenuPane(menuHome,returnFocus);
}

function startNewGame(){
  if(hasProgress)saveCheckpoint(0,0);
  begin(0);
  state='intro';
  noticeTime=0;
  $('card').classList.remove('paused');
  $('card').hidden=false;
  showInstructions();
  opening.close();
  $('go').focus();
}

$('toMenu').onclick=openMainMenu;
newButton.onclick=()=>{
  if(hasProgress || state==='pause') showSubmenu('menuConfirm',newButton);
  else startNewGame();
};
$('confirmNew').onclick=startNewGame;
continueButton.onclick=()=>{
  opening.close();
  audioStart();
  if(state==='pause')pause();
  else if(checkpoint.level===0)begin(0);
  else enterLevel(checkpoint.level);
  $('toMenu').blur();
};
$('openSettings').onclick=()=>showSubmenu('menuSettings',$('openSettings'));
$('openCredits').onclick=()=>showSubmenu('menuCredits',$('openCredits'));
$('menuVolume').oninput=()=>{
  soundRange.value=$('menuVolume').value;
  soundRange.dispatchEvent(new Event('input'));
  $('menuValue').textContent=soundRange.value+'%';
};
$('menuFull').onclick=()=>fullButton.click();
document.addEventListener('fullscreenchange',refreshMenu);
for(const button of opening.querySelectorAll('[data-back]'))button.onclick=backToHome;
opening.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    event.preventDefault();
    if(!event.repeat)opening.oncancel(event);
  }
});
opening.oncancel=event=>{
  event.preventDefault();
  if(menuHome.hidden)backToHome();
  else if(state==='pause')continueButton.click();
};
opening.addEventListener('gameready',()=>{
  refreshMenu();
  if(opening.open && !menuHome.hidden)menuHome.querySelector('.primary').focus();
});
gameLanguage.bind(refreshMenu);
if(state==='intro' && opening.open)menuHome.querySelector('.primary').focus();
