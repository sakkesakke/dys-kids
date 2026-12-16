function bindHomeworkCoach() {
  const prompts = {
    read: "Füge oben deine Frage ein. Lies sie dann Stück für Stück.",
    understand: "Finde eine Angabe in der Aufgabe. Schreibe sie unter „Was weiß ich?“ auf.",
    find: "Sieh dir den letzten Teil an. Schreibe mit eigenen Worten, was du herausfinden sollst.",
    line: "Wähle eine Startzahl auf dem Zahlenstrahl. In welche Richtung springst du?",
    grid: "Setze die letzte Ziffer jeder Zahl in die Einerspalte.",
    notes: "Schreibe nur den ersten Schritt. Du kannst ihn in einem kurzen Satz erklären.",
    checkStart: "Schreibe zuerst einen Schritt, damit du etwas prüfen kannst.",
    checkLine: "Vergleiche deine Endposition mit dem Start. Bist du in die beschriebene Richtung gesprungen?",
    checkGrid: "Prüfe jede Spalte. Stehen die Einer unter den Einern?",
    checkNotes: "Nutzt dein Schritt eine Angabe und hilft er dir, die Frage zu beantworten?"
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
      status.textContent = "Auf dem Gerät ist keine Stimme für diese Sprache verfügbar. Du kannst den Text trotzdem lesen.";
      return;
    }
    stopAudio();
    const speech = new SpeechSynthesisUtterance(output.textContent);
    speech.lang = voice.lang;
    speech.voice = voice;
    speech.rate = Number(homework.speed);
    speech.onerror = event => {
      if (status.isConnected && !['canceled', 'interrupted'].includes(event.error)) {
        status.textContent = "Die Wiedergabe konnte nicht starten. Lies den Tipp oben.";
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
      picture: "Beispiel: Du hast 14 Stifte und bekommst 5 dazu. Wie viele hast du jetzt?",
      steps: ["Beginne bei 14. Du bekommst mehr Stifte.", "Springe 5 Stellen nach rechts.", "Du landest auf 19. Also ist 14 + 5 = 19."],
      questions: [
        ["Du hast 12 Sticker und bekommst 6 dazu. Wie viele hast du jetzt?", 18],
        ["Im Regal stehen 15 Bücher. Du stellst 7 dazu. Wie viele sind es jetzt?", 22],
        ["Du hast 8 Karten und bekommst 9 dazu. Wie viele hast du jetzt?", 17]
      ]
    },
    subtract: {
      start: 17, end: 13,
      picture: "Beispiel: Du hast 17 Stifte und gibst 4 ab. Wie viele bleiben?",
      steps: ["Beginne bei 17. Du gibst Stifte ab.", "Springe 4 Stellen nach links.", "Du landest auf 13. Also ist 17 − 4 = 13."],
      questions: [
        ["Du hast 16 Sticker und gibst 6 ab. Wie viele bleiben?", 10],
        ["Im Regal stehen 20 Bücher. Du nimmst 7 weg. Wie viele bleiben?", 13],
        ["Du hast 14 Karten und gibst 5 ab. Wie viele bleiben?", 9]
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
    $('practice-model').textContent = "Einen Schritt zeigen";
  };
  $('practice-model').onclick = () => {
    $('practice-model-step').textContent = pack.steps[step];
    modelPosition(step === 0 ? pack.start : pack.end);
    step = (step + 1) % pack.steps.length;
    $('practice-model').textContent = step ? "Nächsten Schritt zeigen" : "Beispiel wiederholen";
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
      ? "Richtig. Wie hast du deinen ersten Schritt gewählt?"
      : "Versuche es erneut. Wird die Menge größer oder kleiner?";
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
      status.textContent = "Für diese Sprache ist der Fotoscan nicht verfügbar. Füge deine Aufgabe oben ein oder tippe sie.";
      return;
    }
    if (!file || file.size > 12 * 1024 * 1024) {
      status.textContent = "Wähle ein Foto unter 12 MB.";
      return;
    }
    const run = ++attempt;
    const active = () => run === attempt && status.isConnected;
    button.disabled = true;
    review.hidden = true;
    status.textContent = "Das Foto wird auf diesem Gerät gelesen…";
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
        status.textContent = "Kein gedruckter Text gefunden. Versuche ein helleres Foto aus der Nähe oder tippe die Aufgabe ein.";
        return;
      }
      draft.value = result;
      review.hidden = false;
      status.textContent = "Prüfe den Text, besonders Zahlen und Zeichen.";
      draft.focus();
    } catch {
      if (active()) status.textContent = "Der Scan wurde nicht abgeschlossen. Versuche ein kleineres Foto oder tippe die Aufgabe ein.";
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
      status.textContent = "Deine Aufgabe enthält bereits Text. Kopiere den Scan und füge ihn an der gewünschten Stelle ein.";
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
