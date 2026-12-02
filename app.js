(function () {
  "use strict";

  const DEFAULT_SECONDS = 60;
  const MIN_SECONDS = 5;
  const MAX_SECONDS = 600;

  const el = {
    timer: document.getElementById("timer"),
    seconds: document.getElementById("seconds"),
    minus: document.getElementById("minus"),
    plus: document.getElementById("plus"),
    card: document.getElementById("card"),
    word: document.getElementById("word"),
    taboo: document.getElementById("taboo"),
    start: document.getElementById("start"),
    correctBtn: document.getElementById("correct-btn"),
    skip: document.getElementById("skip"),
    reset: document.getElementById("reset"),
    correct: document.getElementById("correct"),
    skipped: document.getElementById("skipped"),
  };

  const state = {
    deck: [],
    remaining: DEFAULT_SECONDS,
    intervalId: null,
    running: false,
    started: false,
    correct: 0,
    skipped: 0,
  };

  // Fisher-Yates shuffle so every card shows once before any repeats.
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function nextCard() {
    if (state.deck.length === 0) state.deck = shuffle(CARDS);
    const [word, ...taboo] = state.deck.pop();
    el.word.textContent = word;
    el.taboo.replaceChildren(
      ...taboo.map((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        return li;
      })
    );
    el.card.classList.remove("flip");
    void el.card.offsetWidth; // restart animation
    el.card.classList.add("flip");
  }

  function readSeconds() {
    const n = Math.round(Number(el.seconds.value));
    const clamped = Number.isFinite(n) ? Math.min(MAX_SECONDS, Math.max(MIN_SECONDS, n)) : DEFAULT_SECONDS;
    el.seconds.value = clamped;
    return clamped;
  }

  function renderTimer() {
    el.timer.textContent = state.remaining;
    el.timer.classList.toggle("low", state.remaining <= 10 && state.remaining > 0);
  }

  function setPlayButtons(enabled) {
    el.correctBtn.disabled = !enabled;
    el.skip.disabled = !enabled;
  }

  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = 440;
      gain.gain.value = 0.15;
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
      osc.onended = () => ctx.close();
    } catch (_) {
      /* audio not available; visual cue is enough */
    }
  }

  function tick() {
    state.remaining -= 1;
    renderTimer();
    if (state.remaining <= 0) timeUp();
  }

  function timeUp() {
    clearInterval(state.intervalId);
    state.intervalId = null;
    state.running = false;
    state.started = false;
    setPlayButtons(false);
    el.start.textContent = "New round";
    el.timer.classList.remove("low");
    el.timer.classList.add("done");
    beep();
  }

  function startOrPause() {
    if (state.running) {
      clearInterval(state.intervalId);
      state.intervalId = null;
      state.running = false;
      setPlayButtons(false);
      el.start.textContent = "Resume";
      return;
    }
    if (!state.started) {
      state.remaining = readSeconds();
      state.started = true;
      el.timer.classList.remove("done");
      renderTimer();
      nextCard();
    }
    state.running = true;
    setPlayButtons(true);
    el.start.textContent = "Pause";
    state.intervalId = setInterval(tick, 1000);
  }

  function markCorrect() {
    if (!state.running) return;
    state.correct += 1;
    el.correct.textContent = state.correct;
    nextCard();
  }

  function skipCard() {
    if (!state.running) return;
    state.skipped += 1;
    el.skipped.textContent = state.skipped;
    nextCard();
  }

  function reset() {
    clearInterval(state.intervalId);
    state.intervalId = null;
    state.running = false;
    state.started = false;
    state.correct = 0;
    state.skipped = 0;
    state.remaining = readSeconds();
    el.correct.textContent = "0";
    el.skipped.textContent = "0";
    el.start.textContent = "Start";
    el.timer.classList.remove("done", "low");
    el.word.textContent = "Press Start";
    el.taboo.replaceChildren(...Array.from({ length: 5 }, () => {
      const li = document.createElement("li");
      li.textContent = "—";
      return li;
    }));
    setPlayButtons(false);
    renderTimer();
  }

  function adjustSeconds(delta) {
    el.seconds.value = Number(el.seconds.value || DEFAULT_SECONDS) + delta;
    const s = readSeconds();
    if (!state.started) {
      state.remaining = s;
      renderTimer();
    }
  }

  el.start.addEventListener("click", startOrPause);
  el.correctBtn.addEventListener("click", markCorrect);
  el.skip.addEventListener("click", skipCard);
  el.reset.addEventListener("click", reset);
  el.minus.addEventListener("click", () => adjustSeconds(-10));
  el.plus.addEventListener("click", () => adjustSeconds(10));
  el.seconds.addEventListener("change", () => adjustSeconds(0));

  // After a mouse/touch click, drop focus so Space/Enter shortcuts don't
  // also re-trigger the last clicked button.
  document.addEventListener("click", (e) => {
    if (e.detail > 0 && e.target instanceof HTMLButtonElement) e.target.blur();
  });

  document.addEventListener("keydown", (e) => {
    if (e.target === el.seconds || e.target instanceof HTMLButtonElement) return;
    if (e.code === "Space") {
      e.preventDefault();
      startOrPause();
    } else if (e.key === "Enter") {
      e.preventDefault();
      markCorrect();
    } else if (e.key === "s" || e.key === "S") {
      skipCard();
    }
  });

  reset();
})();
