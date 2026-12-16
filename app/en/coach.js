function bindHomeworkCoach() {
  const prompts = {
    read: 'Add your question above. Then read it one part at a time.',
    understand: 'Find one fact in the question. Write it in “What do I know?”',
    find: 'Look at the last part. Write what you need to find in your own words.',
    line: 'Choose a starting number on the number line. Which way should you jump?',
    grid: 'Put the last digit of each number in the Ones column.',
    notes: 'Write just the first step. You can explain it in a short sentence.',
    checkStart: 'Write one step first so you have something to check.',
    checkLine: 'Compare your final position with your start. Did you move in the direction the story describes?',
    checkGrid: 'Check each column. Are the ones under the ones?',
    checkNotes: 'Does your step use a fact from the question and help you find what was asked?'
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
      status.textContent = 'No on-device voice is available for this language. You can still read the text.';
      return;
    }
    stopAudio();
    const speech = new SpeechSynthesisUtterance(output.textContent);
    speech.lang = voice.lang;
    speech.voice = voice;
    speech.rate = Number(homework.speed);
    speech.onerror = event => {
      if (status.isConnected && !['canceled', 'interrupted'].includes(event.error)) {
        status.textContent = 'Audio could not start. Read the hint above.';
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
      picture: 'Example: You have 14 pencils and get 5 more. How many do you have now?',
      steps: ['Start at 14. You are getting more pencils.', 'Jump 5 places to the right.', 'You land on 19. So 14 + 5 = 19.'],
      questions: [
        ['You have 12 stickers and get 6 more. How many do you have now?', 18],
        ['There are 15 books on a shelf. You add 7. How many books are there now?', 22],
        ['You have 8 cards and get 9 more. How many do you have now?', 17]
      ]
    },
    subtract: {
      start: 17, end: 13,
      picture: 'Example: You have 17 pencils and give away 4. How many are left?',
      steps: ['Start at 17. You are giving pencils away.', 'Jump 4 places to the left.', 'You land on 13. So 17 − 4 = 13.'],
      questions: [
        ['You have 16 stickers and give away 6. How many are left?', 10],
        ['There are 20 books on a shelf. You take away 7. How many are left?', 13],
        ['You have 14 cards and give away 5. How many are left?', 9]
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
    $('practice-model').textContent = 'Show a step';
  };
  $('practice-model').onclick = () => {
    $('practice-model-step').textContent = pack.steps[step];
    modelPosition(step === 0 ? pack.start : pack.end);
    step = (step + 1) % pack.steps.length;
    $('practice-model').textContent = step ? 'Show next step' : 'Repeat the example';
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
      ? 'That’s right. How did you choose your first step?'
      : 'Try again. Think about whether the amount goes up or down.';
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
      status.textContent = 'Photo scanning is unavailable for this language. Paste or type your question above.';
      return;
    }
    if (!file || file.size > 12 * 1024 * 1024) {
      status.textContent = 'Choose a photo under 12 MB.';
      return;
    }
    const run = ++attempt;
    const active = () => run === attempt && status.isConnected;
    button.disabled = true;
    review.hidden = true;
    status.textContent = 'Reading the photo on this device…';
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
        status.textContent = 'No printed text found. Try a brighter, closer photo or type the question.';
        return;
      }
      draft.value = result;
      review.hidden = false;
      status.textContent = 'Check the text, especially numbers and symbols.';
      draft.focus();
    } catch {
      if (active()) status.textContent = 'The scan did not finish. Try a smaller photo or type the question.';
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
      status.textContent = 'Your question already has text. Copy the scan and paste it where you want it.';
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
