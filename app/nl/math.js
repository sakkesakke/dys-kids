const mathStories = [
  { start: 6, change: 3, text: "Sam heeft 6 stickers. Een vriend geeft Sam er nog 3.", question: "Hoeveel stickers heeft Sam nu?" },
  { start: 9, change: -4, text: "Mina heeft 9 potloden. Ze leent er 4 uit aan een vriendin.", question: "Hoeveel potloden heeft Mina nog?" },
  { start: 4, change: 5, text: "Er staan 4 boeken op een plank. Lee zet er 5 bij.", question: "Hoeveel boeken staan er nu op de plank?" },
  { start: 8, change: -3, text: "Omar heeft 8 kralen. Hij gebruikt er 3 voor een armband.", question: "Hoeveel kralen heeft Omar nog?" }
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
    if (a === b) result.textContent = a + ' = ' + b + '. ' + "De getallen zijn even groot.";
    else result.textContent = Math.max(a, b) + ' > ' + Math.min(a, b) + '. ' + "Het eerst getoonde getal is groter.";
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
    $('counter-status').textContent = "Stippen: " + count + ' / 20';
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
      status.textContent = "Voor deze taal is er geen stem op dit apparaat. Je kunt de tekst wel lezen.";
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
        status.textContent = "Het voorlezen startte niet. Je kunt de som hierboven lezen.";
      }
    };
    // The paper shows the same words, with one space between story and question, as the voice reads.
    window.DysKidsHighlight?.attach(speech, $('story-paper'));
    window.speechSynthesis.speak(speech);
  };
  $('story-stop').onclick = stopAudio;

  const direction = () => story.change > 0 ? "naar rechts" : "naar links";
  $('story-options').onclick = event => {
    const operation = event.target.closest('button')?.dataset.operation;
    if (!operation) return;
    const adding = story.change > 0;
    if ((operation === 'add') !== adding) {
      $('story-feedback').textContent = "Stel je het verhaal voor. Zijn er op het einde meer of minder spullen?";
      return;
    }
    $('story-feedback').textContent = adding ? "Het aantal wordt groter. Tel op." : "Het aantal wordt kleiner. Trek af.";
    $('story-model').hidden = false;
    if (jumps === 0) $('line-status').textContent = "Begin bij " + position + ". Maak " + Math.abs(story.change) + " stappen " + direction() + '.';
  };

  $('story-step').onclick = () => {
    position += Math.sign(story.change);
    jumps += 1;
    renderLine();
    const remaining = Math.abs(story.change) - jumps;
    $('line-status').textContent = remaining
      ? "Je staat op " + position + '. ' + remaining + (remaining === 1 ? " sprong te gaan." : " sprongen te gaan.")
      : "Je komt uit op " + position + ". Gebruik dat getal om te antwoorden.";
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
      ? "Ja. " + story.start + (story.change > 0 ? " plus " : " min ") + Math.abs(story.change) + " is " + Number(answer) + '.'
      : "Maak de sprongen op de lijn. Waar land je na de laatste sprong?";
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
    const rows = [["Eerste", ...group(first)], ["Tweede", ...group(second)]];
    if (stage >= 1 && carry) rows.unshift(["Onthouden", '', carry, '']);
    if (stage === 2) rows.push(["Totaal", ...group(first + second)]);
    else if (stage === 1) rows.push(["Totaal", '', '', ones % 10]);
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
    $('column-step').textContent = "Tel de eenheden op";
    $('column-status').textContent = "Begin met de eenheden rechts.";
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
        ? " Ruil 10 eenheden voor 1 tiental. Schrijf " + (ones % 10) + " bij de eenheden."
        : " Schrijf " + ones + " bij de eenheden.";
      $('column-status').textContent = (first % 10) + " plus " + (second % 10) + " wordt " + ones + " eenheden." + explanation;
      $('column-step').textContent = "Tel de tientallen op";
    } else {
      const tens = Math.floor(first / 10) + Math.floor(second / 10) + carry;
      const regroup = tens >= 10 ? " Ruil 10 tientallen voor 1 honderdtal." : '';
      $('column-status').textContent = "Je hebt " + tens + " tientallen" + (carry ? ", met het onthouden tiental erbij." : '.') + regroup + " Het totaal is " + (first + second) + '.';
      $('column-step').disabled = true;
    }
  };

  reset();
}
