const mathStories = [
  { start: 6, change: 3, text: 'Sam has 6 stickers. A friend gives Sam 3 more.', question: 'How many stickers does Sam have now?' },
  { start: 9, change: -4, text: 'Mina has 9 pencils. She lends 4 to a friend.', question: 'How many pencils does Mina have left?' },
  { start: 4, change: 5, text: 'There are 4 books on a shelf. Lee puts 5 more on the shelf.', question: 'How many books are on the shelf now?' },
  { start: 8, change: -3, text: 'Omar has 8 beads. He uses 3 to make a bracelet.', question: 'How many beads does Omar have left?' }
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
    if (a === b) result.textContent = a + ' = ' + b + '. ' + 'Both numbers are equal.';
    else result.textContent = Math.max(a, b) + ' > ' + Math.min(a, b) + '. ' + 'The first number shown is larger.';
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
    $('counter-status').textContent = 'Dots: ' + count + ' / 20';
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
      status.textContent = 'No on-device voice is available for this language. You can still read the text.';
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
        status.textContent = 'Audio could not start. You can still read the problem above.';
      }
    };
    // The paper shows the same words, with one space between story and question, as the voice reads.
    window.DysKidsHighlight?.attach(speech, $('story-paper'));
    window.speechSynthesis.speak(speech);
  };
  $('story-stop').onclick = stopAudio;

  const direction = () => story.change > 0 ? 'right' : 'left';
  $('story-options').onclick = event => {
    const operation = event.target.closest('button')?.dataset.operation;
    if (!operation) return;
    const adding = story.change > 0;
    if ((operation === 'add') !== adding) {
      $('story-feedback').textContent = 'Picture the story. Does the person end up with more or fewer items?';
      return;
    }
    $('story-feedback').textContent = adding ? 'The amount grows. Use addition.' : 'The amount gets smaller. Use subtraction.';
    $('story-model').hidden = false;
    if (jumps === 0) $('line-status').textContent = 'Start at ' + position + '. Move ' + Math.abs(story.change) + ' steps ' + direction() + '.';
  };

  $('story-step').onclick = () => {
    position += Math.sign(story.change);
    jumps += 1;
    renderLine();
    const remaining = Math.abs(story.change) - jumps;
    $('line-status').textContent = remaining
      ? 'Now at ' + position + '. ' + remaining + (remaining === 1 ? ' jump left to make.' : ' jumps left to make.')
      : 'You landed on ' + position + '. Use that number to answer the question.';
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
      ? 'Yes. ' + story.start + (story.change > 0 ? ' plus ' : ' minus ') + Math.abs(story.change) + ' equals ' + Number(answer) + '.'
      : 'Try the jumps on the line. Where do you land after the last jump?';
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
    const rows = [['First', ...group(first)], ['Second', ...group(second)]];
    if (stage >= 1 && carry) rows.unshift(['Regroup', '', carry, '']);
    if (stage === 2) rows.push(['Total', ...group(first + second)]);
    else if (stage === 1) rows.push(['Total', '', '', ones % 10]);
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
    $('column-step').textContent = 'Add the ones';
    $('column-status').textContent = 'Start with the ones on the right.';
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
        ? ' Trade 10 ones for 1 ten. Write ' + (ones % 10) + ' in the ones column.'
        : ' Write ' + ones + ' in the ones column.';
      $('column-status').textContent = (first % 10) + ' plus ' + (second % 10) + ' makes ' + ones + ' ones.' + explanation;
      $('column-step').textContent = 'Add the tens';
    } else {
      const tens = Math.floor(first / 10) + Math.floor(second / 10) + carry;
      const regroup = tens >= 10 ? ' Trade 10 tens for 1 hundred.' : '';
      $('column-status').textContent = 'There are ' + tens + ' tens' + (carry ? ', including the regrouped ten.' : '.') + regroup + ' The total is ' + (first + second) + '.';
      $('column-step').disabled = true;
    }
  };

  reset();
}
