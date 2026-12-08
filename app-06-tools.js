// Dictionary, flashcards, notebook, particles, kanji, grammar, backup, listen, planner, progress
'use strict';
function renderTools(){
  const tabs=[['dictionary','Dictionary'],['flashcards','Flashcards'],['mistakes','Mistakes'],['particles','Particle Lab'],['scenarios','Conversation'],['sensei','Offline Sensei'],['kanji','Kanji'],['grammar','Grammar'],['series','JLPT Tests'],['pdfmock','PDF Mocks'],['backup','Backup']];
  return `<div class="section-head"><div><span class="badge">Study tools</span><h2>Practice & reference tools</h2></div></div><div class="tool-tabs">${tabs.map(([k,v])=>`<button class="btn ${toolTab===k?'':'secondary'} tiny" data-tool="${k}">${v}</button>`).join('')}</div>${toolTab==='dictionary'?renderDictionary():toolTab==='flashcards'?renderFlashcards():toolTab==='mistakes'?renderMistakes():toolTab==='particles'?renderParticles():toolTab==='scenarios'?renderScenarios():toolTab==='sensei'?renderSensei():toolTab==='kanji'?renderKanji():toolTab==='grammar'?renderGrammar():toolTab==='pdfmock'?renderPdfMock():toolTab==='series'?renderSeries():renderBackup()}`;
}
function renderDictionary(){
  return `<div class="card"><h3>Offline Japanese dictionary</h3><p class="small">Search Japanese, kana, kanji, romaji or English meanings. This uses the bundled course data; it does not call an online API.</p><input id="dictSearch" class="search" placeholder="Search 日本語 / kana / romaji / meaning…"><div id="dictResults">${renderDictionaryResultsHTML('')}</div></div>`;
}
function renderDictionaryResultsHTML(q){
  const s=q.trim().toLowerCase();
  const found=course.vocabulary.filter(v=>!s||[v.word,v.reading,v.romaji,v.english,v.hinglish,v.topic,v.pos].join(' ').toLowerCase().includes(s)).slice(0,40);
  return found.length?found.map(v=>`<div class="vocab-row"><div><b>${esc(v.word)}</b><small>${esc(v.reading)} · ${esc(v.romaji)} · ${esc(v.pos)} · ${esc(v.topic)}</small><div class="small">${esc(v.english)} — ${esc(v.hinglish)}</div><div class="small">例: ${esc(v.exampleJa)} · ${esc(v.exampleRomaji)}</div><div class="small">${esc(v.exampleHinglish)}</div></div><button class="btn ghost tiny" data-action="favorite" data-word="${esc(v.word)}">${state.favorites.includes(v.word)?'★':'☆'}</button></div>`).join(''):`<p class="small">No matches. Try kana, kanji or a shorter search.</p>`;
}
function renderDictionaryResults(q){
  const el=$('#dictResults');
  if(el)el.innerHTML=renderDictionaryResultsHTML(q);
}
function renderFlashcards(){
  const due=Object.entries(state.srs).filter(([k,v])=>v.due<=todayISO()).map(([k,v])=>k);
  const openW=new Set(course.days.filter(d=>isDone(d.day)||canOpenDay(d.day)).flatMap(d=>d.vocabulary));
  const newWords=course.vocabulary.filter(v=>openW.has(v.word)&&!state.srs[v.word]).map(v=>v.word);
  const deck=[...due,...newWords].slice(0,20);
  if(!state.flashcardQueue||!state.flashcardQueue.length)state.flashcardQueue=deck;
  const current=state.flashcardQueue?.[0];
  if(!current)return `<div class="card"><h3>Flashcard review</h3><p>No cards are due right now. Add cards from the lesson or dictionary, or come back when their review date arrives.</p></div>`;
  const v=course.vocabulary.find(x=>x.word===current);
  const show=state.flashcardRevealed===current;
  return `<div class="card"><div class="section-head"><h3>Smart flashcards</h3><span class="badge">${due.length} due · ${state.flashcardQueue.length} in queue</span></div><div class="flashcard"><div class="front">${esc(current)}</div>${show?`<div class="back"><b>${esc(v?.reading||'')}</b><br>${esc(v?.romaji||'')}<br>${esc(v?.english||'')}<br><small>${esc(v?.hinglish||'')}</small></div>`:'<p class="small">Try to recall the reading and meaning before revealing.</p>'}</div><div class="btn-row"><button class="btn" data-action="reveal-card">${show?'Hide answer':'Reveal answer'}</button></div>${show?`<p class="small">Rate your recall:</p><div class="grid-actions"><button class="btn danger" data-action="rate-card" data-rating="Again">Again<br><small>1 day</small></button><button class="btn secondary" data-action="rate-card" data-rating="Hard">Hard<br><small>2 days</small></button><button class="btn secondary" data-action="rate-card" data-rating="Good">Good<br><small>4 days</small></button><button class="btn" data-action="rate-card" data-rating="Easy">Easy<br><small>7 days</small></button></div>`:''}<div class="btn-row"><button class="btn ghost" data-action="shuffle-cards">Shuffle / refresh queue</button></div></div>`;
}
function renderMistakes(){
  return `<div class="card"><div class="section-head"><h3>Mistake notebook</h3><span class="badge">${state.mistakes.filter(m=>!m.resolved).length} unresolved</span></div><p class="small">Wrong answers are saved with their day, topic, correct answer and explanation. Revisit until resolved.</p><input id="mistakeSearch" class="search" placeholder="Search mistake topics…"><div id="mistakeResults">${renderMistakeResultsHTML('')}</div></div>`;
}
function renderMistakeResultsHTML(q){
  const s=q.toLowerCase();
  const arr=state.mistakes.filter(m=>!m.resolved&&(!s||[m.question,m.answer,m.category].join(' ').toLowerCase().includes(s))).slice(0,100);
  return arr.length?arr.map(m=>`<div class="list-item"><span class="badge warn">Day ${m.day} · ${esc(m.category)}</span><p><b>${esc(m.question)}</b></p><p class="small">Correct: ${esc(m.answer)}</p><p class="small">${esc(m.explanation)}</p><button class="btn ghost tiny" data-action="resolve-mistake" data-id="${esc(m.id)}">Mark resolved</button></div>`).join(''):'<p class="small">No unresolved mistakes found.</p>';
}
function renderMistakeResults(q){
  const el=$('#mistakeResults');
  if(el)el.innerHTML=renderMistakeResultsHTML(q);
}
function renderParticles(){
  return `<div class="card"><h3>Particle mastery lab</h3><p class="small">Compare meaning, sentence role and common patterns. Use the examples, then test yourself.</p>${course.particles.map(p=>`<div class="example"><div class="kanji-char">${esc(p.p)}</div><b>${esc(p.meaning)}</b><p class="small">${esc(p.usage)}</p><div class="jp">${esc(p.example)}</div><div class="romaji">${esc(p.romaji)}</div><div class="hinglish">${esc(p.hinglish)}</div></div>`).join('')}<button class="btn" data-action="particle-quiz">Start particle quiz</button></div>`;
}
function renderDialogue(s,i){
  return `<div class="example"><b>${i+1}. ${esc(s.title)}</b> <span class="badge">${s.level==='hard'?'Hard dialogue':'Day '+s.day+' dialogue'}</span><p class="small"><b>Task:</b> ${esc(s.task)}</p>${s.lines.map(l=>`<div class="jp"><b>${esc(l.who)}:</b> ${kj(l.ja)}</div><div class="romaji">${esc(l.romaji)}</div><p class="small">${esc(l.hinglish)}</p>`).join('')}<div class="btn-row"><button class="btn secondary tiny" data-action="speak-text" data-text="${esc(s.ja)}">▶ Listen to all</button><button class="btn ghost tiny" data-action="scenario-check" data-index="${i}">${state.scenarioChecks[i]?'Practised ✓':'Mark practised'}</button></div></div>`;
}
function renderScenarios(){
  return `<div class="card"><h3>Real-life conversation practice</h3><p class="small">Read the Japanese line, check romaji and Hinglish, then repeat it aloud. Recording is optional and stays in this browser session.</p>${course.scenarios.map((s,i)=>s.lines?renderDialogue(s,i):`<div class="example"><b>${i+1}. ${esc(s.title)}</b><div class="jp">${kj(s.ja)}</div><div class="romaji">${esc(s.romaji)}</div><p>${esc(s.hinglish)}</p><div class="btn-row"><button class="btn secondary tiny" data-action="speak-text" data-text="${esc(s.ja)}">▶ Listen</button><button class="btn ghost tiny" data-action="scenario-check" data-index="${i}">${state.scenarioChecks[i]?'Practised ✓':'Mark practised'}</button></div></div>`).join('')}<div class="recording"><h3>Speaking recorder</h3><p class="small">Record yourself, play it back and use the self-check list. There is no automatic speech recognition or pronunciation score.</p><div class="btn-row"><button class="btn" data-action="record-start">Start recording</button><button class="btn secondary" data-action="record-stop">Stop recording</button></div><audio id="recordedAudio" controls class="${recordedUrl?'':'hidden'}" src="${recordedUrl||''}"></audio><ul class="small"><li>Did I pronounce each mora clearly?</li><li>Did I keep long vowels long?</li><li>Did I pronounce っ as a short pause?</li><li>Could I speak without reading romaji?</li></ul></div></div>`;
}
function renderSensei(){
  return `<div class="card"><h3>Offline Sensei Helper</h3><span class="badge">Local content only · No AI/API</span><p class="small">Ask about a vocabulary word, kanji, particle or grammar pattern. Sensei searches the bundled N5 course data and gives a prepared explanation. It is not an online AI chatbot.</p><input id="senseiInput" class="search" placeholder="Example: は vs が / あります / たべます"><div class="btn-row"><button class="btn" data-action="sensei-ask">Ask Sensei</button></div><div id="senseiAnswer" class="notice">Try a word or grammar topic from the course.</div></div>`;
}
function renderKanji(){
  return `<div class="card"><h3>Kanji study system</h3><p class="small">${course.kanji.length} course kanji entries. JLPT does not publish one fixed official N5 kanji list. Stroke counts and readings are study references; use the stroke-order reference for exact animated order where available.</p><input id="kanjiSearch" class="search" placeholder="Search kanji / meaning / reading…"><div id="kanjiResults">${renderKanjiResultsHTML('')}</div></div>`;
}
function renderKanjiResultsHTML(q){
  const s=q.toLowerCase();
  const arr=course.kanji.filter(k=>!s||[k.character,k.meaning,k.on,k.kun,k.example].join(' ').toLowerCase().includes(s)).slice(0,80);
  return arr.map(k=>`<div class="list-item kanji-card"><div class="kanji-char">${esc(k.character)}</div><div><b>${esc(k.meaning)}</b><p class="small">On: ${esc(k.on)} · Kun: ${esc(k.kun)}</p><p class="small">Stroke count: ${k.strokeCount??'not verified in bundled data'} · Example: ${esc(k.example)}</p><p class="small">${esc(k.mnemonic)}</p><p class="small">Common order rules: top-to-bottom, left-to-right, horizontal before vertical, outside before inside, and close an enclosure last. Character-specific exceptions exist.</p><p class="small">Stroke-order diagrams: <a href="https://kanjivg.tagaini.net/" target="_blank" rel="noopener noreferrer">KanjiVG reference</a></p><button class="btn ghost tiny" data-action="kanji-learn" data-kanji="${esc(k.character)}">${state.learnedKanji.includes(k.character)?'Learned ✓':'Mark learned'}</button></div></div>`).join('');
}
function renderKanjiResults(q){
  const el=$('#kanjiResults');
  if(el)el.innerHTML=renderKanjiResultsHTML(q);
}
function renderGrammar(){
  return `<div class="card"><h3>Grammar reference</h3><p class="small">Search all grammar points in the 35-day curriculum. No external grammar feed is required.</p><input id="grammarSearch" class="search" placeholder="Search pattern or explanation…"><div id="grammarResults">${renderGrammarResultsHTML('')}</div></div>`;
}
function renderGrammarResultsHTML(q){
  const s=q.toLowerCase();
  const arr=course.days.flatMap(d=>d.grammar.map(g=>({...g,day:d.day}))).filter(g=>!s||[g.pattern,g.meaning,g.formation,g.usage].join(' ').toLowerCase().includes(s)).slice(0,80);
  return arr.map(g=>`<div class="example"><span class="badge">Day ${g.day}</span><b>${esc(g.pattern)}</b><p>${esc(g.meaning)}</p><p class="small">Formation: ${esc(g.formation)}</p><p class="small">${esc(g.usage)}</p>${g.examples.slice(0,2).map(x=>`<div class="jp">${kj(x.ja)}</div><div class="romaji">${esc(x.romaji)}</div><p class="small">${esc(x.hinglish)}</p>`).join('')}</div>`).join('');
}
function renderGrammarResults(q){
  const el=$('#grammarResults');
  if(el)el.innerHTML=renderGrammarResultsHTML(q);
}
function renderBackup(){
  return `<div class="card"><h3>Backup, restore & study settings</h3><p class="small">Backup includes completed days, attempts, flashcards, due dates, mistakes, favourites, listening tracker, streak and preferences.</p><div class="btn-row"><button class="btn" data-action="export-backup">Export JSON backup</button><button class="btn secondary" data-action="import-backup">Import JSON backup</button></div><label class="field-label">Course start date (used for your streak and report only)</label><input id="startDate" type="date" class="field" value="${state.startDate}"><label class="field-label">Appearance</label><select id="themeSelect"><option value="light" ${state.theme==='light'?'selected':''}>Light</option><option value="dark" ${state.theme==='dark'?'selected':''}>Dark</option></select><p class="small">Changing the start date does not change unlocking and does not erase passed lessons.</p><button class="btn ghost" data-action="progress-pdf">Print progress report / Save as PDF</button></div>`;
}
function renderListen(){
  const n=Math.min(firstPendingDay(),35),d=getDay(n),p=course.playlist;
  return `<section class="hero"><div class="eyebrow">Listening lab</div><h1>Japanese listening practice</h1><p>Daily dialogue, device TTS where available, and your Nihongo Nook N5 listening playlist.</p><div class="btn-row"><a class="btn secondary" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Open YouTube playlist ↗</a></div></section><div class="card"><h3>${esc(p.title)}</h3><p class="small">${esc(p.note)} The playlist contains 59 videos according to your supplied notes; the count and individual video details have not been independently verified.</p><div class="video-frame"><button class="btn" data-yt-load="1">▶ Load video player (connects to YouTube)</button><iframe title="N5 Listening Practice playlist" data-yt="https://www.youtube-nocookie.com/embed/videoseries?list=PLkGU7DnOLgRMl-h4NxxrGbK-UdZHIXzKQ" hidden loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div><p class="small">The playlist is external and requires internet. Individual video details are not assigned to lessons unless verified.</p></div><div class="card"><h3>Daily listening task — Day ${n}</h3><div class="jp">${esc(d.listening.dialogue)}</div><div class="romaji">${esc(d.listening.romaji)}</div><p>${esc(d.listening.meaning)}</p><div class="btn-row"><button class="btn" data-action="speak-day" data-day="${n}">▶ Play device TTS</button><button class="btn secondary" data-action="mark-listened" data-day="${n}">${state.listenedDays.includes(n)?'Completed ✓':'Mark complete'}</button></div><p class="small">TTS is provided by the browser/device, not by a bundled native recording. If a Japanese voice is unavailable, use the linked playlist or read the script aloud.</p></div><div class="card"><h3>Listening tracker</h3><p class="small">Completed days: ${state.listenedDays.length}/35</p><div class="progress-track"><div class="progress-fill" style="width:${state.listenedDays.length/35*100}%"></div></div></div>`;
}
function renderPlanner(){
  const n=firstPendingDay();
  const due=nextDueSrs();
  const mins=state.studyMinutes;
  const tasks=[];
  if(due)tasks.push({name:`Review ${Math.min(due,20)} due flashcards`,time:Math.min(15,Math.round(mins*.2)),detail:'Use Again / Hard / Good / Easy honestly.'});
  if(canOpenDay(n)&&!state.lessonDone[n])tasks.push({name:`Continue Day ${n} lesson`,time:Math.round(mins*.35),detail:'Vocabulary, grammar, kanji and examples.'});
  else if(canOpenDay(n)&&state.lessonDone[n])tasks.push({name:`Day ${n} cumulative mastery test`,time:Math.round(mins*.2),detail:'Every earlier day appears in the test.'});
  tasks.push({name:'Notebook writing + active recall',time:Math.round(mins*.2),detail:'Write 5 sentences and copy target kanji 5 times.'});
  tasks.push({name:'Reading, listening and speaking',time:Math.round(mins*.2),detail:'Read the day passage, listen to the dialogue and shadow it.'});
  tasks.push({name:'Review mistakes and weak topics',time:Math.max(5,mins-tasks.reduce((a,x)=>a+x.time,0)),detail:'Clear one weak topic and mark resolved mistakes.'});
  $('#app').innerHTML=`<div class="card"><span class="badge">Automatic daily planner</span><h2>${mins}-minute study plan</h2><p class="small">The app prioritizes due revision, then the next unlocked lesson, writing and skills practice. Missed tasks remain due; completed lessons are never reset.</p>${tasks.map((t,i)=>`<div class="list-item"><b>${i+1}. ${esc(t.name)}</b><span class="pill">${t.time} min</span><p class="small">${esc(t.detail)}</p></div>`).join('')}<div class="btn-row"><button class="btn" data-action="continue">Start next task</button><button class="btn ghost" data-action="home">Back home</button></div></div>`;
}
function renderProgress(){
  const done=state.completedDays.length,latest=state.mockHistory.slice(-5).reverse();
  return `<section class="hero"><div class="eyebrow">Progress & readiness</div><h1>Your N5 learning record</h1><p>Track lesson mastery, recall, mistakes, mock tests and the final readiness check.</p><div class="btn-row"><button class="btn" data-action="progress-pdf">Print / Save progress PDF</button><button class="btn secondary" data-action="start-mock">Start full timed mock</button></div></section>${renderMockLog()}<div class="stat-grid"><div class="stat"><strong>${done}/35</strong><span>Days mastered</span></div><div class="stat"><strong>${state.mistakes.filter(m=>!m.resolved).length}</strong><span>Open mistakes</span></div><div class="stat"><strong>${state.streak}</strong><span>Current streak</span></div><div class="stat"><strong>${state.n5Ready?'Ready ✓':'In progress'}</strong><span>N5 readiness</span></div></div><div class="card"><h3>Skill coverage</h3><p class="small">Vocabulary marked learned: ${state.learnedVocab.length}/843</p><div class="progress-track"><div class="progress-fill" style="width:${state.learnedVocab.length/843*100}%"></div></div><p class="small">Kanji marked learned: ${state.learnedKanji.length}/${course.kanji.length}</p><div class="progress-track"><div class="progress-fill" style="width:${state.learnedKanji.length/course.kanji.length*100}%"></div></div><p class="small">Listening tracker: ${state.listenedDays.length}/35 days</p><div class="progress-track"><div class="progress-fill" style="width:${state.listenedDays.length/35*100}%"></div></div></div><div class="card"><h3>Daily cumulative mastery record</h3>${course.days.map(d=>{const a=state.attempts[d.day]||[];const last=a[a.length-1];return `<div class="list-item"><b>Day ${d.day}: ${esc(d.title)}</b><span class="badge ${isDone(d.day)?'good':'lock'}">${isDone(d.day)?'Passed':'Pending'}</span><p class="small">Attempts: ${a.length} · Latest: ${last?last.pct+'%':'—'}</p></div>`;}).join('')}</div><div class="card"><h3>Mock exam history</h3>${latest.length?latest.map(m=>`<div class="list-item"><b>${esc(m.date)} · ${esc(m.label)}</b><p class="small">${m.score}/${m.total} (${m.pct}%)</p></div>`).join(''):'<p class="small">No mock exams completed yet.</p>'}</div><div class="card"><h3>Official JLPT N5 scoring reference</h3><p class="small">Official scaled-score pass standard: 80/180 overall; at least 38/120 in Language Knowledge (Vocabulary/Grammar) + Reading; and at least 19/60 in Listening. This app's 80% day gate and raw mock percentages are separate practice metrics.</p><p class="small">Official section times: Vocabulary 20 min · Grammar + Reading 40 min · Listening 30 min.</p></div><div class="card"><h3>Final readiness assessment</h3><p class="small">Day 35 completion alone does not equal readiness. Run a mixed 35-question check across vocabulary, grammar, kanji, reading and listening. An 80% app score marks this course as ready; it does not guarantee an official JLPT result.</p><button class="btn" data-action="readiness" ${done<35?'disabled':''}>Start final readiness check</button>${state.n5Ready?'<p class="notice success">N5 course readiness check passed. The N4 bridge is now available.</p><button class="btn secondary" data-action="n4">Open N4 bridge roadmap</button>':''}</div><div class="card"><h3>Data backup</h3><button class="btn secondary" data-action="export-backup">Export JSON progress</button><button class="btn ghost" data-action="import-backup">Restore JSON backup</button></div>`;
}
