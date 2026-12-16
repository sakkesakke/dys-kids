const mathStories = [
  { start: 6, change: 3, text: "Sam hat 6 Sticker. Ein Freund schenkt Sam 3 weitere.", question: "Wie viele Sticker hat Sam jetzt?" },
  { start: 9, change: -4, text: "Mina hat 9 Stifte. Sie leiht einem Freund 4.", question: "Wie viele Stifte hat Mina noch?" },
  { start: 4, change: 5, text: "Im Regal stehen 4 Bücher. Lee stellt 5 weitere dazu.", question: "Wie viele Bücher stehen jetzt im Regal?" },
  { start: 8, change: -3, text: "Omar hat 8 Perlen. Er nimmt 3 für ein Armband.", question: "Wie viele Perlen hat Omar noch?" }
];

function bindMath() {
  bindMathCounters();
  bindCompareNumbers();
  bindMathStory();
  bindMathColumns();
}

function bindCompareNumbers() {
  const form = $('compare-form');
  const first = $('compare-first');
  const second = $('compare-second');
  const result = $('compare-result');
  function clearResult() { result.textContent = ''; }
  first.oninput = clearResult;
  second.oninput = clearResult;
  form.onsubmit = event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const a = first.valueAsNumber;
    const b = second.valueAsNumber;
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || a > 99 || b < 0 || b > 99) return;
    if (a === b) result.textContent = a + ' = ' + b + '. ' + "Beide Zahlen sind gleich groß.";
    else result.textContent = Math.max(a, b) + ' > ' + Math.min(a, b) + '. ' + "Die zuerst angezeigte Zahl ist größer.";
  };
}

function bindMathCounters() {
  let count = 0;
  const add = $('counter-add');
  const remove = $('counter-remove');
  function draw() {
    const dots = Array.from({length: 20}, (_, index) => {
      const dot = document.createElement('span');
      dot.className = index < count ? 'counter-dot filled' : 'counter-dot';
      return dot;
    });
    $('counter-dots').replaceChildren(...dots);
    $('counter-status').textContent = "Punkte: " + count + ' / 20';
    add.disabled = count === 20;
    remove.disabled = count === 0;
  }
  add.onclick = () => { if (count < 20) { count++; draw(); } };
  remove.onclick = () => { if (count > 0) { count--; draw(); } };
  $('counter-reset').onclick = () => { count = 0; draw(); };
  draw();
}

function bindMathStory() {
  let storyIndex = 0;
  let position, jumps, story;

  function renderLine() {
    const values = Array.from({length: 11}, (_, number) => {
      const tick = document.createElement('li');
      tick.textContent = number;
      if (number === position) tick.setAttribute('aria-current', 'step');
      return tick;
    });
    $('number-line').replaceChildren(...values);
  }

  function loadStory() {
    stopAudio();
    story = mathStories[storyIndex];
    position = story.start;
    jumps = 0;
    $('story-text').textContent = story.text;
    $('story-question').textContent = story.question;
    $('story-model').hidden = true;
    $('story-feedback').textContent = '';
    $('story-audio-status').textContent = '';
    $('answer-feedback').textContent = '';
    $('story-answer').reset();
    $('story-step').disabled = false;
    renderLine();
  }

  $('story-next').onclick = () => {
    storyIndex = (storyIndex + 1) % mathStories.length;
    loadStory();
    $('story-text').tabIndex = -1;
    $('story-text').focus();
  };

  $('story-listen').onclick = async () => {
    const status = $('story-audio-status');
    const voice = await getLocalVoice(document.documentElement.lang);
    if (!voice || !window.SpeechSynthesisUtterance) {
      status.textContent = "Auf dem Gerät ist keine Stimme für diese Sprache verfügbar. Du kannst den Text trotzdem lesen.";
      return;
    }
    stopAudio();
    status.textContent = '';
    const speech = new SpeechSynthesisUtterance(story.text + ' ' + story.question);
    speech.lang = voice.lang;
    speech.voice = voice;
    speech.rate = 0.85;
    speech.onerror = event => {
      if (status.isConnected && !['interrupted', 'canceled'].includes(event.error)) {
        status.textContent = "Die Wiedergabe konnte nicht starten. Du kannst die Aufgabe oben lesen.";
      }
    };
    // The paper shows the same words, with one space between story and question, as the voice reads.
    window.DysKidsHighlight?.attach(speech, $('story-paper'));
    window.speechSynthesis.speak(speech);
  };
  $('story-stop').onclick = stopAudio;

  const direction = () => story.change > 0 ? "rechts" : "links";
  $('story-options').onclick = event => {
    const operation = event.target.closest('button')?.dataset.operation;
    if (!operation) return;
    const adding = story.change > 0;
    if ((operation === 'add') !== adding) {
      $('story-feedback').textContent = "Stelle dir die Geschichte vor. Hat die Person am Ende mehr oder weniger?";
      return;
    }
    $('story-feedback').textContent = adding ? "Die Menge wird größer. Addiere." : "Die Menge wird kleiner. Subtrahiere.";
    $('story-model').hidden = false;
    if (jumps === 0) $('line-status').textContent = "Beginne bei " + position + ". Springe " + Math.abs(story.change) + " Schritte nach " + direction() + '.';
  };

  $('story-step').onclick = () => {
    position += Math.sign(story.change);
    jumps += 1;
    renderLine();
    const remaining = Math.abs(story.change) - jumps;
    $('line-status').textContent = remaining
      ? "Jetzt bei " + position + '. ' + remaining + (remaining === 1 ? " Sprung bleibt." : " Sprünge bleiben.")
      : "Du bist gelandet auf " + position + ". Nutze diese Zahl für deine Antwort.";
    if (!remaining) {
      $('story-result').focus();
      $('story-step').disabled = true;
    }
  };

  $('story-answer').onsubmit = event => {
    event.preventDefault();
    const answer = $('story-result').value.trim();
    const correct = /^\d+$/.test(answer) && Number(answer) === story.start + story.change;
    $('answer-feedback').textContent = correct
      ? "Richtig. " + story.start + (story.change > 0 ? " plus " : " minus ") + Math.abs(story.change) + " ergibt " + Number(answer) + '.'
      : "Probiere die Sprünge auf dem Zahlenstrahl. Wo landest du nach dem letzten Sprung?";
  };
  loadStory();
}

