const mathStories = [
  { start: 6, change: 3, text: "Sam tiene 6 pegatinas. Un amigo le da 3 más.", question: "¿Cuántas pegatinas tiene Sam ahora?" },
  { start: 9, change: -4, text: "Mina tiene 9 lápices. Presta 4 a un amigo.", question: "¿Cuántos lápices le quedan a Mina?" },
  { start: 4, change: 5, text: "Hay 4 libros en una estantería. Lee coloca 5 más.", question: "¿Cuántos libros hay ahora en la estantería?" },
  { start: 8, change: -3, text: "Omar tiene 8 cuentas. Usa 3 para hacer una pulsera.", question: "¿Cuántas cuentas le quedan a Omar?" }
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
    if (a === b) result.textContent = a + ' = ' + b + '. ' + "Ambos números son iguales.";
    else result.textContent = Math.max(a, b) + ' > ' + Math.min(a, b) + '. ' + "El primer número mostrado es mayor.";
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
    $('counter-status').textContent = "Puntos: " + count + ' / 20';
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
      status.textContent = "No hay una voz disponible en el dispositivo para este idioma. Puedes leer el texto.";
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
        status.textContent = "No se pudo iniciar el audio. Puedes leer el problema de arriba.";
      }
    };
    // The paper shows the same words, with one space between story and question, as the voice reads.
    window.DysKidsHighlight?.attach(speech, $('story-paper'));
    window.speechSynthesis.speak(speech);
  };
  $('story-stop').onclick = stopAudio;

  const direction = () => story.change > 0 ? "derecha" : "izquierda";
  $('story-options').onclick = event => {
    const operation = event.target.closest('button')?.dataset.operation;
    if (!operation) return;
    const adding = story.change > 0;
    if ((operation === 'add') !== adding) {
      $('story-feedback').textContent = "Imagina la historia. ¿La persona termina con más o menos objetos?";
      return;
    }
    $('story-feedback').textContent = adding ? "La cantidad aumenta. Usa la suma." : "La cantidad disminuye. Usa la resta.";
    $('story-model').hidden = false;
    if (jumps === 0) $('line-status').textContent = "Empieza en " + position + ". Salta " + Math.abs(story.change) + " pasos hacia la " + direction() + '.';
  };

  $('story-step').onclick = () => {
    position += Math.sign(story.change);
    jumps += 1;
    renderLine();
    const remaining = Math.abs(story.change) - jumps;
    $('line-status').textContent = remaining
      ? "Ahora en " + position + '. ' + remaining + (remaining === 1 ? " salto por hacer." : " saltos por hacer.")
      : "Has llegado a " + position + ". Usa ese número para responder.";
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
      ? "Sí. " + story.start + (story.change > 0 ? " más " : " menos ") + Math.abs(story.change) + " es igual a " + Number(answer) + '.'
      : "Prueba los saltos en la recta. ¿Dónde llegas después del último salto?";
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
    const rows = [["Primero", ...group(first)], ["Segundo", ...group(second)]];
    if (stage >= 1 && carry) rows.unshift(["Llevar", '', carry, '']);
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
    $('column-step').textContent = "Sumar las unidades";
    $('column-status').textContent = "Empieza por las unidades de la derecha.";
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
        ? " Cambia 10 unidades por 1 decena. Escribe " + (ones % 10) + " en la columna de unidades."
        : " Escribe " + ones + " en la columna de unidades.";
      $('column-status').textContent = (first % 10) + " más " + (second % 10) + " son " + ones + " unidades." + explanation;
      $('column-step').textContent = "Sumar las decenas";
    } else {
      const tens = Math.floor(first / 10) + Math.floor(second / 10) + carry;
      const regroup = tens >= 10 ? " Cambia 10 decenas por 1 centena." : '';
      $('column-status').textContent = "Hay " + tens + " decenas" + (carry ? ", incluida la decena llevada." : '.') + regroup + " El total es " + (first + second) + '.';
      $('column-step').disabled = true;
    }
  };

  reset();
}
