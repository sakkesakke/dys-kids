function bindHomeworkCoach() {
  const prompts = {
    read: "Zet je vraag hierboven. Lees ze daarna stukje voor stukje.",
    understand: "Zoek één feit in de vraag. Schrijf het bij ‘Wat weet ik?’.",
    find: "Lees het laatste stukje. Schrijf in je eigen woorden wat je moet uitzoeken.",
    line: "Kies een startgetal op de getallenlijn. Naar welke kant moet je springen?",
    grid: "Zet het laatste cijfer van elk getal bij de eenheden.",
    notes: "Schrijf alleen de eerste stap op. Een korte zin is genoeg.",
    checkStart: "Schrijf eerst één stap op, zodat je die kunt controleren.",
    checkLine: "Vergelijk je eindpunt met je startpunt. Sprong je in de richting die bij het verhaal past?",
    checkGrid: "Controleer elke kolom. Staan de eenheden onder de eenheden?",
    checkNotes: "Gebruik je een feit uit de vraag en helpt deze stap je om het antwoord te vinden?"
  };
  const output = $('coach-message');
  const show = message => {
    stopAudio();
    $('coach-audio-status').textContent = '';
    output.hidden = false;
    output.textContent = message;
    $('coach-voice').hidden = false;
  };
  $('coach-start').onclick = () => {
    show(homework.editing ? prompts.read : homework.stage < 3
      ? homework.known.trim() ? prompts.find : prompts.understand
      : prompts[homework.tool]);
  };
  $('coach-hint').onclick = () => {
    if (homework.editing || homework.stage < 3) {
      $('coach-start').click();
      return;
    }
    $('homework-hint').click();
    show(homeworkHints[homework.tool][homework.hint - 1]);
  };
  $('coach-check').onclick = () => {
    const steps = homework.notes.trim() || homework.positions.length > 1 || Object.values(homework.digits).some(Boolean);
    if (homework.stage < 3 || !steps) return show(prompts.checkStart);
    show({line: prompts.checkLine, grid: prompts.checkGrid, notes: prompts.checkNotes}[homework.tool]);
  };
  $('coach-stop').onclick = stopAudio;
  $('coach-listen').onclick = async () => {
    const status = $('coach-audio-status');
    const voice = await getLocalVoice(document.documentElement.lang);
    if (!voice || !window.SpeechSynthesisUtterance) {
      status.textContent = "Voor deze taal is er geen stem op dit apparaat. Je kunt de tekst wel lezen.";
      return;
    }
    stopAudio();
    const speech = new SpeechSynthesisUtterance(output.textContent);
    speech.lang = voice.lang;
    speech.voice = voice;
    speech.rate = Number(homework.speed);
    speech.onerror = event => {
      if (status.isConnected && !['canceled', 'interrupted'].includes(event.error)) {
        status.textContent = "Het voorlezen startte niet. Lees de hint hierboven.";
      }
    };
    window.DysKidsHighlight?.attach(speech, output);
    window.speechSynthesis.speak(speech);
  };
}

function bindWorkedPractice() {
  const examples = {
    add: {
      start: 14, end: 19,
      picture: "Voorbeeld: Je hebt 14 potloden en krijgt er 5 bij. Hoeveel heb je er nu?",
      steps: ["Begin bij 14. Je krijgt er potloden bij.", "Spring 5 plaatsen naar rechts.", "Je komt uit op 19. Dus 14 + 5 = 19."],
      questions: [
        ["Je hebt 12 stickers en krijgt er 6 bij. Hoeveel heb je er nu?", 18],
        ["Er staan 15 boeken op een plank. Je zet er 7 bij. Hoeveel staan er nu?", 22],
        ["Je hebt 8 kaarten en krijgt er 9 bij. Hoeveel heb je er nu?", 17]
      ]
    },
    subtract: {
      start: 17, end: 13,
      picture: "Voorbeeld: Je hebt 17 potloden en geeft er 4 weg. Hoeveel houd je er over?",
      steps: ["Begin bij 17. Je geeft potloden weg.", "Spring 4 plaatsen naar links.", "Je komt uit op 13. Dus 17 − 4 = 13."],
      questions: [
        ["Je hebt 16 stickers en geeft er 6 weg. Hoeveel houd je er over?", 10],
        ["Er staan 20 boeken op een plank. Je haalt er 7 weg. Hoeveel staan er nog?", 13],
        ["Je hebt 14 kaarten en geeft er 5 weg. Hoeveel houd je er over?", 9]
      ]
    }
  };
  let pack = examples.add;
  let step = 0;
  let question = -1;
  const response = $('practice-response');
  const ticks = $('practice-ticks');
  function modelPosition(position) {
    const first = Math.min(pack.start, pack.end);
    const last = Math.max(pack.start, pack.end);
    const values = [];
    for (let number = first; number <= last; number += 1) {
      const tick = document.createElement('li');
      tick.textContent = number;
      if (number === position) tick.setAttribute('aria-current', 'step');
      values.push(tick);
    }
    ticks.replaceChildren(...values);
    ticks.hidden = false;
  }
  $('practice-example').textContent = pack.picture;
  $('coach-operation').onchange = event => {
    pack = examples[event.target.value];
    step = 0;
    question = -1;
    $('practice-example').textContent = pack.picture;
    $('practice-model-step').textContent = '';
    $('practice-result').textContent = '';
    $('practice-transfer').hidden = true;
    ticks.hidden = true;
    $('practice-model').textContent = "Toon een stap";
  };
  $('practice-model').onclick = () => {
    $('practice-model-step').textContent = pack.steps[step];
    modelPosition(step === 0 ? pack.start : pack.end);
    step = (step + 1) % pack.steps.length;
    $('practice-model').textContent = step ? "Toon de volgende stap" : "Herhaal het voorbeeld";
  };
  $('practice-try').onclick = () => {
    question = (question + 1) % pack.questions.length;
    $('practice-question').textContent = pack.questions[question][0];
    ticks.hidden = true;
    $('practice-result').textContent = '';
    $('practice-transfer').hidden = false;
    response.value = '';
    response.focus();
  };
  $('practice-transfer').onsubmit = event => {
    event.preventDefault();
    $('practice-result').textContent = response.valueAsNumber === pack.questions[question][1]
      ? "Dat klopt. Hoe koos je je eerste stap?"
      : "Probeer opnieuw. Bedenk of het aantal groter of kleiner wordt.";
  };
}

