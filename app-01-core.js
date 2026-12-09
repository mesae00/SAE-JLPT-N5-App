// Utilities, saved state, day-unlock logic, tab switching
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STORE = 'sae_jlpt_n5_progress_v4';
let course, state, activeTab='home', toolTab='dictionary', selectedDay=1, activeQuiz=null, mockTimer=null, recorder=null, recordingStream=null, recordedUrl=null, deferredInstall=null;
const DEFAULT_STATE = {version:4,startDate:null,kanaPassed:false,completedDays:[],lessonDone:{},attempts:{},quiz:null,learnedVocab:[],learnedKanji:[],srs:{},mistakes:[],favorites:[],listenedDays:[],scenarioChecks:{},studyMinutes:45,dailyGoal:1,streak:0,lastStudyDate:null,studyLog:{},theme:'light',mockHistory:[],n5Ready:false,readinessHistory:[],settings:{}};
function todayISO(){
  const d=new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function addDays(iso,n){
  const d=new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate()+n);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function daysBetween(a,b){
  return Math.floor((new Date(`${b}T12:00:00`)-new Date(`${a}T12:00:00`))/86400000);
}
function shuffle(a){
  const x=a.slice();
  for(let i=x.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [x[i],x[j]]=[x[j],x[i]];
  }
  return x;
}
function sample(a,n){
  return shuffle(a).slice(0,Math.min(n,a.length));
}
const ACTIVE_KEY=STORE+'_active';
function saveActive(){
  try{
    if(!activeQuiz||!['day','series','special','readiness'].includes(activeQuiz.kind))return;
    const q={...activeQuiz,savedAt:Date.now()};
    if(q.deadline)q.remaining=Math.max(0,q.deadline-Date.now());
    localStorage.setItem(ACTIVE_KEY,JSON.stringify(q));
  }catch(e){}
}
function clearActive(){
  try{localStorage.removeItem(ACTIVE_KEY);}catch(e){}
}
function resumeActive(kind,day,k){
  try{
    const q=JSON.parse(localStorage.getItem(ACTIVE_KEY)||'null');
    if(!q||q.kind!==kind||q.day!==day||(q.k||0)!==(k||0)||!q.questions||!q.questions.length)return false;
    if(Date.now()-q.savedAt>3*86400000){clearActive();return false;}
    if(q.remaining!=null)q.deadline=Date.now()+q.remaining;
    activeQuiz=q;
    return true;
  }catch(e){return false;}
}
window.addEventListener('pagehide',saveActive);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveActive();});
function save(){
  try{
    localStorage.setItem(STORE,JSON.stringify(state));
  }catch(e){
    toast('Browser storage full. Export a backup and clear old recordings.');
  }
}
function toast(m){
  const t=$('#toast');
  if(!t)return;
  t.textContent=m;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2200);
}
function getDay(n){
  return course.days[n-1];
}
function isDone(n){
  return state.completedDays.includes(n);
}
function openDate(n){
  let d=addDays(state.startDate,n-1);
  const p=state.passDates&&state.passDates[n-1];
  if(p){
    const x=addDays(p,1);
    if(x>d)d=x;
  }
  return d;
}
function canOpenDay(n){
  if(n<1||n>35)return false;
  if(n===1)return state.kanaPassed===true;
  if(!isDone(n-1))return false;
  const sk=specialIndex(n-1);
  return !sk||!!(state.specialPassed&&state.specialPassed[sk]);
}
function firstPendingDay(){
  for(let n=1;n<=35;n++)if(!isDone(n))return n;
  return 35;
}
function nextDueSrs(){
  const t=todayISO();
  return Object.entries(state.srs).filter(([k,v])=>v.due<=t).length;
}
function recordStudy(){
  const t=todayISO();
  if(state.lastStudyDate!==t){
    if(state.lastStudyDate && daysBetween(state.lastStudyDate,t)===1)state.streak++;
    else if(state.lastStudyDate!==t)state.streak=1;
    state.lastStudyDate=t;
  }
  state.studyLog[t]=(state.studyLog[t]||0)+1;
  save();
}
function setTab(tab){
  activeTab=tab;
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  render();
  window.scrollTo({top:0,behavior:'smooth'});
}
