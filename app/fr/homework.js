const homeworkExample = "Il y a 16 livres sur une étagère. Un ami en ajoute 7. Combien y en a-t-il maintenant ?";

const homework = {
  text: '', stage: 0, part: 0, editing: true,
  language: 'fr', speed: '0.85', known: '', goal: '', notes: '', reflection: '',
  tool: 'notes', start: '', size: '1', positions: [], digits: {},
  hint: 0, message: ''
};

const homeworkHints = {
  notes: [
    "Repère le mot de la consigne. Dois-tu nommer, décrire, comparer ou expliquer ?",
    "Choisis une information dans « Qu’est-ce que je sais ? ». Écris ou dessine comment elle t’aide.",
    "Relis ta réponse avec la question. As-tu répondu à tout ?"
  ],
  line: [
    "Trouve le nombre de départ et choisis la taille du saut. Mets 1 pour avancer d’un en un.",
    "Si la quantité augmente, saute à droite. Si elle diminue, saute à gauche. Compte tes sauts.",
    "Lis le nombre d’arrivée. Vérifie que ton résultat augmente ou diminue comme dans le problème."
  ],
  grid: [
    "Écris un nombre par ligne. Place le dernier chiffre dans les unités, puis les dizaines et les centaines à gauche.",
    "Pour additionner, commence par les unités. Échange dix unités contre une dizaine et note la retenue.",
    "Continue vers la gauche. Lis ton résultat et vérifie s’il correspond à la question."
  ]
};

function loadHomeworkExample() {
  if (homework.text.trim()) {
    homework.message = "Ta question est déjà là. Continue ou modifie-la pour en essayer une autre.";
    return;
  }
  homework.text = homeworkExample;
  homework.language = 'fr';
  homework.editing = false;
  homework.stage = 1;
  homework.part = 0;
}

function splitHomework(text, language) {
  const clean = text.trim();
  if (!clean) return [];
  const sentences = typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter(language, {granularity: 'sentence'}).segment(clean), item => item.segment)
    : clean.split(/(?<=[.!?؟])\s+|\n+/);
  return sentences.flatMap(sentence => {
    const words = sentence.trim().split(/\s+/);
    const chunks = [];
    for (let offset = 0; offset < words.length; offset += 20) {
      const chunk = words.slice(offset, offset + 20).join(' ');
      if (chunk) chunks.push(chunk);
    }
    return chunks;
  });
}

