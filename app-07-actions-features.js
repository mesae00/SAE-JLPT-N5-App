// Action dispatcher, flashcard rating, particle quiz, Sensei, speech, backup/import, recording, mock exam, readiness, N4
'use strict';
function handleAction(a,d){
  switch(a){
    case'home':setTab('home');
    break;
    case'continue':{const n=firstPendingDay();if(state.completedDays.length===35){
      startReadiness();
      break;
    }if(nextDueSrs()>0){
      toolTab='flashcards';
      setTab('tools');
    }else if(!canOpenDay(n)){
      if(!state.kanaPassed){
        setTab('learn');
      }else{
        toast('Pass the previous day exam (80% or more) to open this day.');
        setTab('home');
      }
    }else if(state.lessonDone[n]){
      startCumulative(n);
    }else{
      selectedDay=n;
      setTab('learn');
    }break;}case'kana':setTab('learn');
    break;
    case'kana-test':startKanaTest();
    break;
    case'roadmap':setTab('home');
    break;
    case'progress':setTab('progress');
    break;
    case'planner':renderPlanner();
    break;
    case'series-start':startSeries(Number(d.k));
    break;
    case'pm-open':pmOpen(d.id);
    break;
    case'pm-custom':pmCustom();
    break;
    case'pm-sec':if(pm){
      pm.sec=Number(d.i);
      render();
    }
    break;
    case'pm-ans':if(pm){
      pm.ans[d.key]=Number(d.v);
      document.querySelectorAll('[data-key="'+d.key+'"]').forEach(b=>b.classList.toggle('selected',b.dataset.v===String(d.v)));
    }
    break;
    case'pm-submit':pmSubmit();
    break;
    case'pm-back':pmView='list';
    render();
    break;
    case'start-special':startSpecial(Number(d.k));
    break;
    case'toggle-kanji':state.kanjiMode=state.kanjiMode===false;
    save();
    render();
    break;
    case'add-mocklog':{const v=($('#mockLogText')||{}).value;if(v&&v.trim()){
      state.mockLog=state.mockLog||[];
      state.mockLog.unshift(todayISO()+': '+v.trim());
      save();
      render();
    }break;}case'mark-lesson':state.lessonDone[d.day]=true;
    getDay(Number(d.day)).vocabulary.forEach(w=>{
      if(!state.srs[w])state.srs[w]={due:todayISO(),interval:0,rating:null};
    });
    recordStudy();
    toast('Lesson and notebook marked complete. Mastery test is ready.');
    save();
    render();
    break;
    case'start-quiz':startCumulative(Number(d.day));
    break;
    case'answer':if(activeQuiz){
      activeQuiz.answers[d.index]=d.option;
      saveActive();
      if(activeQuiz.kind==='particle')renderParticleQuiz();
      else renderQuiz();
    }
    break;
    case'submit-quiz':submitQuiz();
    break;
    case'cancel-quiz':clearInterval(examTimer);
    activeQuiz=null;
    clearActive();
    render();
    break;
    case'retry-quiz':startCumulative(Number(d.day));
    break;
    case'learn-day':selectedDay=Number(d.day);
    setTab('learn');
    break;
    case'show-answer':{const btn=document.activeElement;const next=btn?.parentElement?.nextElementSibling;if(next)next.classList.toggle('hidden');break;}case'speak-day':{const day=getDay(Number(d.day));speak(day.listening.dialogue);break;}case'speak-text':speak(d.text);
    break;
    case'mark-listened':{const n=Number(d.day);if(!state.listenedDays.includes(n))state.listenedDays.push(n);recordStudy();save();render();break;}case'add-card':{const w=d.word;if(!state.srs[w])state.srs[w]={due:todayISO(),interval:0,rating:null};toast(`${w} added to flashcard review.`);save();break;}case'reveal-card':state.flashcardRevealed=state.flashcardQueue?.[0];
    render();
    break;
    case'rate-card':rateFlashcard(d.rating);
    break;
    case'shuffle-cards':state.flashcardQueue=null;
    state.flashcardRevealed=null;
    save();
    render();
    break;
    case'favorite':{const w=d.word;state.favorites=state.favorites.includes(w)?state.favorites.filter(x=>x!==w):[...state.favorites,w];save();renderDictionaryResults($('#dictSearch')?.value||'');break;}case'mark-vocab':{const w=d.word;state.learnedVocab=state.learnedVocab.includes(w)?state.learnedVocab.filter(x=>x!==w):[...state.learnedVocab,w];save();render();break;}case'resolve-mistake':{const m=state.mistakes.find(x=>x.id===d.id);if(m)m.resolved=true;save();renderMistakeResults($('#mistakeSearch')?.value||'');break;}case'particle-quiz':startParticleQuiz();
    break;
    case'scenario-check':{const i=d.index;state.scenarioChecks[i]=!state.scenarioChecks[i];save();render();break;}case'open-scenarios':toolTab='scenarios';
    setTab('tools');
    break;
    case'sensei-ask':askSensei();
    break;
    case'kanji-learn':{const k=d.kanji;state.learnedKanji=state.learnedKanji.includes(k)?state.learnedKanji.filter(x=>x!==k):[...state.learnedKanji,k];save();renderKanjiResults($('#kanjiSearch')?.value||'');break;}case'export-backup':exportBackup();
    break;
    case'import-backup':$('#backupFile').click();
    break;
    case'progress-pdf':printReport();
    break;
    case'start-mock':startFullMock();
    break;
    case'mock-answer':if(state.mock){
      state.mock.answers[d.index]=d.option;
      renderMock();
    }
    break;
    case'mock-submit':finishMockSection();
    break;
    case'readiness':startReadiness();
    break;
    case'n4':renderN4();
    break;
    case'record-start':startRecording();
    break;
    case'record-stop':stopRecording();
    break;
    default:break;
  }
}
function rateFlashcard(rating){
  const word=state.flashcardQueue?.[0];
  if(!word)return;
  const intervals={Again:1,Hard:2,Good:4,Easy:7};
  const due=addDays(todayISO(),intervals[rating]);
  state.srs[word]={due,interval:intervals[rating],rating,lastReviewed:todayISO()};
  state.flashcardQueue.shift();
  state.flashcardRevealed=null;
  recordStudy();
  save();
  render();
}
function startParticleQuiz(){
  const p=sample(course.particles,1)[0];
  const opts=shuffle([p.p,...sample(course.particles.filter(x=>x.p!==p.p).map(x=>x.p),3)]);
  activeQuiz={kind:'particle',day:0,questions:[{q:`Which particle matches: ${p.usage}`,a:p.p,opts}],answers:{}};
  renderParticleQuiz();
}
function renderParticleQuiz(){
  const q=activeQuiz.questions[0];
  $('#app').innerHTML=`<div class="card"><h2>Particle quick check</h2><p>${esc(q.q)}</p>${q.opts.map(o=>`<button class="quiz-option ${activeQuiz.answers[0]===o?'selected':''}" data-action="answer" data-index="0" data-option="${o}">${o}</button>`).join('')}<div class="btn-row"><button class="btn" data-action="particle-submit">Check answer</button></div><div id="particleFeedback"></div></div>`;
}
// Extend action dispatch for particle quiz result.
const oldHandleAction=handleAction;
handleAction=function(a,d){
  if(a==='particle-submit'){
    const q=activeQuiz?.questions?.[0];
    const ans=activeQuiz?.answers?.[0];
    const p=course.particles.find(x=>x.p===q?.a);
    $('#particleFeedback').innerHTML=`<div class="feedback ${ans===q?.a?'good':'bad'}">${ans===q?.a?'Correct!':'Not quite.'} Correct particle: <b>${esc(q?.a)}</b>. ${esc(p?.usage||'')}</div>`;
    return;
  }
  oldHandleAction(a,d);
};
function askSensei(){
  const q=$('#senseiInput')?.value.trim();
  const box=$('#senseiAnswer');
  if(!q||!box)return;
  const s=q.toLowerCase();
  const v=course.vocabulary.find(x=>[x.word,x.reading,x.romaji,x.english].some(t=>String(t).toLowerCase()===s)||x.word.toLowerCase().includes(s));
  const k=course.kanji.find(x=>x.character===q||x.meaning.toLowerCase().includes(s));
  const g=course.days.flatMap(d=>d.grammar.map(x=>({...x,day:d.day}))).find(x=>[x.pattern,x.meaning,x.formation].some(t=>t.toLowerCase().includes(s))||s.includes(x.pattern.toLowerCase()));
  const p=course.particles.find(x=>x.p===q||x.meaning.toLowerCase().includes(s));
  let html='';
  if(v)html=`<b>${esc(v.word)}</b> (${esc(v.reading)} · ${esc(v.romaji)})<p>${esc(v.english)} — ${esc(v.hinglish)}</p><p class="small">Part of speech: ${esc(v.pos)} · Topic: ${esc(v.topic)}</p><p class="small">Example: ${esc(v.exampleJa)} / ${esc(v.exampleRomaji)}</p>`;
  else if(k)html=`<div class="kanji-char">${esc(k.character)}</div><b>${esc(k.meaning)}</b><p>On: ${esc(k.on)} · Kun: ${esc(k.kun)} · Strokes: ${k.strokeCount??'not listed'}</p><p>Example: ${esc(k.example)}</p>`;
  else if(g)html=`<b>${esc(g.pattern)} — Day ${g.day}</b><p>${esc(g.meaning)}</p><p>Formation: ${esc(g.formation)}</p><p>${esc(g.usage)}</p>${g.examples.map(x=>`<p>${esc(x.ja)}<br>${esc(x.romaji)}<br>${esc(x.hinglish)}</p>`).join('')}`;
  else if(p)html=`<b>${esc(p.p)} — ${esc(p.meaning)}</b><p>${esc(p.usage)}</p><p>${esc(p.example)} · ${esc(p.romaji)}</p><p>${esc(p.hinglish)}</p>`;
  else if(s.includes('は')&&s.includes('が'))html='<b>は vs が</b><p>は marks the topic: “as for X…”. が marks the grammatical subject or highlights new/focused information. Example: 私は学生です (I am a student); 猫がいます (There is a cat).</p>';
  else if(s.includes('に')&&s.includes('で'))html='<b>に vs で</b><p>に can mark a specific time, destination or existence location. で marks where an action takes place or the means used. Example: 学校にいます (at school / exists there); 学校で勉強します (study at school).</p>';
  else html='This offline helper only answers from bundled course entries. Try an exact word, kanji, particle (は / が / を / に / で) or grammar pattern. It does not use an online AI model.';
  box.innerHTML=html;
}
function speak(text){
  if(!('speechSynthesis'in window)){
    toast('This browser does not support text-to-speech.');
    return;
  }
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(String(text).replace(/[AB]:/g,''));
  u.lang='ja-JP';
  u.rate=.82;
  const voices=speechSynthesis.getVoices();
  const v=voices.find(x=>x.lang?.toLowerCase().startsWith('ja'));
  if(v)u.voice=v;
  u.onerror=()=>toast('Japanese voice is not available on this device.');
  speechSynthesis.speak(u);
}
function exportBackup(){
  const payload={app:'SAE-JLPT-N5-App',version:4,exportedAt:new Date().toISOString(),state};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  downloadBlob(blob,'SAE-JLPT-N5-progress-backup.json');
  toast('Progress backup exported.');
}
function downloadBlob(blob,name){
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download=name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function importBackup(file){
  const reader=new FileReader();
  reader.onload=()=>{
    try{
      const data=JSON.parse(reader.result);
      if(data.app!=='SAE-JLPT-N5-App'||data.version!==4||!data.state)throw new Error('Backup format or version is not recognised.');
      const s=data.state;
      if(!Array.isArray(s.completedDays)||typeof s.startDate!=='string'||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(s.startDate)||!s.attempts||typeof s.attempts!=='object'||!s.srs||typeof s.srs!=='object'||!Array.isArray(s.mistakes)||!Array.isArray(s.learnedVocab)||!Array.isArray(s.learnedKanji))throw new Error('Backup is missing required progress fields.');
      if(s.completedDays.some(n=>!Number.isInteger(n)||n<1||n>35)||s.learnedVocab.some(w=>typeof w!=='string')||s.learnedKanji.some(k=>typeof k!=='string'))throw new Error('Backup contains invalid progress values.');
      if(!confirm('Restore this backup? Current progress on this browser will be replaced.'))return;
      state={...DEFAULT_STATE,...s};
      save();
      toast('Backup restored.');
      render();
    }catch(e){
      toast(`Import failed: ${e.message}`);
    }
  };
  reader.readAsText(file);
}
function printReport(){
  const old=activeTab;
  const done=state.completedDays.length;
  const root=$('#app');
  root.innerHTML=`<div class="hero"><div class="eyebrow">SAE JLPT N5 · Progress report</div><h1>Study Progress Report</h1><p>Generated ${todayISO()} · Course start ${state.startDate}</p></div><div class="card"><h2>Summary</h2><p>Mastered days: ${done}/35 (${Math.round(done/35*100)}%)</p><p>Vocabulary marked learned: ${state.learnedVocab.length}/843</p><p>Kanji marked learned: ${state.learnedKanji.length}/${course.kanji.length}</p><p>Current streak: ${state.streak} days · Listening days: ${state.listenedDays.length}/35</p><p>Open mistakes: ${state.mistakes.filter(m=>!m.resolved).length}</p><p>N5 readiness: ${state.n5Ready?'Passed app readiness check':'Not yet passed'}</p></div><div class="card"><h2>Daily mastery record</h2>${course.days.map(d=>{const a=state.attempts[d.day]||[];const last=a[a.length-1];return `<p>Day ${d.day} — ${esc(d.title)}: ${isDone(d.day)?'Passed':'Pending'} · Attempts ${a.length} · Latest ${last?last.pct+'%':'—'}</p>`;}).join('')}</div><div class="card"><h2>Recent mock exams</h2>${state.mockHistory.slice(-10).reverse().map(m=>`<p>${m.date} · ${esc(m.label)}: ${m.score}/${m.total} (${m.pct}%)</p>`).join('')||'<p>No mocks yet.</p>'}</div><div class="card"><h2>Next actions</h2><p>Continue due flashcard revision, repair open mistakes, complete the next unlocked lesson and practise listening/speaking regularly.</p></div><div class="no-print btn-row"><button class="btn" data-print="1">Print / Save as PDF</button><button class="btn ghost" data-reload="1">Back to app</button></div>`;
  window.print();
}
function startRecording(){
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
    toast('Audio recording is not supported in this browser.');
    return;
  }
  navigator.mediaDevices.getUserMedia({audio:true}).then(stream=>{
    recordingStream=stream;
    recorder=new MediaRecorder(stream);
    const chunks=[];
    recorder.ondataavailable=e=>{
      if(e.data.size)chunks.push(e.data);
    };
    recorder.onstop=()=>{
      const blob=new Blob(chunks,{type:'audio/webm'});
      if(recordedUrl)URL.revokeObjectURL(recordedUrl);
      recordedUrl=URL.createObjectURL(blob);
      recordingStream?.getTracks().forEach(t=>t.stop());
      recordingStream=null;
      render();
      toast('Recording ready. Play it back and self-check.');
    };
    recorder.start();
    toast('Recording started. Speak your Japanese practice.');
  }).catch(()=>toast('Microphone permission was not granted.'))
}
function stopRecording(){
  if(recorder&&recorder.state!=='inactive')recorder.stop();
  else toast('No active recording.');
}
function generateMockQuestions(type,count){
  let pool=[];
  if(type==='vocab')pool=course.days.flatMap(d=>d.masteryQuestions).filter(q=>q.category==='vocabulary');
  else if(type==='grammar')pool=course.days.flatMap(d=>d.masteryQuestions).filter(q=>q.category==='grammar'||q.category==='reading');
  else pool=course.days.map(d=>({id:`listen-${d.day}`,day:d.day,category:'listening',q:`Listen and identify the main information: ${d.listening.question}`,a:d.listening.meaning,opts:[d.listening.meaning,...sample(course.days.filter(x=>x.day!==d.day).map(x=>x.listening.meaning),3)],explain:d.listening.playback,dialogue:d.listening.dialogue}));
  return sample(pool,count).map(q=>({...q,opts:shuffle(q.opts)}));
}
function startFullMock(){
  state.mock={sections:[{type:'vocab',label:'Vocabulary',minutes:20,count:20},{type:'grammar',label:'Grammar + Reading',minutes:40,count:25},{type:'listening',label:'Listening',minutes:30,count:15}],index:0,answers:{},results:[],questions:[],timeLeft:0};
  beginMockSection();
}
function beginMockSection(){
  if(mockTimer)clearInterval(mockTimer);
  const s=state.mock.sections[state.mock.index];
  state.mock.questions=generateMockQuestions(s.type,s.count);
  state.mock.answers={};
  state.mock.timeLeft=s.minutes*60;
  renderMock();
  mockTimer=setInterval(()=>{
    if(!state.mock)return;
    state.mock.timeLeft--;
    const el=$('#mockTimer');
    if(el)el.textContent=formatTime(state.mock.timeLeft);
    if(state.mock.timeLeft<=0)finishMockSection();
  },1000);
}
function formatTime(sec){
  return `${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
}
function renderMock(){
  const m=state.mock,s=m.sections[m.index];
  $('#app').innerHTML=`<div class="card"><span class="badge">JLPT-style original practice · Section ${m.index+1}/3</span><h2>${esc(s.label)}</h2><div class="timer" id="mockTimer">${formatTime(m.timeLeft)}</div><p class="small">${s.minutes} minutes · ${s.count} original practice questions. These are not official JLPT past questions.</p><p class="small">${Object.keys(m.answers).length}/${m.questions.length} answered</p></div>${m.questions.map((q,i)=>`<div class="card"><h3>${i+1}. ${q.raw?esc(q.q):kj(q.q)}</h3>${q.dialogue?`<div class="jp">${esc(q.dialogue)}</div><button class="btn ghost tiny" data-action="speak-text" data-text="${esc(q.dialogue)}">▶ Listen</button>`:''}${q.opts.map(o=>`<button class="quiz-option ${m.answers[i]===o?'selected':''}" data-action="mock-answer" data-index="${i}" data-option="${esc(o)}">${q.raw?esc(o):kj(o)}</button>`).join('')}</div>`).join('')}<div class="btn-row"><button class="btn" data-action="mock-submit">Submit section</button></div>`;
}
function finishMockSection(){
  if(!state.mock)return;
  if(mockTimer)clearInterval(mockTimer);
  const m=state.mock,s=m.sections[m.index];
  let score=0;
  m.questions.forEach((q,i)=>{
    if(m.answers[i]===q.a)score++;
  });
  m.results.push({label:s.label,score,total:m.questions.length,pct:Math.round(score/m.questions.length*100)});
  if(m.index<2){
    m.index++;
    beginMockSection();
  }else{
    const scoreAll=m.results.reduce((a,x)=>a+x.score,0),total=m.results.reduce((a,x)=>a+x.total,0),pct=Math.round(scoreAll/total*100);
    state.mockHistory.push({date:todayISO(),label:'Full timed N5-style mock (20/40/30)',score:scoreAll,total,pct,sections:m.results});
    recordStudy();
    save();
    state.mock=null;
    $('#app').innerHTML=`<div class="hero"><div class="eyebrow">Full mock completed</div><h1>${scoreAll}/${total} · ${pct}%</h1><p>Practice score only. Official JLPT uses scaled scores and separate section thresholds; this raw practice percentage is not an official result.</p></div><div class="card"><h3>Section results</h3>${m.results.map(x=>`<p>${esc(x.label)}: ${x.score}/${x.total} (${x.pct}%)</p>`).join('')}<button class="btn" data-action="progress">View progress</button></div>`;
  }
}
function startReadiness(){
  const pool=course.days.flatMap(d=>d.masteryQuestions);
  const hardR=pool.filter(q=>q.level==='hard'),easyR=pool.filter(q=>q.level!=='hard');
  const hn=Math.min(18,hardR.length);
  const qs=shuffle([...sample(hardR,hn),...sample(easyR,35-hn)]).map(q=>({...q,opts:shuffle(q.opts)}));
  if(resumeActive('readiness',35))toast('Resumed your check: same questions.');
  else{
    activeQuiz={kind:'readiness',day:35,questions:qs,answers:{}};
    saveActive();
  }
  renderQuiz();
  window.scrollTo(0,0);
}
// Extend quiz submit for final readiness, retaining the same cumulative test interface.
const originalSubmitQuiz=submitQuiz;
submitQuiz=function(){
  if(activeQuiz?.kind==='readiness'){
    const qz=activeQuiz;
    let score=0;
    qz.questions.forEach((q,i)=>{
      if(qz.answers[i]===q.a)score++;
      else state.mistakes.unshift({id:`${Date.now()}-${Math.random()}`,date:todayISO(),day:35,category:q.category,question:q.q,answer:q.a,explanation:q.explain||'',resolved:false});
    });
    const pct=Math.round(score/qz.questions.length*100);
    state.readinessHistory.push({date:todayISO(),score,total:qz.questions.length,pct});
    if(pct>=80)state.n5Ready=true;
    recordStudy();
    save();
    activeQuiz=null;
    clearActive();
    $('#app').innerHTML=`<div class="hero"><div class="eyebrow">N5 readiness check</div><h1>${pct}%</h1><p>${pct>=80?'Readiness check passed. Your N4 bridge roadmap is available.':'Not ready yet. Review the weak areas and repeat the assessment later.'}</p><button class="btn" data-action="progress">Back to progress</button></div>`;
    return;
  }
  originalSubmitQuiz();
};
function renderN4(){
  if(!state.n5Ready){
    toast('Pass the N5 readiness check first.');
    return;
  }
  const topics=['N4 grammar roadmap: plain forms in wider contexts','Potential verbs and giving/receiving','〜ながら and simultaneous actions','〜たり〜たりする','〜そうです (appearance / hearsay distinction)','〜てしまう','〜なければならない / なくてもいい','〜ほうがいい','〜かもしれない','〜でしょう','〜ので / 〜のに','〜ようになる / 〜ようにする','Relative clauses and longer noun modification','Expanded counters, expressions and reading','N4 listening and timed mock practice'];
  $('#app').innerHTML=`<div class="hero"><div class="eyebrow">After N5</div><h1>N4 Bridge Roadmap</h1><p>This is a roadmap only. It opens after your N5 readiness check; N4 lessons remain separate from the N5 course.</p></div><div class="card">${topics.map((t,i)=>`<div class="list-item"><b>${i+1}. ${esc(t)}</b><p class="small">Build from N5 vocabulary and grammar; study with examples, recall and original practice.</p></div>`).join('')}</div>`;
}
function renderParticlePracticeNote(){
  return '';
}
