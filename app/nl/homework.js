const homeworkExample = "Er staan 16 boeken op een plank. Een vriend zet er 7 bij. Hoeveel boeken staan er nu?";

const homework = {
  text: '', stage: 0, part: 0, editing: true,
  language: 'nl', speed: '0.85', known: '', goal: '', notes: '', reflection: '',
  tool: 'notes', start: '', size: '1', positions: [], digits: {},
  hint: 0, message: ''
};

const homeworkHints = {
  notes: [
    "Kijk naar het vraagwoord. Moet je iets noemen, beschrijven, vergelijken of uitleggen?",
    "Kies één feit bij ‘Wat weet ik?’. Schrijf of teken hoe het je helpt.",
    "Lees je antwoord naast de vraag. Heb je elk deel beantwoord?"
  ],
  line: [
    "Zoek het startgetal en kies de spronggrootte. Gebruik 1 voor sprongen van één.",
    "Wordt het aantal groter? Spring naar rechts. Wordt het kleiner? Spring naar links. Tel de sprongen.",
    "Lees het getal waar je landt. Controleer of het antwoord groter of kleiner is zoals in het verhaal."
  ],
  grid: [
    "Schrijf één getal per rij. Zet het laatste cijfer bij de eenheden, daarna links de tientallen en honderdtallen.",
    "Begin bij het optellen met de eenheden. Ruil tien eenheden voor één tiental en noteer dat in ‘Onthouden’.",
    "Werk naar links. Lees je uitkomst hardop en controleer of die past bij de opgave."
  ]
};

function loadHomeworkExample() {
  if (homework.text.trim()) {
    homework.message = "Je vraag staat er al. Ga verder of bewerk ze om een andere te proberen.";
    return;
  }
  homework.text = homeworkExample;
  homework.language = 'nl';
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
    $('homework-count').textContent = "Stukje " + (state.part + 1) + " van " + pieces.length;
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
      state.message = "Plak of typ de vraag waarmee je hulp wilt.";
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
      $('homework-position').textContent = "Kies een startgetal om te beginnen.";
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
      status.textContent = "Voor deze taal is er geen stem op dit apparaat. Je kunt de tekst wel lezen.";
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
        status.textContent = "Het voorlezen startte niet. Probeer een andere taal of lees de tekst hierboven.";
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
    $('homework-hint').textContent = state.hint === 0 ? "Geef me een hint" : state.hint === 3 ? "Toon de eerste hint opnieuw" : "Volgende hint";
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
    title.textContent = "Mijn huiswerk · Dys Kids";
    sheet.append(title);
    for (const [label, value] of [
      ["Vraag", state.text], ["Wat ik weet", state.known],
      ["Wat ik moet uitzoeken", state.goal], ["Mijn uitwerking", state.notes], ["Wat heeft mij geholpen?", state.reflection]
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
      trail.textContent = "Getallenlijn: " + state.positions.join(' → ');
      sheet.append(trail);
    }
    document.querySelector('.homework-print-sheet')?.remove();
    const credit = document.createElement('p');
    credit.textContent = "Gemaakt door en eigendom van Said Amghar. © 2026 Said Amghar. Alle rechten voorbehouden.";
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
      ? "Op " + position + ". Aantal sprongen: " + (positions.length - 1) + '.'
      : "Kies een startgetal om te beginnen.";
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
      $('homework-position').textContent = "Je hebt 100 sprongen gemaakt. Kies een nieuw startgetal of maak een sprong ongedaan.";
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
  const columns = ["Honderdtallen", "Tientallen", "Eenheden"];
  for (const row of ["Onthouden", "Eerste getal", "Tweede getal", "Uitkomst"]) {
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
