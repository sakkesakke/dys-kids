const $ = id => document.getElementById(id);
const read = (key, fallback) => {try{return JSON.parse(localStorage.getItem('dis-kids-'+key)) ?? fallback}catch{return fallback}};
function save(key,value){try{localStorage.setItem('dis-kids-'+key,JSON.stringify(value));return true}catch{return false}}
const tips = {
 "Dibújalo":"Elige un tema. Dibuja tres imágenes para mostrar las ideas principales. Añade una palabra junto a cada una.",
 "Explícalo":"Explica una idea en voz alta como si enseñaras a un amigo. Usa un ejemplo de tu vida.",
 "Constrúyelo":"Usa papel u objetos para mostrar cómo encajan las partes. Señala cada parte y explica qué hace."
};
let draft='', parts=[], part=0, language='es', pace='0.85', focusedReader=false, plan=read('plan',null), notes=read('notes',[]), strategy="Dibújalo", roomy=read('roomy',false), pageColor=['cream','blue','white'].includes(read('pageColor','cream'))?read('pageColor','cream'):'cream', pendingFocus='', pendingExample=false;
function applyRoom(){document.body.classList.toggle('roomy',roomy);$('roomy').setAttribute('aria-pressed',roomy)}
function applyPageColor(){document.body.classList.remove('tint-cream','tint-blue','tint-white');document.body.classList.add('tint-'+pageColor)}
$('roomy').onclick=()=>{roomy=!roomy;applyRoom();save('roomy',roomy)};
applyRoom();
applyPageColor();
$('skip').onclick=event=>{event.preventDefault();$('app').focus()};
const compactMenu = window.matchMedia('(max-width: 90rem)');
const menuToggle = $('menu-toggle');
const appMenu = $('app-menu');
function showMenu(open) {
 appMenu.hidden = !open;
 menuToggle.setAttribute('aria-expanded', String(open));
}
function matchMenuWidth() {
 menuToggle.hidden = !compactMenu.matches;
 if (compactMenu.matches && appMenu.contains(document.activeElement)) menuToggle.focus();
 showMenu(!compactMenu.matches);
}
matchMenuWidth();
compactMenu.addEventListener('change', matchMenuWidth);
menuToggle.onclick = () => showMenu(appMenu.hidden);
menuToggle.closest('nav').addEventListener('keydown', event => {
 if (event.key === 'Escape' && compactMenu.matches && !appMenu.hidden) {
  showMenu(false);
  menuToggle.focus();
 }
});
const stopAudio=()=>window.speechSynthesis?.cancel();
let selectedVoice = '';
async function getLocalVoices(language) {
 const speech = window.speechSynthesis;
 if (!speech) return [];
 let voices = speech.getVoices();
 if (!voices.length) {
  await new Promise(resolve => {
   let settled = false;
   const finish = () => {
    if (settled) return;
    settled = true;
    speech.removeEventListener('voiceschanged', finish);
    resolve();
   };
   speech.addEventListener('voiceschanged', finish, {once: true});
   window.setTimeout(finish, 1200);
  });
  voices = speech.getVoices();
 }
 const requested = language.toLowerCase();
 const local = voices.filter(voice => voice.localService === true);
 return local.filter(voice => voice.lang.toLowerCase().split(/[-_]/)[0] === requested.split(/[-_]/)[0]);
}
async function getLocalVoice(language) {
 const voices = await getLocalVoices(language);
 return voices.find(voice => voice.voiceURI === selectedVoice) || voices.find(voice => voice.lang.toLowerCase() === language.toLowerCase()) || voices[0];
}
async function updateVoiceChoices(id, language) {
 const select = $(id);
 if (!select) return;
 select.dataset.voiceLanguage = language;
 const voices = await getLocalVoices(language);
 if (!select.isConnected || select.dataset.voiceLanguage !== language) return;
 select.replaceChildren();
 const automatic = document.createElement('option'); automatic.value = ''; automatic.textContent = "Automática"; select.append(automatic);
 for (const voice of voices) { const option = document.createElement('option'); option.value = voice.voiceURI; option.textContent = voice.name + ' (' + voice.lang + ')'; select.append(option); }
 select.value = voices.some(voice => voice.voiceURI === selectedVoice) ? selectedVoice : '';
 select.onchange = () => { selectedVoice = select.value; stopAudio(); };
}
function render(moveFocus = true){
 window.stopLearning?.();
 stopAudio();
 const hash=location.hash.slice(1).split('/')[0];
 const page=['school','strengths','practice','about','math','homework','quest','readinglab','numberlab','resources'].includes(hash)?hash:'home';
 $('app').replaceChildren($(page).content.cloneNode(true));
 const title = $('app').querySelector('[data-page-title]');
 if (title) { const h1 = document.createElement('h1'); h1.className = title.className; h1.textContent = title.textContent; title.replaceWith(h1); }
 document.querySelectorAll('nav [data-go]').forEach(button=>{if(button.dataset.go===page)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current')});
 if(['readinglab','numberlab','resources'].includes(page))window.bindLearning(page);
 if(page==='quest')bindQuest();
 if(page==='school')bindSchool();
 if(page==='strengths')bindStrengths();
 if(page==='practice')bindPractice();
 if(page==='math')bindMath();
 if(page==='homework')bindHomework();
 if(page==='about')bindLocalData();
 const heading=pendingFocus?$(pendingFocus)?.querySelector('h2'):document.querySelector('main h1');
 pendingFocus='';
 if(moveFocus && heading){heading.tabIndex=-1;heading.focus()}
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-go]');
 if(!button)return;
 if(compactMenu.matches) showMenu(false);
 if(button.hasAttribute('data-homework-example')) loadHomeworkExample();
 pendingExample=button.dataset.example==='true';
 pendingFocus=pendingExample?'reader':button.dataset.focus||'';
 if(location.hash==='#'+button.dataset.go&&pendingFocus){
  $(pendingFocus)?.querySelector('h2')?.focus();
  pendingFocus='';
 }else if(location.hash==='#'+button.dataset.go)render();
 else location.hash=button.dataset.go;
});
window.addEventListener('hashchange',render);
function bindLocalData() {
 const status = $('localDataStatus');
 const color = $('page-color');
 color.value = pageColor;
 color.onchange = () => {
  pageColor = ['cream','blue','white'].includes(color.value) ? color.value : 'cream';
  applyPageColor();
  save('pageColor',pageColor);
 };
 $('exportLocal').onclick = () => {
  const data = {planner: plan, strengthsNotes: notes, readingSpace: roomy, pageColor};
  const file = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'dys-kids-saved-data.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = "Ha comenzado la descarga.";
 };
 $('clearLocal').onclick = () => {
  try {
   for (const key of ['plan','notes','roomy','pageColor']) localStorage.removeItem('dis-kids-' + key);
  } catch {
   status.textContent = "Borra los datos del sitio en la configuración de tu navegador.";
   return;
  }
  plan = null;
  notes = [];
  roomy = false;
  pageColor = 'cream';
  applyRoom();
  applyPageColor();
  status.textContent = "Se han borrado tus datos guardados de Dys Kids.";
 };
}
function bindSchool(){
 $('text').value=draft;
 $('language').value=language;
 $('pace').value=pace;
 $('text').oninput=()=>{draft=$('text').value;parts=[];stopAudio();showPiece()};
 function prepare(){
  draft=$('text').value;
  const locale=language=$('language').value;
  const sentences=typeof Intl.Segmenter==='function'
   ? Array.from(new Intl.Segmenter(locale,{granularity:'sentence'}).segment(draft.trim()), item=>item.segment)
   : draft.trim().split(/(?<=[.!?؟])\s+|\n+/);
  parts=sentences.flatMap(sentence=>{
   const words=sentence.trim().split(/\s+/);
   const chunks=[];
   for(let i=0;i<words.length;i+=20)chunks.push(words.slice(i,i+20).join(' '));
   return chunks;
  }).filter(Boolean);
  part=0;stopAudio();showPiece();
  if(!parts.length){$('readingStatus').textContent="Añade primero un texto.";$('text').focus()}
 }
 function showPiece(){
  $('readerOutput').hidden=!parts.length;
  $('piece').textContent=parts[part]||'';
  $('piece').dir='auto';
  $('piece').lang=$('language').value;
  $('prev').disabled=part===0;
  $('next').disabled=part>=parts.length-1;
  $('readingStatus').textContent=parts.length?"Parte "+(part+1)+" de "+parts.length:'';
 }
 $('prepare').onclick=prepare;
 $('example').onclick=()=>{$('language').value='es';$('text').value="El sol calienta el agua. Una parte sube al aire como vapor. El vapor se enfría y forma nubes. El agua vuelve a la Tierra como lluvia.";prepare()};
 if(pendingExample){pendingExample=false;$('example').click()}
 $('language').onchange=()=>{language=$('language').value;selectedVoice='';updateVoiceChoices('reader-voice',language);if(parts.length)prepare()};
 updateVoiceChoices('reader-voice',$('language').value);
 $('pace').onchange=()=>{pace=$('pace').value;stopAudio()};
 function applyReaderFocus(){
  $('reader').classList.toggle('focus-reader',focusedReader);
  $('focusMode').setAttribute('aria-pressed',focusedReader);
 }
 $('focusMode').onclick=()=>{focusedReader=!focusedReader;applyReaderFocus()};
 applyReaderFocus();
 $('prev').onclick=()=>{stopAudio();part--;showPiece()};
 $('next').onclick=()=>{stopAudio();part++;showPiece()};
 $('stop').onclick=stopAudio;
 $('speak').onclick=async()=>{
  const voice = await getLocalVoice($('language').value);
  if (!voice || !window.SpeechSynthesisUtterance) {
   $('readingStatus').textContent = "No hay una voz disponible en el dispositivo para este idioma. Puedes leer el texto.";
   return;
  }
  stopAudio();
  const speech = new SpeechSynthesisUtterance(parts[part]);
  speech.rate = Number($('pace').value);
  speech.lang = voice.lang;
  speech.voice = voice;
  speech.onerror=event=>{if(!['interrupted','canceled'].includes(event.error)&&$('readingStatus'))$('readingStatus').textContent="No se pudo iniciar la lectura. Revisa las voces de tu navegador."};
  window.DysKidsHighlight?.attach(speech, $('piece'));
  window.speechSynthesis.speak(speech);
 };
 $('assignment').value=plan?.title||'';
 $('planForm').onsubmit=event=>{
  event.preventDefault();
  const title=$('assignment').value.trim();
  if(!title){$('assignment').focus();return}
  if(title===plan?.title)return;
  plan={title,steps:["Lee o escucha las instrucciones","Elige una parte pequeña para empezar","Trabaja en esa parte y haz una breve pausa","Comprueba tu trabajo con las instrucciones"].map(text=>({text,done:false}))};
  savePlan();showPlan();
 };
 $('stepForm').onsubmit=event=>{
  event.preventDefault();
  const text=$('step').value.trim();
  if(!text||!plan)return;
  plan.steps.push({text,done:false});savePlan();$('step').value='';showPlan();$('step').focus();
 };
 showPiece();showPlan();
}
let planSaved = true;
function savePlan(){
 planSaved = save('plan',plan);
 const notice = $('plan-notice');
 if(notice) notice.textContent = planSaved ? '' : planWarning();
}
function planWarning(){
 return ({
  en: "Changes are temporary. Browser storage is unavailable.",
  fr: "Modifications temporaires. Le stockage du navigateur est indisponible.",
  nl: "Wijzigingen zijn tijdelijk. Browseropslag is niet beschikbaar.",
  de: "Änderungen sind nur vorübergehend. Der Browserspeicher ist nicht verfügbar.",
  es: "Cambios temporales. El almacenamiento del navegador no está disponible."
 })[document.documentElement.lang];
}
function showPlan(){
 $('stepForm').hidden=!plan;
 if(!plan)return;
 const title=document.createElement('h3');title.textContent=plan.title;
 const progress=document.createElement('p');progress.setAttribute('role','status');
 function count(){progress.textContent=plan.steps.filter(s=>s.done).length+" de "+plan.steps.length+" pasos completados"}
 const notice=document.createElement('div');
 notice.id='plan-notice';
 notice.setAttribute('role','alert');
 if(!planSaved) notice.textContent=planWarning();
 $('plan').replaceChildren(title,progress,notice);
 plan.steps.forEach(step=>{
  const label=document.createElement('label');label.className='check';
  const input=document.createElement('input');input.type='checkbox';input.checked=step.done;
  input.onchange=()=>{step.done=input.checked;savePlan();count()};
  label.append(input,step.text);$('plan').append(label);
 });
 count();
}
function bindStrengths(){
 function choose(){
  $('tip').textContent=tips[strategy];
  $('strategies').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',button.dataset.strategy===strategy));
 }
 $('strategies').onclick=event=>{const button=event.target.closest('button');if(button){strategy=button.dataset.strategy;choose()}};
 $('reflection').onsubmit=event=>{
  event.preventDefault();
  const text=$('note').value.trim();
  if(!text){$('noteStatus').textContent="Escribe primero una nota breve.";$('note').focus();return}
  notes.unshift({strategy,text});
  $('noteStatus').textContent=save('notes',notes)?"Guardado en «Lo que me ayuda».":"Añadido para esta visita. El almacenamiento del navegador no está disponible.";
  $('note').value='';showNotes();
 };
 choose();showNotes();
}
function showNotes(){
 $('notes').replaceChildren();
 if(!notes.length){$('notes').textContent="Aquí aparecerán tus estrategias guardadas.";return}
 notes.forEach((note,index)=>{
  const entry=document.createElement('div');entry.className='entry';
  const title=document.createElement('strong');title.textContent=note.strategy;
  const body=document.createElement('p');body.textContent=note.text;
  const remove=document.createElement('button');remove.textContent="Eliminar nota";
  remove.onclick=()=>{notes.splice(index,1);save('notes',notes);showNotes();$('noteStatus').textContent="Nota eliminada.";$('note').focus()};
  entry.append(title,body,remove);$('notes').append(entry);
 });
}
const practiceWords=[{"parts": ["gira", "sol"], "hint": "Una flor que suele ser amarilla."}, {"parts": ["para", "guas"], "hint": "Lo usamos cuando llueve."}, {"parts": ["cumple", "años"], "hint": "El día en que celebras tu nacimiento."}, {"parts": ["saca", "puntas"], "hint": "Sirve para afilar un lápiz."}, {"parts": ["rompe", "cabezas"], "hint": "Un juego de piezas que encajan."}];
let wordIndex=0;
function bindWordParts() {
 const input = $('word-parts-input');
 const status = $('word-parts-status');
 const display = $('word-parts-display');
 const clear = () => {
  status.textContent = '';
  display.hidden = true;
  display.replaceChildren();
 };
 input.oninput = clear;
 $('word-parts-form').onsubmit = event => {
  event.preventDefault();
  clear();
  const parts = input.value.split('/').map(part => part.trim());
  if (parts.length < 2 || parts.length > 8 || parts.some(part => !/^\p{L}[\p{L}\p{M}]*$/u.test(part))) {
   status.textContent = "Escribe de 2 a 8 partes con letras. Pon una barra entre ellas.";
   input.focus();
   return;
  }
  for (const part of parts) {
   const item = document.createElement('li');
   item.textContent = part;
   display.append(item);
  }
  display.hidden = false;
  status.textContent = "Lee cada parte y luego prueba a leer la palabra completa.";
 };
}
function bindPractice(){
 bindWordParts();
 const answer=$('practiceAnswer');
 const status=$('practiceStatus');
 const current=()=>practiceWords[wordIndex];
 const solution=()=>current().parts.join('');
 function show(){
  $('practiceParts').textContent=current().parts.join('  ·  ');
  $('practiceHint').textContent=current().hint;
  answer.value='';
  status.textContent='';
 }
 $('practiceForm').onsubmit=event=>{
  event.preventDefault();
  const attempt=answer.value.trim().toLowerCase();
  status.textContent=!attempt?"Escribe primero la palabra completa.":attempt===solution()
   ?"Has unido las partes. La palabra es "+solution()+'.'
   :"Lee cada parte despacio y luego intenta unirlas de nuevo.";
 };
 $('showWord').onclick=()=>{status.textContent="La palabra es "+solution()+'.'};
 $('nextWord').onclick=()=>{wordIndex=(wordIndex+1)%practiceWords.length;show();answer.focus()};
 show();
}
// The initial document already contains the localized home screen.
if (location.hash) render(true);
else {
 document.querySelector('main h1')?.classList.add('page-title');
 document.querySelectorAll('nav [data-go="home"]').forEach(link=>link.setAttribute('aria-current','page'));
}

