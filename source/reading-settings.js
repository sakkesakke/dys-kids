/* DysKids reading settings: text size, spacing, letters and background colour.
   Everything is saved only in this browser (localStorage). No server, no account. */
(function () {
  'use strict';

  var KEY = 'dyskids-reading-settings';
  var DEFAULTS = { size: 'm', spacing: 'normal', font: 'site', bg: 'none' };

  var SIZES = { s: 0.9, m: 1, l: 1.2, xl: 1.4 };
  // Spacing follows British Dyslexia Association advice (letters ~0.35 of a letter, line height 1.5+).
  var SPACING = {
    normal: { letter: 'normal', word: 'normal', line: 'inherit' },
    wide:   { letter: '0.06em', word: '0.2em',  line: '1.7' },
    extra:  { letter: '0.12em', word: '0.35em', line: '2' }
  };
  var BGS = { none: null, cream: '#faf7ed', blue: '#e4eef8', yellow: '#fbf3c9', green: '#e3f1e4' };

  var TEXT = {
    en: { open: 'Reading settings', title: 'Make reading easier', hint: 'Choose what feels best for your eyes. It is saved on this device.',
          size: 'Text size', spacing: 'Space between letters and lines', font: 'Letters', bg: 'Background colour',
          normal: 'Normal', wide: 'Wide', extra: 'Extra wide', site: 'Normal', easy: 'Wide letters',
          none: 'Standard', cream: 'Cream', blue: 'Blue', yellow: 'Yellow', green: 'Green',
          preview: 'The fox reads one small step at a time.', reset: 'Reset', done: 'Done' },
    fr: { open: 'Réglages de lecture', title: 'Lire plus facilement', hint: 'Choisis ce qui est le plus confortable pour tes yeux. C’est gardé sur cet appareil.',
          size: 'Taille du texte', spacing: 'Espace entre les lettres et les lignes', font: 'Lettres', bg: 'Couleur du fond',
          normal: 'Normal', wide: 'Large', extra: 'Très large', site: 'Normales', easy: 'Lettres larges',
          none: 'Standard', cream: 'Crème', blue: 'Bleu', yellow: 'Jaune', green: 'Vert',
          preview: 'Le renard lit un petit pas à la fois.', reset: 'Réinitialiser', done: 'Terminé' },
    nl: { open: 'Leesinstellingen', title: 'Makkelijker lezen', hint: 'Kies wat het fijnst is voor je ogen. Het wordt op dit apparaat bewaard.',
          size: 'Tekstgrootte', spacing: 'Ruimte tussen letters en regels', font: 'Letters', bg: 'Achtergrondkleur',
          normal: 'Normaal', wide: 'Breed', extra: 'Extra breed', site: 'Normaal', easy: 'Brede letters',
          none: 'Standaard', cream: 'Crème', blue: 'Blauw', yellow: 'Geel', green: 'Groen',
          preview: 'De vos leest stap voor stap.', reset: 'Herstellen', done: 'Klaar' },
    de: { open: 'Leseeinstellungen', title: 'Leichter lesen', hint: 'Wähle, was für deine Augen am angenehmsten ist. Es wird auf diesem Gerät gespeichert.',
          size: 'Textgröße', spacing: 'Abstand zwischen Buchstaben und Zeilen', font: 'Buchstaben', bg: 'Hintergrundfarbe',
          normal: 'Normal', wide: 'Weit', extra: 'Extra weit', site: 'Normal', easy: 'Breite Buchstaben',
          none: 'Standard', cream: 'Creme', blue: 'Blau', yellow: 'Gelb', green: 'Grün',
          preview: 'Der Fuchs liest Schritt für Schritt.', reset: 'Zurücksetzen', done: 'Fertig' },
    es: { open: 'Ajustes de lectura', title: 'Leer más fácil', hint: 'Elige lo que sea más cómodo para tus ojos. Se guarda en este dispositivo.',
          size: 'Tamaño del texto', spacing: 'Espacio entre letras y líneas', font: 'Letras', bg: 'Color de fondo',
          normal: 'Normal', wide: 'Amplio', extra: 'Muy amplio', site: 'Normales', easy: 'Letras anchas',
          none: 'Estándar', cream: 'Crema', blue: 'Azul', yellow: 'Amarillo', green: 'Verde',
          preview: 'El zorro lee paso a paso.', reset: 'Restablecer', done: 'Listo' }
  };

  function lang() {
    var l = (document.documentElement.lang || '').slice(0, 2).toLowerCase();
    if (!TEXT[l]) { var m = location.pathname.match(/^\/(en|fr|nl|de|es)\//); l = m ? m[1] : 'en'; }
    return l;
  }

  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); return Object.assign({}, DEFAULTS, s || {}); }
    catch (e) { return Object.assign({}, DEFAULTS); }
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode */ } }

  var state = load();

  function apply() {
    var root = document.documentElement;
    var sp = SPACING[state.spacing] || SPACING.normal;
    root.style.setProperty('--rs-scale', SIZES[state.size] || 1);
    root.style.setProperty('--rs-letter', sp.letter);
    root.style.setProperty('--rs-word', sp.word);
    root.style.setProperty('--rs-line', sp.line);
    var changed = state.size !== 'm' || state.spacing !== 'normal';
    root.classList.toggle('rs-on', changed);
    root.classList.toggle('rs-font-easy', state.font === 'easy');
    if (BGS[state.bg]) root.setAttribute('data-rs-bg', state.bg); else root.removeAttribute('data-rs-bg');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta && BGS[state.bg]) meta.setAttribute('content', BGS[state.bg]);
  }

  // Apply right away, before the page is drawn, so there is no flash.
  apply();

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    for (var k in attrs) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }

  function group(t, key, options, render) {
    var box = el('div', { class: 'rs-choices', role: 'group' });
    options.forEach(function (v) {
      var b = el('button', { type: 'button', 'data-key': key, 'data-value': v, 'aria-pressed': String(state[key] === v) });
      render(b, v);
      box.appendChild(b);
    });
    var fs = el('fieldset', { class: 'rs-group' }, [el('legend', { text: t[key] }), box]);
    return fs;
  }

  function build() {
    if (document.querySelector('.rs-toggle')) return;
    var t = TEXT[lang()];

    var toggle = el('button', { type: 'button', class: 'rs-toggle', 'aria-expanded': 'false', 'aria-controls': 'rs-panel' });
    toggle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
      '<path d="M4 7V5h16v2M9 19h6M12 5v14"/></svg>';
    toggle.appendChild(el('span', { text: t.open }));

    var panel = el('div', { class: 'rs-panel', id: 'rs-panel', role: 'dialog', 'aria-labelledby': 'rs-title', hidden: '' });
    panel.appendChild(el('h2', { id: 'rs-title', text: t.title }));
    panel.appendChild(el('p', { class: 'rs-hint', text: t.hint }));

    panel.appendChild(group(t, 'size', ['s', 'm', 'l', 'xl'], function (b, v) {
      b.textContent = 'A'; b.style.fontSize = (15 * SIZES[v]) + 'px';
      b.setAttribute('aria-label', t.size + ' ' + ({ s: 'S', m: 'M', l: 'L', xl: 'XL' })[v]);
    }));
    panel.appendChild(group(t, 'spacing', ['normal', 'wide', 'extra'], function (b, v) { b.textContent = t[v]; }));
    panel.appendChild(group(t, 'font', ['site', 'easy'], function (b, v) {
      b.textContent = t[v]; if (v === 'easy') b.style.fontFamily = 'Verdana, Tahoma, sans-serif';
    }));
    panel.appendChild(group(t, 'bg', ['none', 'cream', 'blue', 'yellow', 'green'], function (b, v) {
      b.className = 'rs-swatch'; b.setAttribute('aria-label', t[v]); b.title = t[v];
      var dot = el('span'); dot.style.background = BGS[v] || '#ffffff'; b.appendChild(dot);
    }));

    panel.appendChild(el('p', { class: 'rs-preview', text: t.preview }));

    var reset = el('button', { type: 'button', class: 'rs-reset', text: t.reset });
    var done = el('button', { type: 'button', class: 'rs-done', text: t.done });
    panel.appendChild(el('div', { class: 'rs-actions' }, [reset, done]));

    function refresh() {
      panel.querySelectorAll('[data-key]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(state[b.getAttribute('data-key')] === b.getAttribute('data-value')));
      });
    }
    function open(yes) {
      panel.hidden = !yes;
      toggle.setAttribute('aria-expanded', String(yes));
      if (yes) { var first = panel.querySelector('[aria-pressed="true"]'); if (first) first.focus(); }
      else toggle.focus();
    }

    panel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-key]');
      if (!b) return;
      state[b.getAttribute('data-key')] = b.getAttribute('data-value');
      save(state); apply(); refresh();
    });
    reset.addEventListener('click', function () { state = Object.assign({}, DEFAULTS); save(state); apply(); refresh(); });
    done.addEventListener('click', function () { open(false); });
    toggle.addEventListener('click', function () { open(panel.hidden); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) open(false); });

    // Keep settings in step when another tab changes them.
    window.addEventListener('storage', function (e) { if (e.key === KEY) { state = load(); apply(); refresh(); } });

    document.body.classList.add('rs-has-toggle');
    document.body.appendChild(toggle);
    document.body.appendChild(panel);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();

  window.DysKidsReadingSettings = { get: function () { return Object.assign({}, state); }, apply: apply };
})();
