/* DysKids word highlighting: marks each word on screen while read-aloud speaks it.
   Usage, right before speechSynthesis.speak(utterance):
     DysKidsHighlight.attach(utterance, elementThatShowsTheText);
   The utterance text must equal element.textContent (or be a part of it: pass that as offset).
   Uses the voice's word "boundary" events. Voices that send none (common on Android)
   get a timed estimate instead. Nothing leaves the device. */
(function () {
  'use strict';

  var CLASS = 'dk-word';
  var NOW = 'dk-word-now';
  var current = null; // { el, spans, timer, done }

  // Wrap every word in a <span>, keeping the element's own structure (lists, line breaks).
  // Each span remembers where its word starts and ends in element.textContent.
  function wrap(el) {
    var spans = [];
    var pos = 0;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var text = node.nodeValue;
      if (node.parentNode && node.parentNode.classList && node.parentNode.classList.contains(CLASS)) {
        // Already wrapped by an earlier run: reuse it.
        var s = node.parentNode;
        s.dataset.start = pos; s.dataset.end = pos + text.length;
        spans.push(s); pos += text.length; return;
      }
      var frag = document.createDocumentFragment();
      var re = /\S+/g, last = 0, m;
      while ((m = re.exec(text))) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var span = document.createElement('span');
        span.className = CLASS;
        span.textContent = m[0];
        span.dataset.start = pos + m.index;
        span.dataset.end = pos + m.index + m[0].length;
        frag.appendChild(span);
        spans.push(span);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      pos += text.length;
      node.parentNode.replaceChild(frag, node);
    });
    return spans;
  }

  function mark(spans, i) {
    spans.forEach(function (s, k) { s.classList.toggle(NOW, k === i); });
    var s = spans[i];
    if (s && s.scrollIntoView) {
      var r = s.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) s.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  function stop() {
    if (!current) return;
    clearTimeout(current.timer);
    clearTimeout(current.wait);
    current.spans.forEach(function (s) { s.classList.remove(NOW); });
    current.done = true;
    current = null;
  }

  // Timed estimate for voices without boundary events: about 2.6 words a second at rate 1,
  // longer words and punctuation take a little longer.
  function estimate(run, fromIndex) {
    var i = fromIndex;
    function step() {
      if (run.done || i >= run.spans.length) return;
      mark(run.spans, i);
      var w = run.spans[i].textContent;
      var ms = (220 + w.length * 45 + (/[.!?;:]$/.test(w) ? 350 : /,$/.test(w) ? 180 : 0)) / (run.rate || 1);
      i++;
      run.timer = setTimeout(step, ms);
    }
    step();
  }

  function attach(utterance, el, offset) {
    stop();
    if (!utterance || !el) return;
    offset = offset || 0;
    var spans = wrap(el).filter(function (s) {
      var end = Number(s.dataset.end);
      return end > offset && Number(s.dataset.start) < offset + utterance.text.length;
    });
    if (!spans.length) return;
    var run = { el: el, spans: spans, timer: 0, wait: 0, done: false, gotBoundary: false, rate: utterance.rate };
    current = run;

    var prevStart = utterance.onstart, prevBoundary = utterance.onboundary,
        prevEnd = utterance.onend, prevError = utterance.onerror;

    utterance.onstart = function (e) {
      if (run.done) return;
      mark(spans, 0);
      // If the voice sends no word events soon, switch to the timed estimate.
      run.wait = setTimeout(function () { if (!run.gotBoundary && !run.done) estimate(run, 1); }, 700);
      if (prevStart) prevStart.call(this, e);
    };
    utterance.onboundary = function (e) {
      if (!run.done && (e.name === 'word' || e.name === undefined)) {
        run.gotBoundary = true;
        clearTimeout(run.timer);
        var at = offset + e.charIndex;
        for (var i = spans.length - 1; i >= 0; i--) {
          if (Number(spans[i].dataset.start) <= at) { mark(spans, i); break; }
        }
      }
      if (prevBoundary) prevBoundary.call(this, e);
    };
    utterance.onend = function (e) { if (current === run) stop(); if (prevEnd) prevEnd.call(this, e); };
    utterance.onerror = function (e) { if (current === run) stop(); if (prevError) prevError.call(this, e); };
  }

  // Any speechSynthesis.cancel() (the site's Stop, Back and Next buttons) also clears the highlight.
  if (window.speechSynthesis && window.speechSynthesis.cancel) {
    var cancel = window.speechSynthesis.cancel.bind(window.speechSynthesis);
    window.speechSynthesis.cancel = function () { stop(); return cancel(); };
  }

  window.DysKidsHighlight = { attach: attach, stop: stop };
})();
