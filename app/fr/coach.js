function bindHomeworkCoach() {
  const prompts = {
    read: "Ajoute ta question ci-dessus. Lis-la une partie à la fois.",
    understand: "Repère une information dans la question. Écris-la dans « Qu’est-ce que je sais ? ».",
    find: "Lis la dernière partie. Écris ce que tu dois trouver avec tes mots.",
    line: "Choisis un nombre de départ sur la droite numérique. Dans quel sens dois-tu sauter ?",
    grid: "Place le dernier chiffre de chaque nombre dans la colonne des unités.",
    notes: "Écris seulement la première étape. Une phrase courte suffit.",
    checkStart: "Écris d’abord une étape pour pouvoir la vérifier.",
    checkLine: "Compare ton arrivée à ton départ. As-tu avancé dans le sens décrit par le problème ?",
    checkGrid: "Vérifie les colonnes. Les unités sont-elles sous les unités ?",
    checkNotes: "Ton étape utilise-t-elle une information utile pour répondre à la question ?"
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
      status.textContent = "Aucune voix hors ligne n’est disponible dans cette langue. Tu peux toujours lire le texte.";
      return;
    }
    stopAudio();
    const speech = new SpeechSynthesisUtterance(output.textContent);
    speech.lang = voice.lang;
    speech.voice = voice;
    speech.rate = Number(homework.speed);
    speech.onerror = event => {
      if (status.isConnected && !['canceled', 'interrupted'].includes(event.error)) {
        status.textContent = "La lecture n’a pas démarré. Lis l’indice ci-dessus.";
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
      picture: "Exemple : Tu as 14 crayons et tu en reçois 5 de plus. Combien en as-tu maintenant ?",
      steps: ["Pars de 14. Tu reçois des crayons en plus.", "Saute de 5 cases vers la droite.", "Tu arrives sur 19. Donc 14 + 5 = 19."],
      questions: [
        ["Tu as 12 autocollants et tu en reçois 6 de plus. Combien en as-tu maintenant ?", 18],
        ["Il y a 15 livres sur une étagère. Tu en ajoutes 7. Combien y en a-t-il maintenant ?", 22],
        ["Tu as 8 cartes et tu en reçois 9 de plus. Combien en as-tu maintenant ?", 17]
      ]
    },
    subtract: {
      start: 17, end: 13,
      picture: "Exemple : Tu as 17 crayons et tu en donnes 4. Combien t’en reste-t-il ?",
      steps: ["Pars de 17. Tu donnes des crayons.", "Saute de 4 cases vers la gauche.", "Tu arrives sur 13. Donc 17 − 4 = 13."],
      questions: [
        ["Tu as 16 autocollants et tu en donnes 6. Combien t’en reste-t-il ?", 10],
        ["Il y a 20 livres sur une étagère. Tu en retires 7. Combien en reste-t-il ?", 13],
        ["Tu as 14 cartes et tu en donnes 5. Combien t’en reste-t-il ?", 9]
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
    $('practice-model').textContent = "Montrer une étape";
  };
  $('practice-model').onclick = () => {
    $('practice-model-step').textContent = pack.steps[step];
    modelPosition(step === 0 ? pack.start : pack.end);
    step = (step + 1) % pack.steps.length;
    $('practice-model').textContent = step ? "Montrer l’étape suivante" : "Revoir l’exemple";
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
      ? "C’est juste. Comment as-tu choisi ta première étape ?"
      : "Réessaie. Demande-toi si la quantité augmente ou diminue.";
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
      status.textContent = "La lecture de photo n’est pas disponible dans cette langue. Colle ou écris ta question ci-dessus.";
      return;
    }
    if (!file || file.size > 12 * 1024 * 1024) {
      status.textContent = "Choisis une photo de moins de 12 Mo.";
      return;
    }
    const run = ++attempt;
    const active = () => run === attempt && status.isConnected;
    button.disabled = true;
    review.hidden = true;
    status.textContent = "Lecture de la photo sur cet appareil…";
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
        status.textContent = "Aucun texte imprimé trouvé. Essaie une photo plus claire ou plus proche, ou écris la question.";
        return;
      }
      draft.value = result;
      review.hidden = false;
      status.textContent = "Vérifie le texte, surtout les nombres et les symboles.";
      draft.focus();
    } catch {
      if (active()) status.textContent = "La lecture a échoué. Essaie une photo plus petite ou écris la question.";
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
      status.textContent = "Ta question contient déjà du texte. Copie le texte reconnu et colle-le où tu veux.";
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