function bindMathColumns() {
  let stage = 0;
  let first = 27;
  let second = 18;
  const group = number => [number >= 100 ? Math.floor(number / 100) : '', number >= 10 ? Math.floor(number / 10) % 10 : '', number % 10];

  function drawRows() {
    const ones = first % 10 + second % 10;
    const carry = Math.floor(ones / 10);
    const rows = [["Erste Zahl", ...group(first)], ["Zweite Zahl", ...group(second)]];
    if (stage >= 1 && carry) rows.unshift(["Übertrag", '', carry, '']);
    if (stage === 2) rows.push(["Summe", ...group(first + second)]);
    else if (stage === 1) rows.push(["Summe", '', '', ones % 10]);
    $('place-rows').replaceChildren(...rows.map(([label, ...values]) => {
      const row = document.createElement('tr');
      const heading = document.createElement('th');
      heading.scope = 'row';
      heading.textContent = label;
      row.append(heading);
      for (const value of values) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      }
      return row;
    }));
  }

  function reset() {
    stage = 0;
    drawRows();
    $('column-step').disabled = false;
    $('column-step').textContent = "Einer addieren";
    $('column-status').textContent = "Beginne rechts bei den Einern.";
  }

  $('column-form').onsubmit = event => {
    event.preventDefault();
    first = $('first-number').valueAsNumber;
    second = $('second-number').valueAsNumber;
    reset();
  };

  $('column-step').onclick = () => {
    stage += 1;
    const ones = first % 10 + second % 10;
    const carry = Math.floor(ones / 10);
    drawRows();
    if (stage === 1) {
      const explanation = carry
        ? " Tausche 10 Einer gegen 1 Zehner. Schreibe " + (ones % 10) + " in die Einerspalte."
        : " Schreibe " + ones + " in die Einerspalte.";
      $('column-status').textContent = (first % 10) + " plus " + (second % 10) + " ergibt " + ones + " Einer." + explanation;
      $('column-step').textContent = "Zehner addieren";
    } else {
      const tens = Math.floor(first / 10) + Math.floor(second / 10) + carry;
      const regroup = tens >= 10 ? " Tausche 10 Zehner gegen 1 Hunderter." : '';
      $('column-status').textContent = "Es gibt " + tens + " Zehner" + (carry ? ", einschließlich des Übertrags." : '.') + regroup + " Die Summe ist " + (first + second) + '.';
      $('column-step').disabled = true;
    }
  };

  reset();
}
