// JLPT test series, PDF mock center, special tests, kanji mode
'use strict';
var examTimer=null;
var SPECIAL_DAYS=[7,14,21,28,35];
var SERIES_NOTE=1;
var _qi=null;
function qIndex(){
  if(!_qi){
    _qi={};
    course.days.forEach(d=>d.masteryQuestions.forEach(q=>{
      _qi[q.id]=q;
    }));
  }
  return _qi;
}
function makeSeries(k){
  const t=course.tests[k-1],qi=qIndex();
  return{questions:t.items.filter(it=>qi[it.id]).map(it=>({...qi[it.id],part:it.part,opts:shuffle(qi[it.id].opts)})),minutes:t.minutes};
}
function startSeries(k){
  const t=course.tests&&course.tests[k-1];
  if(!t)return;
  if(!isDone(t.unlockDay)){
    toast('Unlocks after you pass the Day '+t.unlockDay+' exam.');
    return;
  }
  if(resumeActive('series',t.unlockDay,k))toast('Resumed your test: same questions, your answers are saved.');
  else{
  const sr=makeSeries(k);
  activeQuiz={kind:'series',k,day:t.unlockDay,questions:sr.questions,minutes:sr.minutes,deadline:Date.now()+sr.minutes*60000,answers:{}};
  saveActive();
  }
  startExamTimer();
  renderQuiz();
  window.scrollTo(0,0);
}
function renderSeries(){
  const T=course.tests||[];
  return `<div class="card"><h3>JLPT-format Test Series</h3><p class="small">10 timed tests (3 Intermediate, 4 Hard, 3 Advanced) in the JLPT order: Vocabulary (kanji reading, orthography, vocabulary, paraphrase), then Grammar and Reading. 60 minutes each, target 80% or more. They unlock as you finish the course and do not block your days. All questions are original.</p></div>${T.map(t=>{const open=isDone(t.unlockDay),best=(state.seriesBest||{})[t.k];return `<div class="card"><b>Test ${t.k} · ${esc(t.level)}</b><div class="small">${t.items.length} questions · ${t.minutes} min · ${open?'unlocked':'unlocks after Day '+t.unlockDay}${best!==undefined?' · best '+best+'%':''}</div><div class="small">${esc(t.parts)}</div><button class="btn tiny" data-action="series-start" data-k="${t.k}">${open?'Start test':'Locked'}</button></div>`;}).join('')}`;
}
var PM_V=[['Mondai 1 · Kanji reading',12],['Mondai 2 · Orthography',8],['Mondai 3 · Contextual vocabulary',10],['Mondai 4 · Paraphrase',5]];
var PM_G=[['Mondai 1 · Grammar form',16],['Mondai 2 · Sentence composition (★)',5],['Mondai 3 · Text grammar',5],['Mondai 4 · Short comprehension',3],['Mondai 5 · Mid-size comprehension',2],['Mondai 6 · Information retrieval',1]];
var PM_L=[['Mondai 1 · Task-based listening',7],['Mondai 2 · Key points',6],['Mondai 3 · Utterance expressions',5],['Mondai 4 · Quick response',6]];
var PDF_MOCKS=[
{id:'m1',name:'N5 Mock 1 (Sakura Nihongo Gakko)',when:'Suggested: after Day 14',sections:[{name:'Vocabulary (文字・語彙)',min:20,parts:PM_V,key:[4,1,3,3,2,1,2,4,3,2,2,2,2,1,4,1,2,1,1,1,1,4,4,3,1,2,2,2,1,2,3,2,4,1,1]},{name:'Grammar + Reading (文法・読解)',min:40,parts:PM_G,key:[4,2,3,1,2,3,4,1,4,1,4,4,1,2,3,1,1,1,3,1,3,1,2,4,1,3,3,2,1,3,3,2]}]},
{id:'m4',name:'N5 Mock 4 (2012 December paper)',when:'Suggested: after Day 21',sections:[{name:'Vocabulary (文字・語彙)',min:20,parts:PM_V,key:[3,4,1,2,3,1,2,1,1,4,4,4,1,3,2,2,3,2,4,4,1,3,3,4,2,4,2,3,4,1,3,1,2,3,2]},{name:'Grammar + Reading (文法・読解)',min:40,parts:PM_G,key:[4,1,4,3,4,2,2,1,4,4,3,2,1,2,3,2,1,3,2,1,4,1,2,3,4,2,4,4,3,2,3,3]},{name:'Listening (聴解)',min:30,parts:PM_L,key:[2,2,3,3,4,2,3,2,4,4,3,1,1,1,2,3,3,1,2,3,1,3,2,2]}]},
{id:'m5',name:'N5 Mock 5 (2010-2011 paper)',when:'Suggested: after Day 28',sections:[{name:'Vocabulary (文字・語彙)',min:20,parts:[['Mondai 1 · Kanji reading',10],['Mondai 2 · Orthography',8],['Mondai 3 · Contextual vocabulary',10],['Mondai 4 · Paraphrase',5]],key:[2,4,1,2,2,3,4,2,2,3,1,2,3,4,4,1,3,1,4,3,1,1,3,2,1,4,2,4,3,1,2,3,4]},{name:'Grammar + Reading (文法・読解)',min:40,parts:PM_G,key:[2,3,2,4,3,2,3,1,3,3,1,1,4,2,4,1,4,1,4,2,2,4,2,4,3,1,2,3,4,4,3,2]},{name:'Listening (聴解)',min:30,parts:PM_L,key:[2,2,3,3,1,4,4,4,3,2,4,1,3,1,3,2,3,2,1,1,2,3,3,1]}]},
{id:'m6',name:'N5 Mock 6 (2013 July paper)',when:'Suggested: after Day 35',sections:[{name:'Vocabulary (文字・語彙)',min:20,parts:PM_V,key:[2,1,3,1,1,2,2,2,3,3,4,2,1,4,3,3,3,1,2,3,4,4,1,4,1,1,2,3,4,2,2,4,3,4,4]},{name:'Grammar + Reading (文法・読解)',min:40,parts:PM_G,key:[3,2,4,2,3,3,4,1,3,1,2,1,4,2,1,4,1,3,2,4,4,2,1,4,2,3,2,3,1,3,4,4]},{name:'Listening (聴解)',min:30,parts:PM_L,key:[4,1,1,2,3,4,2,3,1,4,3,2,2,1,3,3,2,3,3,3,1,3,2,2]}]}];
var pm=null,pmView='list';
function pmAdvice(label){
  const m=[['Kanji reading','Revise kanji readings: Tools > Kanji, and the kanji-reading questions in your day exams.'],['Orthography','Practise writing words in kanji and katakana spelling (copy them in your notebook).'],['Contextual','Revise vocabulary by topic: flashcards in Tools.'],['Paraphrase','Practise synonyms and antonyms; read the dialogue explanations.'],['Grammar form','Redo the particle lab and the grammar comparisons.'],['Sentence composition','Practise word-order questions: verb last, particle right after its noun.'],['Text grammar','Read the Day readings and notice connectors (でも, だから, それから).'],['comprehension','Read the Day readings slowly; underline times, places and numbers.'],['Information retrieval','Practise reading notices and tables: find the condition first.'],['listening','Replay the listening playlist and note numbers, times and places.'],['Key points','Replay the listening playlist and note the key point of each talk.'],['Utterance','Practise short replies out loud: Tools > Conversation.'],['Quick response','Practise short replies out loud: Tools > Conversation.']];
  const f=m.find(x=>label.includes(x[0]));
  return f?f[1]:'Review this part in your PDF and the matching day lessons.';
}
function pmParseKey(t){
  return (t||'').replace(/[^1-4]/g,'').split('').map(Number);
}
function pmOpen(id){
  const mk=PDF_MOCKS.find(x=>x.id===id);
  if(!mk)return;
  pm={mock:mk,sec:0,ans:{}};
  pmView='sheet';
  render();
  window.scrollTo(0,0);
}
function pmCustom(){
  const q=id=>(document.querySelector(id)||{}).value||'';
  const secs=[['Vocabulary',20,q('#pmKeyV')],['Grammar + Reading',40,q('#pmKeyG')],['Listening',30,q('#pmKeyL')]].map(([n,m,t])=>({name:n,min:m,key:pmParseKey(t)})).filter(x=>x.key.length);
  if(!secs.length){
    toast('Paste the answer key digits (1-4) for at least one section.');
    return;
  }
  secs.forEach(x=>{
    x.parts=[['All questions',x.key.length]];
  });
  pm={mock:{id:'custom',name:q('#pmName')||'My own mock',sections:secs},sec:0,ans:{}};
  pmView='sheet';
  render();
  window.scrollTo(0,0);
}
function pmSubmit(){
  if(!pm)return;
  const mk=pm.mock;
  const res=[];
  let tot=0,good=0;
  const wrongList=[];
  mk.sections.forEach((sc,si)=>{
    let n=0,sg=0;
    const parts=[];
    let qn=0;
    (sc.parts||[]).forEach(([label,cnt])=>{
      let pg=0;
      for(let i=0;i<cnt;i++){
        const k=sc.key[qn];
        const a=pm.ans[si+'-'+qn];
        if(a===k){
          pg++;
        }else if(k!==undefined)wrongList.push({sec:sc.name,part:label,q:qn+1,chose:a||'-',right:k});
        qn++;
      }
      parts.push({label,correct:pg,total:cnt});
      sg+=pg;
      n+=cnt;
    });
    res.push({name:sc.name,score:sg,total:n,parts});
    tot+=n;
    good+=sg;
  });
  const pct=tot?Math.round(good/tot*100):0;
  const rec={date:todayISO(),id:mk.id,name:mk.name,score:good,total:tot,pct,sections:res};
  state.pdfMocks=state.pdfMocks||[];
  state.pdfMocks.unshift(rec);
  state.pdfMocks=state.pdfMocks.slice(0,30);
  wrongList.slice(0,60).forEach(w=>state.mistakes.unshift({id:'pm-'+Date.now()+'-'+Math.random(),date:todayISO(),day:0,category:'mock',question:mk.name+' · '+w.sec+' · '+w.part+' · Q'+w.q,answer:'Correct answer: '+w.right,explanation:'You chose '+w.chose+'. Find this question in your PDF and redo it.',resolved:false}));
  save();
  pmView='result';
  pm.rec=rec;
  render();
  window.scrollTo(0,0);
}
function renderPdfMock(){
  if(pmView==='sheet'&&pm){
    const mk=pm.mock,si=pm.sec,sc=mk.sections[si];
    let qn=0;
    const rows=sc.parts.map(([label,cnt])=>{
      let h='<div class="card"><b>'+esc(label)+'</b>';
      for(let i=0;i<cnt;i++){
        const key=si+'-'+qn;
        h+='<div class="pm-row"><span class="small">Q'+(qn+1)+'</span> '+[1,2,3,4].map(v=>'<button class="btn secondary tiny pmb'+(pm.ans[key]===v?' selected':'')+'" data-action="pm-ans" data-key="'+key+'" data-v="'+v+'">'+v+'</button>').join(' ')+'</div>';
        qn++;
      }
      return h+'</div>';
    }).join('');
    return `<div class="hero"><div class="eyebrow">PDF Mock answer sheet</div><h2>${esc(mk.name)}</h2><p class="small">Solve the test in your own PDF (${sc.min} minutes for this section), then tap your answers here. Section ${si+1} of ${mk.sections.length}: <b>${esc(sc.name)}</b></p><div class="btn-row">${mk.sections.map((x,i)=>`<button class="btn ${i===si?'':'secondary'} tiny" data-action="pm-sec" data-i="${i}">${esc(x.name)}</button>`).join('')}</div></div>${rows}<div class="btn-row"><button class="btn" data-action="pm-submit">Submit and see analysis</button><button class="btn secondary" data-action="pm-back">Back</button></div>`;
  }
  if(pmView==='result'&&pm&&pm.rec){
    const r=pm.rec;
    const weak=[].concat(...r.sections.map(x=>x.parts.map(p=>({...p,sec:x.name})))).filter(p=>p.total).sort((a,b)=>a.correct/a.total-b.correct/b.total).slice(0,3);
    return `<div class="hero"><div class="eyebrow">PDF Mock result</div><h1>${r.score}/${r.total} · ${r.pct}%</h1><p class="small">${esc(r.name)}. This is a raw percentage, not the official JLPT scaled score.</p></div>${r.sections.map(x=>`<div class="card"><b>${esc(x.name)}: ${x.score}/${x.total}</b>${x.parts.map(p=>`<div class="small">${esc(p.label)}: ${p.correct}/${p.total}</div>`).join('')}</div>`).join('')}<div class="card"><h3>Weakest parts and what to do</h3>${weak.map(p=>`<p class="small"><b>${esc(p.label)}</b> (${p.correct}/${p.total}): ${esc(pmAdvice(p.label))}</p>`).join('')}<p class="small">Your wrong questions were added to the Mistake Notebook.</p></div><div class="btn-row"><button class="btn" data-action="pm-back">Back to PDF mocks</button></div>`;
  }
  return `<div class="card"><h3>PDF Mock Center</h3><p class="small">Practise the tests in your own PDFs. Solve a paper in the PDF, enter your answers here, and the app scores it, shows your weak Mondai and saves your wrong questions to the Mistake Notebook. The app stores only answer numbers, not the questions.</p></div>${PDF_MOCKS.map(m=>`<div class="card"><b>${esc(m.name)}</b><div class="small">${m.sections.map(x=>esc(x.name)+' '+x.key.length+' q').join(' · ')}</div><div class="small">${esc(m.when)}</div><button class="btn tiny" data-action="pm-open" data-id="${m.id}">Open answer sheet</button></div>`).join('')}<div class="card"><h3>Any other PDF</h3><p class="small">Paste the answer key digits from the PDF's answer page (digits 1-4, spaces allowed).</p><input id="pmName" placeholder="Name, e.g. Mock 7"><input id="pmKeyV" placeholder="Vocabulary key"><input id="pmKeyG" placeholder="Grammar + Reading key"><input id="pmKeyL" placeholder="Listening key (optional)"><button class="btn tiny" data-action="pm-custom">Open answer sheet</button></div>${(state.pdfMocks||[]).slice(0,8).map(r=>`<p class="small">${esc(r.date)} · ${esc(r.name)} · ${r.score}/${r.total} (${r.pct}%)</p>`).join('')}`;
}
function specialIndex(day){
  return SPECIAL_DAYS.indexOf(day)+1;
}
var _kd=null;
function kanjiDayMap(){
  if(!_kd){
    _kd={};
    (course.kanji||[]).forEach(k=>{
      _kd[k.character]=k.day;
    });
  }
  return _kd;
}
function kjLimit(){
  let n=1;
  while(n<=35&&isDone(n))n++;
  return Math.min(35,n);
}
function kj(text){
  text=String(text);
  if(state.kanjiMode===false||!course.kanjiMap)return esc(text);
  const lim=kjLimit(),KM=course.kanjiMap,KD=kanjiDayMap();
  return text.split(/(\s+)/).map(tk=>{
    if(!tk.trim())return tk;
    const m=/^([「『（(]*)(.*?)([。、？！」』）)…]*)$/.exec(tk);
    const e=KM[m[2]];
    if(e&&e.need.every(c=>(KD[c]||99)<=lim)){
      const rest=e.k.slice(e.r.length);
      return esc(m[1])+'<ruby>'+esc(e.r)+'<rt>'+esc(e.rk)+'</rt></ruby>'+esc(rest)+esc(m[3]);
    }
    return esc(tk);
  }).join('');
}
function makeSpecial(k){
  const L=SPECIAL_DAYS[k-1],size=[50,60,70,80,90][k-1],minutes=[60,70,80,90,90][k-1];
  const all=course.days.filter(x=>x.day<=L).flatMap(x=>x.masteryQuestions);
  let pool=all.filter(q=>q.level==='hard');
  if(pool.length<size)pool=pool.concat(all.filter(q=>q.level==='medium'));
  const block=pool.filter(q=>q.day>L-7);
  let list=sample(block,Math.min(Math.ceil(size*0.3),block.length));
  const has=q=>list.some(x=>x.id===q.id);
  list=list.concat(sample(pool.filter(q=>!has(q)),Math.max(0,size-list.length)));
  return{questions:shuffle(list.slice(0,size)).map(q=>({...q,opts:shuffle(q.opts)})),minutes};
}
function startSpecial(k){
  const L=SPECIAL_DAYS[k-1];
  if(!k||!L||!isDone(L)){
    toast('Pass the Day '+L+' exam first.');
    return;
  }
  if(resumeActive('special',L,k))toast('Resumed your test: same questions, your answers are saved.');
  else{
    const sp=makeSpecial(k);
    activeQuiz={kind:'special',k,day:L,questions:sp.questions,minutes:sp.minutes,deadline:Date.now()+sp.minutes*60000,answers:{}};
    saveActive();
  }
  startExamTimer();
  renderQuiz();
  window.scrollTo(0,0);
}
function renderMockLog(){
  return `<div class="card"><h3>My PDF mock tests and kanji</h3><p class="small">Took a mock from your own PDFs? Write its name and your score here, for example: Mock 3 - Vocabulary 28/35, Grammar+Reading 24/40. (Official N5 sections: Vocabulary 20 min, Grammar+Reading 40 min, Listening 30 min.)</p><input id="mockLogText" placeholder="Mock name and score"><div class="btn-row"><button class="btn" data-action="add-mocklog">Save result</button><button class="btn secondary" data-action="toggle-kanji">Kanji mode: ${state.kanjiMode===false?'OFF':'ON'}</button></div>${(state.mockLog||[]).slice(0,8).map(x=>`<p class="small">${esc(x)}</p>`).join('')}</div>`;
}
