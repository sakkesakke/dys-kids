/* Browser-local starter workshops. Content is authored separately for each language. */
(() => {
 'use strict';
 const C = learningContent;
 const t = key => C.ui[key];
 const h = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const get = id => document.getElementById(id);
 const button = (id, key, extra = '') => `<button type="button" id="${id}" ${extra}>${h(t(key))}</button>`;
 const status = () => '';
 let serial = 0, speechRequest = 0, cleanups = [], storyIndex = 0;
 const stopSpeech = () => { speechRequest++; window.speechSynthesis?.cancel(); };
 const clear = () => { serial++; cleanups.splice(0).forEach(fn => fn()); stopSpeech(); message(''); };
 window.stopLearning = clear;
 function message(text) { const node = get('lab-status'); if (node) node.textContent = text; }
 const normalize = value => value.normalize('NFC').trim().toLocaleLowerCase(document.documentElement.lang);
 async function speak(text) {
  const ticket = serial, request = ++speechRequest;
  window.speechSynthesis?.cancel();
  const voices = await getLocalVoices(document.documentElement.lang);
  if (ticket !== serial || request !== speechRequest) return;
  if (!voices.length || !window.SpeechSynthesisUtterance) { message(t('noVoice')); return; }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voices[0]; utterance.lang = voices[0].lang; utterance.rate = .8;
  utterance.onerror = () => { if (ticket === serial && request === speechRequest) message(t('noVoice')); };
  window.speechSynthesis.speak(utterance);
 }
 function audioActions(text) {
  get('lab-listen').onclick = () => speak(typeof text === 'function' ? text() : text);
  get('lab-stop').onclick = stopSpeech;
 }
 function recorder(title) {
  return `<details class="lab-record"><summary>${h(t(title))}</summary><p>${h(t('recordInfo'))}</p><div class="actions">${button('lab-record','record')}${button('lab-record-stop','stopRecord','disabled')}</div><p id="lab-record-status" role="status"></p><div id="lab-record-player"></div></details>`;
 }
 function bindRecorder() {
  let stream, recording, timeout, url, pending = false;
  const ticket = serial, start = get('lab-record'), stop = get('lab-record-stop'), note = get('lab-record-status');
  if (!start) return;
  const release = () => { clearTimeout(timeout); stream?.getTracks().forEach(track => track.stop()); stream = null; };
  const finish = () => { if (recording?.state === 'recording') recording.stop(); release(); };
  cleanups.push(() => { finish(); if (url) URL.revokeObjectURL(url); });
  start.onclick = async () => {
   if (pending || recording?.state === 'recording') return;
   if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { note.textContent = t('recordUnavailable'); return; }
   pending = true; start.disabled = true; note.textContent = t('waitingMic');
   try {
    stream = await navigator.mediaDevices.getUserMedia({audio:true});
    if (ticket !== serial) { release(); return; }
    const chunks = []; recording = new MediaRecorder(stream);
    recording.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    recording.onstop = () => {
     release(); if (ticket !== serial) return;
     start.disabled = false; stop.disabled = true;
     if (url) URL.revokeObjectURL(url);
     const player = get('lab-record-player'); player.replaceChildren();
     if (!chunks.length) { note.textContent = t('recordUnavailable'); return; }
     url = URL.createObjectURL(new Blob(chunks,{type:recording.mimeType || 'audio/webm'}));
     const audio = document.createElement('audio'); audio.controls = true; audio.src = url;
     audio.setAttribute('aria-label', t('recordReady')); player.append(audio); note.textContent = t('recordReady');
    };
    recording.onerror = () => { finish(); if (ticket === serial) { start.disabled = false; stop.disabled = true; note.textContent = t('recordUnavailable'); } };
    recording.start(); stop.disabled = false; note.textContent = t('recording'); timeout = setTimeout(finish,15000);
   } catch (_) { release(); if (ticket === serial) { start.disabled = false; note.textContent = t('recordUnavailable'); } }
   finally { pending = false; }
  };
  stop.onclick = finish;
 }
 function shell(page, tab) {
  const reading = page === 'readinglab';
  const tabs = reading ? ['sounds','build','stories','fluency','meaning'] : ['frames','place','line','compare','problems'];
  return `<div class="learning-workshop"><button class="back-activities" data-go="home">${h(t('back'))}</button><div class="workshop-heading"><div><h1 tabindex="-1">${h(t(reading?'reading':'numbers'))}</h1><p>${h(t(reading?'readIntro':'numIntro'))}</p></div><img src="/dys-kids-mascot.webp" width="90" height="120" alt=""></div><nav class="workshop-nav" aria-label="${h(t(reading?'reading':'numbers'))}">${tabs.map(key=>`<button type="button" data-lab="${key}" ${key===tab?'aria-current="page"':''}>${h(t(key))}</button>`).join('')}</nav><section id="lab-activity" class="lab-activity" aria-labelledby="lab-title"></section><p id="lab-status" class="lab-status" role="status" aria-live="polite"></p><p class="muted lab-scope">${h(t('scope'))}</p><p><button data-go="resources">${h(t('resources'))}</button></p></div>`;
 }
 window.bindLearning = page => {
  clear();
  if (page === 'resources') { resources(); return; }
  const allowed = page === 'readinglab' ? ['sounds','build','stories','fluency','meaning'] : ['frames','place','line','compare','problems'];
  const requested = location.hash.split('/')[1];
  let tab = allowed.includes(requested) ? requested : allowed[0];
  get('app').innerHTML = shell(page,tab);
  const draw = focus => {
   clear();
   document.querySelectorAll('[data-lab]').forEach(b=>{ if(b.dataset.lab===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current'); });
   ({sounds,build,stories,fluency,meaning,frames,place,line,compare,problems})[tab]();
   if (focus) { get('lab-title').tabIndex = -1; get('lab-title').focus(); }
  };
  document.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>{if (tab === b.dataset.lab) return;
    tab = b.dataset.lab;
    history.pushState(null, '', '#' + page + '/' + tab);
    draw(true);});
  draw(false);
 };
 function focusActivity(id) { const control = get(id); if (control && !control.disabled) control.focus(); else { get('lab-title').tabIndex=-1; get('lab-title').focus(); } }
 const title = key => `<h2 id="lab-title">${h(t(key))}</h2>`;
 function sounds() {
  let round = 0; const sequence = ['m','s','f'];
  const draw = () => {
   clear();
   get('lab-activity').innerHTML = title('sounds')+`<p>${h(t('soundQuestion'))}</p><details class="adult-model"><summary>${h(t('adult'))}</summary><p>${h(t('soundHelp'))}</p><p>${h(t('soundPrompt'))}</p><p class="lab-large" id="sound-target">/${sequence[round]}/</p>${recorder('recordModel')}</details><div class="letter-choices" role="group" aria-label="${h(t('sounds'))}">${['f','m','s'].map(letter=>`<button type="button" data-letter="${letter}">${letter}</button>`).join('')}</div>${status()}${button('sound-next','next')}`;
   bindRecorder();
   document.querySelectorAll('[data-letter]').forEach(b=>b.onclick=()=>{message(t(b.dataset.letter===sequence[round]?'correct':'again'));});
   get('sound-next').onclick=()=>{round=(round+1)%sequence.length;draw();focusActivity('sound-next');};
  }; draw();
 }
 function build() {
  let round = 0;
  const draw = () => {
   message(''); let selected = []; const parts = C.words[round], word = parts.join('');
   // One tile for each actual letter occurrence, plus two familiar distractors.
   const bank = [...parts].reverse().concat(C.words[(round+1)%C.words.length].slice(0,2));
   get('lab-activity').innerHTML = title('build')+`<p>${h(t('buildHelp'))}</p><p>${h(t('word'))}: <strong id="build-target" class="lab-large">${h(word)}</strong></p><div class="actions">${button('build-hide','hideWord')}${button('lab-listen','listen')}${button('lab-stop','stopAudio')}</div><div id="build-tiles-stage"><div id="build-bank" class="letter-choices" role="group" aria-label="${h(t('tiles'))}">${bank.map((letter,i)=>`<button type="button" data-tile="${i}">${h(letter)}</button>`).join('')}</div><p>${h(t('selected'))}: <strong id="build-selected" class="lab-large" aria-live="polite"></strong></p><div class="actions">${button('build-undo','undo')}${button('build-check','check','class="primary"')}</div></div><form id="build-memory" hidden><label for="build-spelling">${h(t('write'))}</label><input id="build-spelling" autocomplete="off" spellcheck="false" autocapitalize="none" maxlength="40" required><button class="primary">${h(t('check'))}</button></form>${status()}<div class="actions">${button('build-show','showWord')}${button('build-next','next')}</div>`;
   audioActions(word);
   const update=()=>{get('build-selected').textContent=selected.map(i=>bank[i]).join('');document.querySelectorAll('[data-tile]').forEach(b=>b.disabled=selected.includes(Number(b.dataset.tile)));get('build-undo').disabled=!selected.length;};
   document.querySelectorAll('[data-tile]').forEach(b=>b.onclick=()=>{selected.push(Number(b.dataset.tile));update();
    (document.querySelector('[data-tile]:enabled') || get('build-check')).focus();});
   get('build-hide').onclick=()=>{get('build-target').hidden=!get('build-target').hidden;get('build-hide').textContent=t(get('build-target').hidden?'showWord':'hideWord');};
   get('build-undo').onclick=()=>{selected.pop();update();};
   get('build-check').onclick=()=>{
    if(!selected.length){message(t('emptyWord'));return;}
    if(normalize(selected.map(i=>bank[i]).join(''))!==normalize(word)){message(t('again'));return;}
    get('build-target').hidden=true;get('build-hide').textContent=t('showWord');get('build-tiles-stage').hidden=true;get('build-memory').hidden=false;get('build-spelling').focus();message(t('write'));
   };
   get('build-memory').onsubmit=event=>{event.preventDefault();message(t(normalize(get('build-spelling').value)===normalize(word)?'correct':'again'));};
   get('build-show').onclick=()=>{get('build-target').hidden=false;get('build-hide').textContent=t('hideWord');};
   get('build-next').onclick=()=>{stopSpeech();round=(round+1)%C.words.length;draw();focusActivity('build-next');};update();
  };draw();
 }
 function selectStory(after) {
  return `<label for="story-choice">${h(t('storyChoice'))}</label><select id="story-choice">${C.stories.map((s,i)=>`<option value="${i}" ${i===storyIndex?'selected':''}>${h(s.title)}</option>`).join('')}</select>`+after;
 }
 function bindStory(draw) {get('story-choice').onchange=()=>{storyIndex=Number(get('story-choice').value);clear();draw();focusActivity('story-choice');};}
 const wordsOf = story => [...new Set(story.sentences.join(' ').replace(/[.,!?¿¡]/g,'').split(/\s+/))];
 function prerequisites(story) { return `<details class="reading-prerequisites"><summary>${h(t('beforeRead'))}</summary><p>${h(story.patterns)}</p><p>${wordsOf(story).map(h).join(' · ')}</p></details>`; }
 function stories() {
  const s=C.stories[storyIndex], words=wordsOf(s);
  get('lab-activity').innerHTML=title('stories')+selectStory(prerequisites(s))+`<article class="lab-passage"><h3>${h(s.title)}</h3>${s.sentences.map(x=>`<p>${h(x)}</p>`).join('')}</article><div class="actions">${button('lab-listen','listen')}${button('lab-stop','stopAudio')}</div><label for="story-word">${h(t('wordHelp'))}</label><select id="story-word">${words.map(w=>`<option>${h(w)}</option>`).join('')}</select><p id="story-word-parts" class="lab-large"></p>${button('word-listen','listen')}${status()}`;
  audioActions(s.sentences.join(' '));bindStory(stories);
  const update=()=>{const word=get('story-word').value;const entry=Object.entries(s.parts).find(([key])=>normalize(key)===normalize(word));get('story-word-parts').textContent=(entry?entry[1]:[word]).join(' · ');};
  get('story-word').onchange=update;get('word-listen').onclick=()=>speak(get('story-word').value);update();
 }
 function fluency(sentenceIndex = 0) {
  const s=C.stories[storyIndex];
  get('lab-activity').innerHTML=title('fluency')+selectStory(prerequisites(s))+`<p>${h(t('readSteps'))}</p><label for="sentence-choice">${h(t('sentence'))}</label><select id="sentence-choice">${s.sentences.map((line,i)=>`<option value="${i}" ${i===sentenceIndex?'selected':''}>${h(line)}</option>`).join('')}</select><p class="lab-passage lab-fluency" id="fluency-sentence">${h(s.sentences[sentenceIndex])}</p><div class="actions">${button('lab-listen','listen')}${button('lab-stop','stopAudio')}${button('read-myself','readMyself','class="primary"')}</div>${recorder('recordReading')}${status()}`;
  audioActions(()=>s.sentences[Number(get('sentence-choice').value)]);bindStory(fluency);bindRecorder();
  get('sentence-choice').onchange=()=>{const index=Number(get('sentence-choice').value);clear();fluency(index);focusActivity('sentence-choice');};
  get('read-myself').onclick=()=>message(t('practiceDone'));
 }
 function meaning() {
  const s=C.stories[storyIndex];
  get('lab-activity').innerHTML=title('meaning')+selectStory(prerequisites(s))+`<p>${h(t('evidence'))}</p><div class="evidence-text">${s.sentences.map((x,i)=>`<button type="button" data-evidence="${i}" aria-pressed="false">${h(x)}</button>`).join('')}</div><h3>${h(s.question)}</h3><div class="actions">${s.choices.map((x,i)=>`<button type="button" data-choice="${i}">${h(x)}</button>`).join('')}</div>${status()}<form id="gist-form"><label for="lab-gist">${h(t('gist'))}</label><textarea id="lab-gist" rows="3" maxlength="600" required></textarea><button>${h(t('reflect'))}</button><p id="gist-status" role="status"></p></form>`;
  bindStory(meaning);
  document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>message(t(Number(b.dataset.choice)===s.correct?'correct':'again')));
  document.querySelectorAll('[data-evidence]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-evidence]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));message(t(Number(b.dataset.evidence)===s.evidence?'evidenceGood':'evidenceTry'));});
  get('gist-form').onsubmit=event=>{event.preventDefault();get('gist-status').textContent=t('reflection');};
 }
 const dots = n => `<div class="lab-dot-set" aria-hidden="true">${Array.from({length:n},()=>'<span></span>').join('')}</div>`;
 function frames() {
  let round=0;const targets=[7,12,9,15,18];let filled=new Set();
  get('lab-activity').innerHTML=title('frames')+`<p>${h(t('frameHelp'))}</p><p>${h(t('make'))}: <strong class="lab-large" id="frame-target">7</strong></p><div class="ten-frames">${[0,1].map(frame=>`<div class="ten-frame" role="group" aria-label="${h(t('frames'))} ${frame+1}">${Array.from({length:10},(_,i)=>`<button type="button" data-counter="${frame*10+i}" aria-label="${h(t('counter'))} ${frame*10+i+1}" aria-pressed="false"><span></span></button>`).join('')}</div>`).join('')}</div><p id="frame-total" class="lab-equivalence" aria-live="polite"></p><div class="actions">${button('frame-check','check','class="primary"')}${button('frame-reset','reset')}${button('frame-next','next')}</div>${status()}`;
  const update=()=>{document.querySelectorAll('[data-counter]').forEach(b=>b.setAttribute('aria-pressed',String(filled.has(Number(b.dataset.counter)))));get('frame-total').textContent=`${t('total')}: ${filled.size} = ${Math.floor(filled.size/10)} × 10 + ${filled.size%10}`;};
  document.querySelectorAll('[data-counter]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.counter);if(filled.has(i))filled.delete(i);else filled.add(i);message('');update();});
  get('frame-check').onclick=()=>message(t(filled.size===targets[round]?'correct':'again'));
  get('frame-reset').onclick=()=>{filled.clear();message('');update();};
  get('frame-next').onclick=()=>{round=(round+1)%targets.length;filled.clear();get('frame-target').textContent=targets[round];message('');update();};update();
 }
 function place() {
  let tens=1,ones=13;
  get('lab-activity').innerHTML=title('place')+`<p>${h(t('placeHelp'))}</p><form id="place-form" class="actions"><div><label for="place-number">${h(t('numberInput'))}</label><input id="place-number" type="number" min="0" max="99" step="1" value="23" inputmode="numeric" required></div><button>${h(t('buildNumber'))}</button></form><div class="place-pieces"><section><h3 id="tens-label"></h3><div id="tens-pieces" class="tens-pieces" aria-hidden="true"></div></section><section><h3 id="ones-label"></h3><div id="ones-pieces" aria-hidden="true"></div></section></div><p id="place-total" class="lab-equivalence" aria-live="polite"></p><div class="actions">${button('place-add','addOne')}${button('place-remove','removeOne')}${button('place-exchange','exchange','class="primary"')}${button('place-unbundle','unbundle')}</div>${status()}`;
  const update=()=>{get('tens-label').textContent=t('tens')+': '+tens;get('ones-label').textContent=t('ones')+': '+ones;get('tens-pieces').innerHTML=Array.from({length:tens},()=>'<div class="ten-rod">'+Array.from({length:10},()=>'<span></span>').join('')+'</div>').join('');get('ones-pieces').innerHTML=dots(ones);get('place-total').textContent=`${t('total')}: ${tens} × 10 + ${ones} = ${tens*10+ones}`;get('place-exchange').disabled=ones<10;get('place-unbundle').disabled=tens<1;get('place-add').disabled=tens*10+ones>=99;get('place-remove').disabled=tens*10+ones===0;};
  get('place-form').onsubmit=e=>{e.preventDefault();const n=Number(get('place-number').value);if(!Number.isInteger(n)||n<0||n>99)return;tens=Math.floor(n/10);ones=n%10;message('');update();};
  get('place-add').onclick=()=>{ones++;message('');update();};
  get('place-remove').onclick=()=>{if(ones)ones--;else if(tens){tens--;ones=9;}message('');update();};
  get('place-exchange').onclick=()=>{if(ones>=10){ones-=10;tens++;message(t('sameValue'));update();}};
  get('place-unbundle').onclick=()=>{if(tens){tens--;ones+=10;message(t('sameValue'));update();}};update();
 }
 function numberLine(current,history) {
  const ticks=Array.from({length:31},(_,n)=>{const x=20+n*20;return `<line x1="${x}" y1="65" x2="${x}" y2="${n%5===0?79:72}" stroke="currentColor"/><text x="${x}" y="99" text-anchor="middle" fill="currentColor" font-size="14">${n%5===0||n===current?n:''}</text>`;}).join('');
  const jumps=history.slice(1).map((n,i)=>{const from=20+history[i]*20,to=20+n*20;return `<path d="M ${from} 60 Q ${(from+to)/2} ${i%2===0?5:22} ${to} 60" fill="none" stroke="#9c4718" stroke-width="3"/>`;}).join('');
  return `<div class="number-line-scroll" tabindex="0" role="img" aria-label="${h(t('line'))}: ${history.join(', ')}"><svg viewBox="0 0 640 110" width="640" height="110" aria-hidden="true"><line x1="20" y1="65" x2="620" y2="65" stroke="currentColor" stroke-width="2"/>${ticks}${jumps}<circle cx="${20+current*20}" cy="65" r="7" fill="#146457"/></svg></div>`;
 }
 function centerNumber(current) {
  const viewport = get('lab-activity').querySelector('.number-line-scroll');
  viewport.scrollLeft = 20 + current * 20 - viewport.clientWidth / 2;
 }
 function line() {
  let round=0,step=0;const examples=[{a:16,b:7,jumps:[4,3],tryA:12,tryB:9},{a:8,b:5,jumps:[2,3],tryA:7,tryB:6},{a:14,b:-6,jumps:[-4,-2],tryA:13,tryB:-5}];
  const draw=()=>{message('');const e=examples[round],hist=[e.a];for(let i=0;i<step;i++)hist.push(hist.at(-1)+e.jumps[i]);const current=hist.at(-1),op=e.b<0?'−':'+';
   get('lab-activity').innerHTML=title('line')+`<p>${h(t('lineHelp'))}</p><p class="lab-large">${e.a} ${op} ${Math.abs(e.b)} = ${step===e.jumps.length?current:'?'}</p>${numberLine(current,hist)}<ol class="line-working" aria-live="polite"><li>${h(t('startAt'))} ${e.a}.</li>${e.jumps.slice(0,step).map((jump,i)=>`<li>${h(t('jump'))}: ${hist[i]} ${jump<0?'−':'+'} ${Math.abs(jump)} = ${hist[i+1]}.</li>`).join('')}</ol><div class="actions">${button('line-step','nextStep',step===e.jumps.length?'disabled':'class="primary"')}${button('line-reset','reset')}${button('line-next','next')}</div><form id="line-transfer"><h3>${h(t('nowTry'))}: ${e.tryA} ${op} ${Math.abs(e.tryB)} = ?</h3><p>${h(t(e.b<0?'subtractHint':'bridgeHint'))}</p><label for="line-answer">${h(t('answer'))}</label><input id="line-answer" type="number" min="0" max="30" step="1" inputmode="numeric" required><button class="primary">${h(t('check'))}</button></form>${status()}`;
   centerNumber(current);
   const advance = next => {
    const answer = get('line-answer').value;
    step = next;
    draw();
    get('line-answer').value = answer;
   };
   get('line-step').onclick=()=>{advance(step+1);message(`${t('jump')}: ${e.jumps.slice(0,step).reduce((sum,n)=>sum+n,e.a)}`);focusActivity('line-step');};get('line-reset').onclick=()=>{advance(0);focusActivity('line-reset');};get('line-next').onclick=()=>{round=(round+1)%examples.length;step=0;draw();focusActivity('line-next');};get('line-transfer').onsubmit=event=>{event.preventDefault();message(t(Number(get('line-answer').value)===e.tryA+e.tryB?'correct':'again'));};
  };draw();
 }
 function compare() {
  let round=0;const pairs=[[6,9],[8,8],[12,7],[4,5]];
  const draw=()=>{message('');const [a,b]=pairs[round];get('lab-activity').innerHTML=title('compare')+`<p>${h(t('compareHelp'))}</p><div class="quantity-pair"><section aria-label="${a}">${dots(a)}<strong class="lab-large">${a}</strong></section><section aria-label="${b}">${dots(b)}<strong class="lab-large">${b}</strong></section></div><div class="actions">${button('compare-left','leftMore')}${button('compare-equal','equal')}${button('compare-right','rightMore')}</div>${status()}${button('compare-next','next')}`;for(const [id,correct]of[['left',a>b],['equal',a===b],['right',a<b]])get('compare-'+id).onclick=()=>message(t(correct?'correct':'again'));get('compare-next').onclick=()=>{round=(round+1)%pairs.length;draw();focusActivity('compare-next');};};draw();
 }
 function problems() {
  let step=0;const draw=()=>{message('');get('lab-activity').innerHTML=title('problems')+`<p class="lab-passage">${h(C.problems[0])}</p><h3>${h(t('known'))}</h3><p>8 + 5</p><h3>${h(t('find'))}</h3><p>${h(C.problems[1])}</p><h3>${h(t('model'))}</h3><div class="part-whole"><div><span>${h(t('part'))}: 8</span><span>${h(t('part'))}: 5</span></div><strong>${h(t('whole'))}: ${step===2?'13':'?'}</strong></div><div class="problem-model">${dots(8)}<span>+</span>${dots(5)}</div><p class="lab-equivalence" id="problem-working" role="status">${step===0?'8 + 5 = ?':step===1?'8 + 2 = 10; 5 = 2 + 3':'10 + 3 = 13'}</p>${button('problem-step','nextStep',step===2?'disabled':'class="primary"')}<form id="problem-transfer"><h3>${h(t('nowTry'))}</h3><p>${h(C.problems[2])}</p><label for="problem-answer">${h(C.problems[3])}</label><input id="problem-answer" type="number" min="0" max="99" step="1" inputmode="numeric" required><button class="primary">${h(t('check'))}</button></form>${status()}`;get('problem-step').onclick=()=>{
    const answer = get('problem-answer').value;
    step++;
    draw();
    get('problem-answer').value = answer;
    message(get('problem-working').textContent);focusActivity('problem-step');};get('problem-transfer').onsubmit=e=>{e.preventDefault();message(t(Number(get('problem-answer').value)===21?'correct':'again'));};};draw();
 }
 function resources() {
  const links=[['GraphoGame','https://graphogame.com/'],['The Number Race','https://www.thenumberrace.com/'],['Math Learning Center','https://www.mathlearningcenter.org/apps'],['Kalulu','https://github.com/Excello-Recherche-Education/Kalulu-Frontend']];
  get('app').innerHTML=`<section class="learning-resources"><button class="back-activities" data-go="home">${h(t('back'))}</button><h1 tabindex="-1">${h(t('resources'))}</h1><p>${h(t('externalIntro'))}</p><ul class="resource-directory">${links.map(([name,url],i)=>`<li><a href="${url}" rel="external noreferrer">${name}</a><p>${h(C.resourceCopy[i])}</p></li>`).join('')}</ul><h2>${h(t('sourceLinks'))}</h2><p>${h(t('researchNote'))}</p><ul><li><a href="https://ies.ed.gov/ncee/wwc/PracticeGuide/21" rel="external noreferrer">IES: Foundational reading skills (K–3)</a></li><li><a href="https://ies.ed.gov/ncee/wwc/PracticeGuide/29" rel="external noreferrer">IES: Reading interventions (grades 4–9)</a></li><li><a href="https://ies.ed.gov/ncee/wwc/PracticeGuide/26" rel="external noreferrer">IES: Mathematics interventions</a></li><li><a href="https://ila.onlinelibrary.wiley.com/doi/10.1002/rrq.256" rel="external noreferrer">GraphoGame: systematic review and meta-analysis</a></li><li><a href="https://www.unicog.org/publications/Rasanen_Computer-assisted_CognDev_2010.pdf" rel="external noreferrer">Number Race: controlled study</a></li><li><a href="https://ila.onlinelibrary.wiley.com/doi/full/10.1002/rrq.70044" rel="external noreferrer">Kalulu: reading study</a></li></ul></section>`;
 }
})();
