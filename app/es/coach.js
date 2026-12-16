function bindHomeworkCoach() {
  const prompts = {
    read: "Añade tu pregunta arriba. Después léela por partes.",
    understand: "Busca un dato en la pregunta. Escríbelo en «¿Qué sé?».",
    find: "Mira la última parte. Escribe con tus palabras qué tienes que averiguar.",
    line: "Elige un número inicial en la recta. ¿Hacia dónde debes saltar?",
    grid: "Pon la última cifra de cada número en la columna de unidades.",
    notes: "Escribe solo el primer paso. Puedes explicarlo con una frase corta.",
    checkStart: "Escribe primero un paso para tener algo que revisar.",
    checkLine: "Compara tu posición final con el inicio. ¿Has saltado en la dirección que indica la historia?",
    checkGrid: "Revisa cada columna. ¿Están las unidades debajo de las unidades?",
    checkNotes: "¿Tu paso usa un dato de la pregunta y ayuda a encontrar lo que se pide?"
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
      status.textContent = "No hay una voz disponible en el dispositivo para este idioma. Puedes leer el texto.";
      return;
    }
    stopAudio();
    const speech = new SpeechSynthesisUtterance(output.textContent);
    speech.lang = voice.lang;
    speech.voice = voice;
    speech.rate = Number(homework.speed);
    speech.onerror = event => {
      if (status.isConnected && !['canceled', 'interrupted'].includes(event.error)) {
        status.textContent = "No se pudo iniciar el audio. Lee la pista de arriba.";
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
      picture: "Ejemplo: Tienes 14 lápices y recibes 5 más. ¿Cuántos tienes ahora?",
      steps: ["Empieza en 14. Recibes más lápices.", "Salta 5 lugares a la derecha.", "Llegas al 19. Así, 14 + 5 = 19."],
      questions: [
        ["Tienes 12 pegatinas y recibes 6 más. ¿Cuántas tienes ahora?", 18],
        ["Hay 15 libros en una estantería. Añades 7. ¿Cuántos hay ahora?", 22],
        ["Tienes 8 cartas y recibes 9 más. ¿Cuántas tienes ahora?", 17]
      ]
    },
    subtract: {
      start: 17, end: 13,
      picture: "Ejemplo: Tienes 17 lápices y regalas 4. ¿Cuántos quedan?",
      steps: ["Empieza en 17. Estás regalando lápices.", "Salta 4 lugares a la izquierda.", "Llegas al 13. Así, 17 − 4 = 13."],
      questions: [
        ["Tienes 16 pegatinas y regalas 6. ¿Cuántas quedan?", 10],
        ["Hay 20 libros en una estantería. Quitas 7. ¿Cuántos quedan?", 13],
        ["Tienes 14 cartas y regalas 5. ¿Cuántas quedan?", 9]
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
    $('practice-model').textContent = "Mostrar un paso";
  };
  $('practice-model').onclick = () => {
    $('practice-model-step').textContent = pack.steps[step];
    modelPosition(step === 0 ? pack.start : pack.end);
    step = (step + 1) % pack.steps.length;
    $('practice-model').textContent = step ? "Mostrar el siguiente paso" : "Repetir el ejemplo";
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
      ? "Correcto. ¿Cómo elegiste tu primer paso?"
      : "Inténtalo de nuevo. Piensa si la cantidad aumenta o disminuye.";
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
      status.textContent = "El escaneo de fotos no está disponible en este idioma. Pega o escribe tu pregunta arriba.";
      return;
    }
    if (!file || file.size > 12 * 1024 * 1024) {
      status.textContent = "Elige una foto de menos de 12 MB.";
      return;
    }
    const run = ++attempt;
    const active = () => run === attempt && status.isConnected;
    button.disabled = true;
    review.hidden = true;
    status.textContent = "Leyendo la foto en este dispositivo…";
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
        status.textContent = "No se encontró texto impreso. Prueba una foto más clara y cercana o escribe la pregunta.";
        return;
      }
      draft.value = result;
      review.hidden = false;
      status.textContent = "Revisa el texto, especialmente números y símbolos.";
      draft.focus();
    } catch {
      if (active()) status.textContent = "El escaneo no terminó. Prueba una foto más pequeña o escribe la pregunta.";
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
      status.textContent = "Tu pregunta ya contiene texto. Copia el escaneo y pégalo donde quieras.";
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
