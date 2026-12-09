// Timed day exams, quiz submit and results
'use strict';
function fmtTime(ms){
  ms=Math.max(0,ms);
  const t=Math.floor(ms/1000);
  const h=Math.floor(t/3600),m=Math.floor(t%3600/60),sec=t%60;
  return (h?h+':':'')+String(m).padStart(h?2:1,'0')+':'+String(sec).padStart(2,'0');
}
function examSpec(n,pool){
  const target=Math.min(75,40+2*n);
  const size=Math.max(10,Math.min(target,Math.floor(pool*0.85)));
  return{size,minutes:size<=50?60:90};
}
function examInfo(n){
  const pool=course.days.filter(d=>d.day<=n).reduce((a,d)=>a+d.masteryQuestions.length,0);
  const sp=examSpec(n,pool);
  return sp.size+' questions, '+sp.minutes+' min';
}
function makeExam(n){
  const all=course.days.filter(d=>d.day<=n).flatMap(d=>d.masteryQuestions);
  const spec=examSpec(n,all.length);
  const per=Math.max(1,Math.min(2,Math.floor(spec.size*0.5/n)));
  let list=[];
  for(let day=1;day<=n;day++){
    const dq=getDay(day).masteryQuestions;
    sample(dq,Math.min(per,dq.length)).forEach(q=>list.push(q));
  }
  list=list.slice(0,spec.size);
  const has=q=>list.some(x=>x.id===q.id);
  const cur=all.filter(q=>q.day===n&&!has(q));
  list=list.concat(sample(cur,Math.max(0,Math.min(spec.size-list.length,Math.ceil(spec.size*0.4)-list.filter(q=>q.day===n).length))));
  const hard=all.filter(q=>q.level==='hard'&&!has(q));
  list=list.concat(sample(hard,Math.max(0,Math.min(spec.size-list.length,Math.ceil(spec.size*0.4)-list.filter(q=>q.level==='hard').length))));
  const rest=all.filter(q=>!has(q));
  list=list.concat(sample(rest,Math.max(0,spec.size-list.length)));
  return{questions:shuffle(list.slice(0,spec.size)).map(q=>({...q,opts:shuffle(q.opts)})),minutes:spec.minutes};
}
function startExamTimer(){
  clearInterval(examTimer);
  examTimer=setInterval(()=>{
    if(!activeQuiz||!activeQuiz.deadline){
      clearInterval(examTimer);
      return;
    }
    const left=activeQuiz.deadline-Date.now();
    if(Math.floor(left/1000)%5===0)saveActive();
    const el=$('#examTimer');
    if(el)el.textContent=fmtTime(left);
    if(left<=0){
      clearInterval(examTimer);
      toast('Time is up. Test submitted.');
      submitQuiz();
    }
  },1000);
}
function startCumulative(n){
  if(!canOpenDay(n)){
    toast('Locked: pass the previous day exam (80% or more) first.');
    return;
  }
  if(!state.lessonDone[n]){
    toast('Complete the lesson and notebook tasks first.');
    return;
  }
  if(resumeActive('day',n))toast('Resumed your test: same questions, your answers are saved.');
  else{
    const ex=makeExam(n);
    activeQuiz={kind:'day',day:n,questions:ex.questions,minutes:ex.minutes,deadline:Date.now()+ex.minutes*60000,answers:{}};
    saveActive();
  }
  startExamTimer();
  renderQuiz();
  window.scrollTo(0,0);
}
function submitQuiz(){
  clearInterval(examTimer);
  const qz=activeQuiz;
  if(!qz)return;
  let score=0;
  const wrong=[];
  qz.questions.forEach((q,i)=>{
    if(qz.answers[i]===q.a)score++;
    else wrong.push(q);
  });
  const pct=Math.round(score/qz.questions.length*100);
  if(qz.kind==='kana'){
    state.kanaAttempts=state.kanaAttempts||[];
    state.kanaAttempts.push({date:todayISO(),score,pct,total:qz.questions.length});
    if(pct>=80){
      state.kanaPassed=true;
      toast('Kana foundation passed. Day 1 is ready.');
    }else toast(`Kana check ${pct}%. Review and retry.`);
    save();
    activeQuiz=null;
    clearActive();
    render();
    return;
  }
  if(qz.kind==='series'){
    state.seriesBest=state.seriesBest||{};
    state.seriesAttempts=state.seriesAttempts||[];
    state.seriesAttempts.unshift({k:qz.k,date:todayISO(),pct,score,total:qz.questions.length});
    state.seriesAttempts=state.seriesAttempts.slice(0,50);
    if((state.seriesBest[qz.k]||0)<pct)state.seriesBest[qz.k]=pct;
    wrong.forEach(q=>state.mistakes.unshift({id:`${Date.now()}-${Math.random()}`,date:todayISO(),day:qz.day,category:q.category,question:q.q,answer:q.a,explanation:q.explain||'',resolved:false}));
    recordStudy();
    save();
    const rs={day:qz.day,pct,score,total:qz.questions.length,wrong,series:qz.k};
    activeQuiz=null;
    clearActive();
    renderQuizResult(rs);
    return;
  }
  if(qz.kind==='special'){
    state.specialAttempts=state.specialAttempts||{};
    (state.specialAttempts[qz.k]=state.specialAttempts[qz.k]||[]).push({date:todayISO(),score,pct,total:qz.questions.length});
    state.specialPassed=state.specialPassed||{};
    wrong.forEach(q=>state.mistakes.unshift({id:`${Date.now()}-${Math.random()}`,date:todayISO(),day:qz.day,category:q.category,question:q.q,answer:q.a,explanation:q.explain||'',resolved:false}));
    if(pct>=85){
      state.specialPassed[qz.k]=true;
      toast(`Special Test ${qz.k} passed with ${pct}%.`);
      recordStudy();
    }else toast(`Special Test ${qz.k}: ${pct}%. 85% is needed.`);
    save();
    const rs={day:qz.day,pct,score,total:qz.questions.length,wrong,special:qz.k};
    activeQuiz=null;
    clearActive();
    renderQuizResult(rs);
    return;
  }
  const n=qz.day;
  state.attempts[n]=state.attempts[n]||[];
  state.attempts[n].push({date:todayISO(),score,pct,total:qz.questions.length});
  wrong.forEach(q=>{
    const m=/^What does (.+) mean\?$/.exec(q.q||'');
    if(q.category==='vocabulary'&&m)state.srs[m[1]]={due:todayISO(),interval:0,rating:'Again'};
  });
  wrong.forEach(q=>state.mistakes.unshift({id:`${Date.now()}-${Math.random()}`,date:todayISO(),day:n,category:q.category,question:q.q,answer:q.a,explanation:q.explain||'',resolved:false}));
  if(pct>=80){
    state.passDates=state.passDates||{};
    if(!state.passDates[n])state.passDates[n]=todayISO();
    if(!state.completedDays.includes(n))state.completedDays.push(n);
    state.completedDays.sort((a,b)=>a-b);
    toast(`Day ${n} passed with ${pct}%.`);
    recordStudy();
  }else toast(`Day ${n}: ${pct}%. Review mistakes and retry; next day stays locked.`);
  save();
  const result={day:n,pct,score,total:qz.questions.length,wrong};
  activeQuiz=null;
  clearActive();
  renderQuizResult(result);
}
function renderQuizResult(r){
  if(r.series){
    const ok=r.pct>=80;
    $('#app').innerHTML=`<div class="hero"><div class="eyebrow">JLPT Test ${r.series} result</div><h1>${r.score}/${r.total} · ${r.pct}%</h1><p>${ok?'Target reached (80% or more). Your wrong questions are in the Mistake Notebook.':'Below the 80% target. Review the answers below, then retry later. This test does not block your days.'} This is a raw percentage, not the official JLPT scaled score.</p><div class="btn-row"><button class="btn" data-tab="tools">Back to Tools</button><button class="btn secondary" data-action="series-start" data-k="${r.series}">Retry</button></div></div>${r.wrong.map(q=>`<div class="card"><b>${q.raw?esc(q.q):kj(q.q)}</b><br>Correct: ${q.raw?esc(q.a):kj(q.a)}<br><span class="small">${esc(q.explain||'')}</span></div>`).join('')}`;
    window.scrollTo(0,0);
    return;
  }
  if(r.special){
    const ok=r.pct>=85;
    $('#app').innerHTML=`<div class="hero"><div class="eyebrow">Special test result</div><h1>${r.score}/${r.total} · ${r.pct}%</h1><p>${ok?`Special Test ${r.special} passed. Day ${Math.min(35,r.day+1)} is now unlocked.`:'85% is needed. Review the answers below, then retry. The next day stays locked.'}</p><div class="btn-row"><button class="btn" data-tab="learn">Back to course</button>${ok?'':`<button class="btn secondary" data-action="start-special" data-k="${r.special}">Retry special test</button>`}</div></div>${r.wrong.map(q=>`<div class="card"><b>${q.raw?esc(q.q):kj(q.q)}</b><br>Correct: ${q.raw?esc(q.a):kj(q.a)}<br><span class="small">${esc(q.explain||'')}</span></div>`).join('')}`;
    window.scrollTo(0,0);
    return;
  }
  $('#app').innerHTML=`<div class="hero"><div class="eyebrow">Mastery test result</div><h1>${r.score}/${r.total} · ${r.pct}%</h1><p>${r.pct>=80?`Day ${r.day} is mastered. Day ${Math.min(35,r.day+1)} is now unlocked.`:'The 80% threshold was not reached. The next day stays locked and this day repeats until you pass. Review the explanations and retry.'}</p><div class="btn-row"><button class="btn" data-action="learn-day" data-day="${r.day}">Review Day ${r.day}</button><button class="btn secondary" data-action="retry-quiz" data-day="${r.day}">Retry test</button><button class="btn ghost" data-action="home">Home</button></div></div><div class="card"><h3>Questions to review (${r.wrong.length})</h3>${r.wrong.length?r.wrong.map(q=>`<div class="list-item"><b>${esc(q.q)}</b><p class="small">Correct: ${esc(q.a)}</p><p class="small">${esc(q.explain||'Review the lesson section for this topic.')}</p></div>`).join(''):'No incorrect answers. Great work.'}</div>`;
}
