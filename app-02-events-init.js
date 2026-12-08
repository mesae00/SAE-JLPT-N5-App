// Global event handlers, theme, app start-up and main render
'use strict';
document.addEventListener('click',e=>{
  const nav=e.target.closest('[data-tab]');
  if(nav){
    setTab(nav.dataset.tab);
    return;
  }
  const tool=e.target.closest('[data-tool]');
  if(tool){
    toolTab=tool.dataset.tool;
    render();
    return;
  }
  const action=e.target.closest('[data-action]');
  if(action){
    handleAction(action.dataset.action,action.dataset);
    return;
  }
  const day=e.target.closest('[data-day]');
  if(day){
    const n=Number(day.dataset.day);
    if(canOpenDay(n)){
      selectedDay=n;
      setTab('learn');
    }else toast(`Day ${n} is locked. Check the date and previous mastery test.`);
    return;
  }
});
document.addEventListener('input',e=>{
  if(e.target.id==='dictSearch')renderDictionaryResults(e.target.value);
  if(e.target.id==='mistakeSearch')renderMistakeResults(e.target.value);
  if(e.target.id==='kanjiSearch')renderKanjiResults(e.target.value);
  if(e.target.id==='grammarSearch')renderGrammarResults(e.target.value);
});
document.addEventListener('change',e=>{
  if(e.target.id==='plannerMinutes'){
    state.studyMinutes=Number(e.target.value);
    save();
    render();
  }
  if(e.target.id==='startDate'){
    state.startDate=e.target.value;
    save();
    render();
  }
  if(e.target.id==='themeSelect'){
    state.theme=e.target.value;
    applyTheme();
    save();
  }
  if(e.target.id==='backupFile'&&e.target.files?.[0])importBackup(e.target.files[0]);
});
function applyTheme(){
  document.documentElement.classList.toggle('dark',state.theme==='dark');
}
function init(){
  try{
    state={...DEFAULT_STATE,...JSON.parse(localStorage.getItem(STORE)||'{}')};
  }catch(e){
    state={...DEFAULT_STATE};
  }
  if(!state.startDate)state.startDate=todayISO();
  if(!state.attempts)state.attempts={};
  if(!state.lessonDone)state.lessonDone={};
  if(!state.srs)state.srs={};
  if(!state.mistakes)state.mistakes=[];
  if(!state.mockHistory)state.mockHistory=[];
  applyTheme();
  fetch('./course.json').then(r=>{
    if(!r.ok)throw new Error('Course file missing');
    return r.json();
  }).then(d=>{
    course=d;
    save();
    $('#offlineStatus').textContent=navigator.onLine?'Offline-ready':'Offline';
    if('serviceWorker'in navigator){
      const hadSW=!!navigator.serviceWorker.controller;
      let reloaded=false;
      navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
      navigator.serviceWorker.addEventListener('controllerchange',()=>{
        if(!hadSW||reloaded)return;
        reloaded=true;
        location.reload();
      });
    }
    render();
  }).catch(err=>{
    $('#app').innerHTML=`<div class="card"><h2>Course data could not load</h2><p>${esc(err.message)}. Make sure index.html and course.json are in the same folder on your HTTPS host.</p></div>`;
  });
}
function render(){
  if(!course)return;
  applyTheme();
  const root=$('#app');
  if(activeTab==='home')root.innerHTML=renderHome();
  else if(activeTab==='learn')root.innerHTML=renderLearn();
  else if(activeTab==='tools')root.innerHTML=renderTools();
  else if(activeTab==='listen')root.innerHTML=renderListen();
  else if(activeTab==='progress')root.innerHTML=renderProgress();
  else if(activeTab==='about')root.innerHTML=renderAbout();
}