// A small, untimed practice activity. Answers are kept only in this screen.
function bindQuest(){
 const rounds=[{a:4,b:3,choices:[6,7,8]},{a:6,b:2,choices:[8,7,9]},{a:5,b:4,choices:[8,9,10]}];
 let current=0;
 const draw=()=>{
  const r=rounds[current];
  $('quest-progress').textContent="Reto "+(current+1)+" de "+rounds.length;
  $('quest-question').textContent=r.a+' + '+r.b+' = ?';
  $('quest-dots').replaceChildren();
  for(const n of [r.a,r.b]){const group=document.createElement('span');group.textContent='● '.repeat(n).trim();$('quest-dots').append(group)}
  $('quest-answers').replaceChildren();
  $('quest-feedback').textContent='';$('quest-hint-text').textContent='';$('quest-next').hidden=true;$('quest-next').textContent="Siguiente reto";
  r.choices.forEach(value=>{const button=document.createElement('button');button.type='button';button.textContent=value;button.onclick=()=>{
   if(value===r.a+r.b){$('quest-feedback').textContent="¡Lo conseguiste! Cada pequeño paso cuenta.";$('quest-next').hidden=false;$('quest-answers').querySelectorAll('button').forEach(b=>b.disabled=true);}
   else $('quest-feedback').textContent="Aún no. Cuenta los puntos y vuelve a intentarlo.";
  };$('quest-answers').append(button)});
 };
 $('quest-speak').onclick=async()=>{
  const voice=await getLocalVoice(language);
  if(!voice || !window.SpeechSynthesisUtterance){$('quest-hint-text').textContent="No hay una voz disponible en el dispositivo para este idioma. Puedes leer el texto.";return}
  stopAudio();const speech=new SpeechSynthesisUtterance($('quest-question').textContent);speech.voice=voice;speech.lang=voice.lang;speech.rate=Number(pace);
  window.DysKidsHighlight?.attach(speech, $('quest-question'));
  window.speechSynthesis.speak(speech);
 };
 $('quest-hint').onclick=()=>{$('quest-hint-text').textContent="Empieza con el primer número. Sigue contando con el segundo grupo de puntos."};
 $('quest-next').onclick=()=>{if(current<rounds.length-1){current++;draw();$('quest-title').focus()}else{$('quest-feedback').textContent="¡Terminaste! Puedes volver a jugar cuando quieras.";$('quest-next').textContent="Jugar de nuevo";$('quest-next').onclick=()=>{current=0;draw();bindQuest()}}};
 $('quest-title').tabIndex=-1;draw();
}