let ocrLibrary;
function loadOcrLibrary() {
  if (!ocrLibrary) {
    ocrLibrary = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/ocr/tesseract.min.js';
      script.onload = () => resolve(window.Tesseract);
      script.onerror = () => {
        ocrLibrary = undefined;
        script.remove();
        reject(new Error('OCR could not load'));
      };
      document.head.append(script);
    });
  }
  return ocrLibrary;
}

function bindSnapQuestion() {
  const fileInput = $('snap-image');
  const button = $('snap-read');
  const status = $('snap-status');
  const review = $('snap-review');
  const draft = $('snap-text');
  const selector = $('snap-language');
  selector.value = {en: 'eng', fr: 'fra', nl: 'nld', de: 'deu', es: 'spa'}[document.documentElement.lang] || 'eng';
  let attempt = 0;
  for (const option of selector.options) option.disabled = !ocrModels.includes(option.value);
  selector.onchange = () => {
    attempt += 1;
    review.hidden = true;
    button.disabled = false;
    status.textContent = '';
  };

  fileInput.onchange = () => {
    attempt += 1;
    review.hidden = true;
    button.disabled = false;
    status.textContent = '';
  };
  button.onclick = async () => {
    const file = fileInput.files[0];
    const lang = selector.value;
    if (!ocrModels.includes(lang)) {
      status.textContent = "Foto’s scannen kan nog niet in deze taal. Plak of typ je vraag hierboven.";
      return;
    }
    if (!file || file.size > 12 * 1024 * 1024) {
      status.textContent = "Kies een foto kleiner dan 12 MB.";
      return;
    }
    const run = ++attempt;
    const active = () => run === attempt && status.isConnected;
    button.disabled = true;
    review.hidden = true;
    status.textContent = "De foto wordt op dit apparaat gelezen…";
    let worker, timer, expired = false;
    try {
      const library = await loadOcrLibrary();
      const path = location.origin + '/ocr/';
      const scan = (async () => {
        worker = await library.createWorker(lang, 1, {
          workerPath: path + 'worker.min.js',
          corePath: path + 'tesseract-core-lstm.wasm.js',
          workerBlobURL: false,
          langPath: path,
          gzip: true,
          cacheMethod: 'none'
        });
        if (expired || !active()) return '';
        const {data} = await worker.recognize(file);
        return data.text.trim().slice(0, 3000);
      })();
      const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => {
          expired = true;
          reject(new Error('OCR timed out'));
        }, 45000);
      });
      scan.finally(() => worker?.terminate()).catch(() => {});
      const result = await Promise.race([scan, timeout]);
      if (!active()) return;
      if (!result) {
        status.textContent = "Geen gedrukte tekst gevonden. Probeer een lichtere foto van dichterbij of typ de vraag.";
        return;
      }
      draft.value = result;
      review.hidden = false;
      status.textContent = "Controleer de tekst, vooral de getallen en tekens.";
      draft.focus();
    } catch {
      if (active()) status.textContent = "Het scannen is niet gelukt. Probeer een kleinere foto of typ de vraag.";
      if (expired && worker) worker.terminate().catch(() => {});
    } finally {
      clearTimeout(timer);
      if (active()) button.disabled = false;
    }
  };
  $('snap-use').onclick = () => {
    if (!draft.value.trim()) {
      draft.focus();
      return;
    }
    const target = $('homework-text');
    if (target.value.trim()) {
      status.textContent = "Je vraag bevat al tekst. Kopieer de scan en plak de tekst waar je die wilt.";
      draft.focus();
      return;
    }
    target.value = draft.value.trim();
    target.dispatchEvent(new Event('input'));
    homework.language = {eng: 'en', fra: 'fr', nld: 'nl', deu: 'de', spa: 'es'}[selector.value] || 'en';
    $('homework-language').value = homework.language;
    $('snap-panel').open = false;
    target.focus();
  };
}
