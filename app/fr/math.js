const mathStories = [
  { start: 6, change: 3, text: "Sam a 6 autocollants. Un ami lui en donne 3 de plus.", question: "Combien d’autocollants Sam a-t-il maintenant ?" },
  { start: 9, change: -4, text: "Mina a 9 crayons. Elle en prête 4 à une amie.", question: "Combien de crayons reste-t-il à Mina ?" },
  { start: 4, change: 5, text: "Il y a 4 livres sur une étagère. Lee en ajoute 5.", question: "Combien de livres y a-t-il maintenant sur l’étagère ?" },
  { start: 8, change: -3, text: "Omar a 8 perles. Il en utilise 3 pour un bracelet.", question: "Combien de perles reste-t-il à Omar ?" }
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
    if (a === b) result.textContent = a + ' = ' + b + '. ' + "Les deux nombres sont égaux.";
    else result.textContent = Math.max(a, b) + ' > ' + Math.min(a, b) + '. ' + "Le premier nombre affiché est le plus grand.";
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
    $('counter-status').textContent = "Points : " + count + ' / 20';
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
      status.textContent = "Aucune voix hors ligne n’est disponible dans cette langue. Tu peux toujours lire le texte.";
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
        status.textContent = "La lecture n’a pas démarré. Tu peux lire le problème ci-dessus.";
      }
    };
    // The paper shows the same words, with one space between story and question, as the voice reads.
    window.DysKidsHighlight?.attach(speech, $('story-paper'));
    window.speechSynthesis.speak(speech);
  };
  $('story-stop').onclick = stopAudio;

  const direction = () => story.change > 0 ? "vers la droite" : "vers la gauche";
  $('story-options').onclick = event => {
    const operation = event.target.closest('button')?.dataset.operation;
    if (!operation) return;
    const adding = story.change > 0;
    if ((operation === 'add') !== adding) {
      $('story-feedback').textContent = "Imagine la scène. Y a-t-il plus ou moins d’objets à la fin ?";
      return;
    }
    $('story-feedback').textContent = adding ? "La quantité augmente. Fais une addition." : "La quantité diminue. Fais une soustraction.";
    $('story-model').hidden = false;
    if (jumps === 0) $('line-status').textContent = "Pars de " + position + ". Fais " + Math.abs(story.change) + " pas " + direction() + '.';
  };

  $('story-step').onclick = () => {
    position += Math.sign(story.change);
    jumps += 1;
    renderLine();
    const remaining = Math.abs(story.change) - jumps;
    $('line-status').textContent = remaining
      ? "Tu es sur " + position + '. ' + remaining + (remaining === 1 ? " saut restant." : " sauts restants.")
      : "Tu arrives sur " + position + ". Utilise ce nombre pour répondre.";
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
      ? "Oui. " + story.start + (story.change > 0 ? " plus " : " moins ") + Math.abs(story.change) + " égale " + Number(answer) + '.'
      : "Fais les sauts sur la droite. Où arrives-tu après le dernier ?";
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
    const rows = [["Premier", ...group(first)], ["Deuxième", ...group(second)]];
    if (stage >= 1 && carry) rows.unshift(["Retenue", '', carry, '']);
    if (stage === 2) rows.push(["Total", ...group(first + second)]);
    else if (stage === 1) rows.push(["Total", '', '', ones % 10]);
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
    $('column-step').textContent = "Additionner les unités";
    $('column-status').textContent = "Commence par les unités à droite.";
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
        ? " Échange 10 unités contre 1 dizaine. Écris " + (ones % 10) + " dans la colonne des unités."
        : " Écris " + ones + " dans la colonne des unités.";
      $('column-status').textContent = (first % 10) + " plus " + (second % 10) + " donne " + ones + " unités." + explanation;
      $('column-step').textContent = "Additionner les dizaines";
    } else {
      const tens = Math.floor(first / 10) + Math.floor(second / 10) + carry;
      const regroup = tens >= 10 ? " Échange 10 dizaines contre 1 centaine." : '';
      $('column-status').textContent = "On obtient " + tens + " dizaines" + (carry ? ", retenue comprise." : '.') + regroup + " Le total est " + (first + second) + '.';
      $('column-step').disabled = true;
    }
  };

  reset();
}
