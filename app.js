// Dead Key — Slice 1 core loop
// States: waiting, pressing, dot_recorded, dash_recorded, letter_accepted

(function () {
  'use strict';

  // ── Timing constants (from morse-tables.json timing_defaults_ms) ──
  const BASE = {
    DOT_DASH_THRESHOLD: 300,
    LETTER_GAP: 700,
    WORD_GAP: 1500,
  };

  // Speed multipliers: Slow doubles gaps, Fast halves them.
  // The dot/dash threshold does NOT scale (it's about motor timing, not decoding patience).
  const SPEED_SCALE = { slow: 2.0, normal: 1.0, fast: 0.5 };

  let speedMode = 'normal';

  function letterGap() {
    return BASE.LETTER_GAP * SPEED_SCALE[speedMode];
  }

  function wordGap() {
    return BASE.WORD_GAP * SPEED_SCALE[speedMode];
  }

  // ── State ──
  let message = '';            // committed letters/words
  let inProgress = '';         // dots and dashes being built, e.g. ".-"
  let pressStart = 0;          // timestamp when button went down
  let letterTimer = null;      // fires to commit letter
  let wordTimer = null;        // fires to add space
  let isPressed = false;

  // ── DOM refs ──
  const morseBtn = document.getElementById('morse-btn');
  const messageTextEl = document.getElementById('message-text');
  const buildingSymbols = document.getElementById('building-symbols');
  const deleteBtn = document.getElementById('delete-btn');
  const speedBtns = document.querySelectorAll('.speed-btn');

  // ── AudioContext for click sounds ──
  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        // Audio not available — visual feedback still works
      }
    }
  }

  function playClick(type) {
    // type: 'dot' | 'dash' | 'letter' | 'word'
    if (!audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const now = audioCtx.currentTime;
      if (type === 'dot') {
        osc.frequency.value = 700;
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.07);
      } else if (type === 'dash') {
        osc.frequency.value = 700;
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.22);
      } else if (type === 'letter') {
        osc.frequency.value = 900;
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'word') {
        osc.frequency.value = 500;
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      }
    } catch (e) {
      // silence any audio errors
    }
  }

  // ── Render ──
  function renderMessage() {
    // Show committed message; if empty show hint
    if (message === '') {
      messageTextEl.textContent = '';
      messageTextEl.classList.remove('has-text');
    } else {
      messageTextEl.textContent = message;
      messageTextEl.classList.add('has-text');
    }
  }

  function renderBuilding() {
    // Convert raw dots/dashes to display symbols: · and −
    const display = inProgress
      .split('')
      .map(c => c === '.' ? '·' : '−')
      .join(' ');
    buildingSymbols.textContent = display;
  }

  // Flash the message text amber briefly on letter commit
  function flashLetter() {
    messageTextEl.classList.add('letter-flash');
    setTimeout(() => messageTextEl.classList.remove('letter-flash'), 150);
  }

  // Show "?" briefly for unknown sequence
  function showUnknown() {
    const prev = messageTextEl.textContent;
    const prevClass = messageTextEl.className;
    messageTextEl.textContent = (prev || '') + '?';
    messageTextEl.classList.add('wrong-flash');
    setTimeout(() => {
      messageTextEl.textContent = prev;
      messageTextEl.className = prevClass;
    }, 600);
  }

  // ── Timers ──
  function clearTimers() {
    if (letterTimer) { clearTimeout(letterTimer); letterTimer = null; }
    if (wordTimer) { clearTimeout(wordTimer); wordTimer = null; }
  }

  function startLetterTimer() {
    clearTimers();
    letterTimer = setTimeout(() => {
      commitLetter();
      // After letter committed, start word timer
      wordTimer = setTimeout(() => {
        commitWord();
      }, wordGap() - letterGap());
    }, letterGap());
  }

  function commitLetter() {
    letterTimer = null;
    if (inProgress === '') return;

    const decoded = MORSE_DECODE[inProgress];
    if (decoded) {
      message += decoded;
      playClick('letter');
      flashLetter();
    } else {
      showUnknown();
    }
    inProgress = '';
    renderMessage();
    renderBuilding();
  }

  function commitWord() {
    wordTimer = null;
    // Only add a space if message doesn't already end with one and isn't empty
    if (message.length > 0 && message[message.length - 1] !== ' ') {
      message += ' ';
      playClick('word');
      renderMessage();
    }
  }

  // ── Button press handling ──
  function onPressStart(e) {
    e.preventDefault();
    if (isPressed) return;
    isPressed = true;

    ensureAudio();
    pressStart = Date.now();

    // Cancel any pending letter/word timers — user is still typing
    clearTimers();

    morseBtn.classList.add('pressing');
  }

  function onPressEnd(e) {
    e.preventDefault();
    if (!isPressed) return;
    isPressed = false;

    morseBtn.classList.remove('pressing');

    const duration = Date.now() - pressStart;
    const isDot = duration < BASE.DOT_DASH_THRESHOLD;

    if (isDot) {
      inProgress += '.';
      // Flash dot
      morseBtn.classList.add('flash-dot');
      playClick('dot');
      setTimeout(() => {
        morseBtn.classList.remove('flash-dot');
        morseBtn.classList.add('flash-dot-out');
        setTimeout(() => morseBtn.classList.remove('flash-dot-out'), 200);
      }, 60);
    } else {
      inProgress += '-';
      // Flash dash
      morseBtn.classList.add('flash-dash');
      playClick('dash');
      setTimeout(() => {
        morseBtn.classList.remove('flash-dash');
        morseBtn.classList.add('flash-dash-out');
        setTimeout(() => morseBtn.classList.remove('flash-dash-out'), 300);
      }, 180);
    }

    renderBuilding();
    startLetterTimer();
  }

  // ── Delete ──
  function deleteLastLetter() {
    // Remove trailing space first, then last character
    if (message.length === 0 && inProgress.length === 0) return;

    if (inProgress.length > 0) {
      // Clear in-progress symbol
      inProgress = inProgress.slice(0, -1);
      renderBuilding();
      clearTimers();
      if (inProgress.length > 0) {
        startLetterTimer();
      }
    } else {
      // Remove trailing space if present, else remove last letter
      message = message.trimEnd();
      if (message.length > 0) {
        message = message.slice(0, -1);
      }
      renderMessage();
    }
  }

  // ── Speed control ──
  speedBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      speedMode = btn.dataset.speed;
      speedBtns.forEach(b => b.classList.toggle('active', b === btn));
    });
  });

  // ── Event listeners ──
  // Touch events (primary on mobile)
  morseBtn.addEventListener('touchstart', onPressStart, { passive: false });
  morseBtn.addEventListener('touchend', onPressEnd, { passive: false });
  morseBtn.addEventListener('touchcancel', onPressEnd, { passive: false });

  // Mouse events (desktop fallback)
  morseBtn.addEventListener('mousedown', onPressStart);
  window.addEventListener('mouseup', (e) => {
    if (isPressed) onPressEnd(e);
  });

  // Keyboard: spacebar triggers the button (accessibility)
  morseBtn.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !isPressed) {
      e.preventDefault();
      onPressStart(e);
    }
  });
  morseBtn.addEventListener('keyup', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && isPressed) {
      e.preventDefault();
      onPressEnd(e);
    }
  });

  deleteBtn.addEventListener('click', deleteLastLetter);
  deleteBtn.addEventListener('touchstart', (e) => { e.preventDefault(); deleteLastLetter(); }, { passive: false });

  // ── Init ──
  renderMessage();
  renderBuilding();

})();