function bindHomework() {
  const state = homework;
  const textarea = $('homework-text');
  let pieces = [];
  let originalText = state.text;

  function showPart() {
    $('homework-piece').textContent = pieces[state.part] || '';
    $('homework-piece').lang = state.language;
    $('homework-count').textContent = "Partie " + (state.part + 1) + " sur " + pieces.length;
    $('homework-back-part').disabled = state.part === 0;
    $('homework-next-part').disabled = state.part >= pieces.length - 1;
  }

  function showStage() {
    $('homework-start').hidden = !state.editing;
    $('homework-reader').hidden = state.editing;
    $('homework-understanding').hidden = state.editing || state.stage < 2;
    $('homework-working').hidden = state.editing || state.stage < 3;
    document.querySelectorAll('.homework-steps li').forEach((item, index) => {
      if (index === Math.max(0, state.stage - 1)) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    if (!state.editing) {
      pieces = splitHomework(state.text, state.language);
      state.part = Math.min(state.part, pieces.length - 1);
      showPart();
    }
    $('homework-start-status').textContent = state.message;
  }

  function focusPanel(id) {
    $(id).querySelector('h2').focus();
  }

  textarea.value = state.text;
  textarea.oninput = () => { state.text = textarea.value; };
  $('homework-start').onsubmit = event => {
    event.preventDefault();
    const text = textarea.value.trim();
    if (!text) {
      state.message = "Colle ou écris la question qui te pose problème.";
      showStage();
      textarea.focus();
      return;
    }
    state.text = text;
    const questionChanged = text !== originalText.trim();
    if (questionChanged) {
      state.part = 0;
      state.stage = 1;
      state.known = '';
      state.goal = '';
      state.notes = '';
      state.reflection = '';
      state.tool = 'notes';
      state.start = '';
      state.size = '1';
      state.positions = [];
      state.digits = {};
      state.hint = 0;
      for (const field of ['known', 'goal', 'notes', 'reflection']) {
        $('homework-' + field).value = '';
      }
      $('homework-tool').value = state.tool;
      $('jump-start').value = '';
      $('jump-size').value = state.size;
      $('homework-ticks').replaceChildren();
      $('homework-ticks').hidden = true;
      $('homework-position').textContent = "Choisis un nombre de départ.";
      $('jump-left').disabled = true;
      $('jump-right').disabled = true;
      $('jump-undo').disabled = true;
      $('homework-grid-rows').querySelectorAll('input').forEach(input => { input.value = ''; });
      $('homework-grid').hidden = true;
      $('homework-line').hidden = true;
      showTool();
    }
    state.editing = false;
    state.stage = Math.max(1, state.stage);
    state.message = '';
    showStage();
    $('homework-speak').focus();
  };
  $('homework-example').onclick = () => {
    loadHomeworkExample();
    textarea.value = state.text;
    showStage();
    if (!state.editing) $('homework-speak').focus();
  };
  $('homework-edit').onclick = () => {
    stopAudio();
    originalText = state.text;
    state.editing = true;
    state.message = '';
    showStage();
    textarea.focus();
  };
  $('homework-understand').onclick = () => {
    state.stage = Math.max(2, state.stage);
    showStage();
    focusPanel('homework-understanding');
  };
  $('homework-work-next').onclick = () => {
    state.stage = 3;
    showStage();
    focusPanel('homework-working');
  };

  function changePart(by) {
    stopAudio();
    $('homework-audio-status').textContent = '';
    state.part += by;
    showPart();
    const button = $(by > 0 ? 'homework-next-part' : 'homework-back-part');
    if (button.disabled) $('homework-speak').focus();
  }
  $('homework-back-part').onclick = () => changePart(-1);
  $('homework-next-part').onclick = () => changePart(1);
  $('homework-stop').onclick = stopAudio;
  $('homework-language').value = state.language;
  updateVoiceChoices('homework-voice', state.language);
  $('homework-language').onchange = event => {
    stopAudio();
    state.language = event.target.value;
    selectedVoice = '';
    updateVoiceChoices('homework-voice', state.language);
    state.part = 0;
    showStage();
  };
  $('homework-speed').value = state.speed;
  $('homework-speed').onchange = event => {
    stopAudio();
    state.speed = event.target.value;
  };
  $('homework-speak').onclick = async () => {
    const status = $('homework-audio-status');
    const voice = await getLocalVoice(state.language);
    if (!voice || !window.SpeechSynthesisUtterance) {
      status.textContent = "Aucune voix hors ligne n’est disponible dans cette langue. Tu peux toujours lire le texte.";
      return;
    }
    stopAudio();
    status.textContent = '';
    const speech = new SpeechSynthesisUtterance(pieces[state.part]);
    speech.lang = voice.lang;
    speech.voice = voice;
    speech.rate = Number(state.speed);
    speech.onerror = event => {
      if (status.isConnected && !['interrupted', 'canceled'].includes(event.error)) {
        status.textContent = "La lecture n’a pas démarré. Essaie une autre langue ou lis le texte ci-dessus.";
      }
    };
    window.DysKidsHighlight?.attach(speech, $('homework-piece'));
    window.speechSynthesis.speak(speech);
  };

  for (const field of ['known', 'goal', 'notes', 'reflection']) {
    const input = $('homework-' + field);
    input.value = state[field];
    input.oninput = () => { state[field] = input.value; };
  }

  function showTool() {
    $('homework-line').hidden = state.tool !== 'line';
    $('homework-grid').hidden = state.tool !== 'grid';
    $('homework-hint-text').hidden = state.hint === 0;
    $('homework-hint-text').textContent = homeworkHints[state.tool][state.hint - 1] || '';
    $('homework-hint').textContent = state.hint === 0 ? "Donne-moi un indice" : state.hint === 3 ? "Revoir le premier indice" : "Indice suivant";
  }
  $('homework-tool').value = state.tool;
  $('homework-tool').onchange = event => {
    state.tool = event.target.value;
    state.hint = 0;
    showTool();
  };
  $('homework-hint').onclick = () => {
    state.hint = state.hint % 3 + 1;
    showTool();
  };
  $('homework-print').onclick = () => {
    const sheet = document.createElement('section');
    sheet.className = 'homework-print-sheet';
    const title = document.createElement('h1');
    title.textContent = "Mon devoir · Dys Kids";
    sheet.append(title);
    for (const [label, value] of [
      ["Question", state.text], ["Ce que je sais", state.known],
      ["Ce que je dois trouver", state.goal], ["Mon raisonnement", state.notes], ["Qu’est-ce qui m’a aidé ?", state.reflection]
    ]) {
      if (!value.trim()) continue;
      const heading = document.createElement('h2');
      heading.textContent = label;
      const text = document.createElement('p');
      text.dir = 'auto';
      text.textContent = value;
      sheet.append(heading, text);
    }
    if (Object.values(state.digits).some(Boolean)) {
      const grid = $('homework-grid').querySelector('table').cloneNode(true);
      grid.querySelectorAll('input').forEach(input => input.replaceWith(input.value));
      sheet.append(grid);
    }
    if (state.positions.length) {
      const trail = document.createElement('p');
      trail.textContent = "Droite numérique : " + state.positions.join(' → ');
      sheet.append(trail);
    }
    document.querySelector('.homework-print-sheet')?.remove();
    const credit = document.createElement('p');
    credit.textContent = "Créé par Said Amghar, propriétaire de Dys Kids. © 2026 Said Amghar. Tous droits réservés.";
    sheet.append(credit);
    document.body.append(sheet);
    window.addEventListener('afterprint', () => sheet.remove(), {once: true});
    window.print();
  };

  bindHomeworkCoach();
  bindSnapQuestion();
  bindWorkedPractice();
  bindHomeworkLine();
  bindHomeworkGrid();
  showTool();
  showStage();
}

function bindHomeworkLine() {
  const state = homework;
  const start = $('jump-start');
  const size = $('jump-size');
  start.value = state.start;
  size.value = state.size;
  start.oninput = () => { state.start = start.value; };
  size.oninput = () => { state.size = size.value; renderLine(); };

  function renderLine() {
    const positions = state.positions;
    const position = positions.at(-1);
    const step = size.validity.valid ? size.valueAsNumber : 1;
    const ticks = position === undefined ? [] : Array.from({length: 5}, (_, index) => {
      const number = position + (index - 2) * step;
      const tick = document.createElement('li');
      tick.textContent = number;
      if (index === 2) tick.setAttribute('aria-current', 'step');
      return tick;
    });
    $('homework-ticks').replaceChildren(...ticks);
    $('homework-ticks').hidden = !ticks.length;
    $('jump-left').disabled = !positions.length;
    $('jump-right').disabled = !positions.length;
    $('jump-undo').disabled = positions.length < 2;
    $('homework-position').textContent = positions.length
      ? "Position : " + position + ". Sauts effectués : " + (positions.length - 1) + '.'
      : "Choisis un nombre de départ.";
  }
  $('homework-line-form').onsubmit = event => {
    event.preventDefault();
    state.positions = [start.valueAsNumber];
    renderLine();
    $('jump-right').focus();
  };
  function jump(direction) {
    if (!size.reportValidity()) return;
    if (state.positions.length >= 101) {
      $('homework-position').textContent = "Tu as fait 100 sauts. Change le départ ou annule un saut.";
      return;
    }
    state.positions.push(state.positions.at(-1) + direction * size.valueAsNumber);
    renderLine();
  }
  $('jump-left').onclick = () => jump(-1);
  $('jump-right').onclick = () => jump(1);
  $('jump-undo').onclick = () => {
    state.positions.pop();
    renderLine();
    if ($('jump-undo').disabled) $('jump-right').focus();
  };
  renderLine();
}

function bindHomeworkGrid() {
  const columns = ["Centaines", "Dizaines", "Unités"];
  for (const row of ["Retenue", "Premier nombre", "Deuxième nombre", "Résultat"]) {
    const tr = document.createElement('tr');
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = row;
    tr.append(heading);
    for (const column of columns) {
      const cell = document.createElement('td');
      const input = document.createElement('input');
      const key = row + ' ' + column;
      input.setAttribute('aria-label', row + ', ' + column);
      input.inputMode = 'numeric';
      input.maxLength = 1;
      input.value = homework.digits[key] || '';
      input.oninput = () => {
        input.value = input.value.replace(/[^0-9]/g, '').slice(0, 1);
        homework.digits[key] = input.value;
      };
      cell.append(input);
      tr.append(cell);
    }
    $('homework-grid-rows').append(tr);
  }
}
