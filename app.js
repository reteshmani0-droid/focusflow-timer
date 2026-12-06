(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const MODES = {
    focus: { seconds: 25 * 60, phase: 'Ready to focus' },
    short: { seconds: 5 * 60, phase: 'Take a breath' },
    long: { seconds: 15 * 60, phase: 'Time to recharge' },
  };
  const CIRCUMFERENCE = 2 * Math.PI * 108;
  const KEY = 'focusflow:stats';

  const ring = document.querySelector('.progress');
  const toggleButton = $('toggle');
  let mode = 'focus';
  let remaining = MODES.focus.seconds;
  let endsAt = null;
  let interval = null;

  ring.style.strokeDasharray = String(CIRCUMFERENCE);

  function loadStats() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && saved.date === new Date().toDateString()) return saved;
    } catch (_) { /* corrupt or unavailable storage: start fresh */ }
    return { date: new Date().toDateString(), sessions: 0, minutes: 0 };
  }

  let stats = loadStats();

  function saveStats() {
    try { localStorage.setItem(KEY, JSON.stringify(stats)); } catch (_) { /* storage blocked */ }
  }

  function format(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function render() {
    $('time').textContent = format(remaining);
    $('phase').textContent = interval ? `${MODES[mode].phase} · in progress` : MODES[mode].phase;
    $('sessions').textContent = String(stats.sessions);
    $('minutes').textContent = String(stats.minutes);
    $('toggle').textContent = interval ? 'Pause' : 'Start';
    document.title = `${format(remaining)} — FocusFlow`;
    const fraction = remaining / MODES[mode].seconds;
    ring.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - fraction));
  }

  function beep() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 660;
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
      osc.onended = () => ctx.close();
    } catch (_) { /* audio is a nice-to-have */ }
  }

  function stop() {
    clearInterval(interval);
    interval = null;
    endsAt = null;
  }

  function complete() {
    stop();
    if (mode === 'focus') {
      stats.sessions += 1;
      stats.minutes += MODES.focus.seconds / 60;
      saveStats();
    }
    beep();
    const next = mode === 'focus' ? (stats.sessions % 4 === 0 ? 'long' : 'short') : 'focus';
    mode = next;
    remaining = MODES[mode].seconds;
    document.querySelectorAll('.modes button').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
    render();
    $('phase').textContent = mode === 'focus' ? 'Break over — focus again' : 'Nice work. Take a break.';
  }

  function tick() {
    remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    if (remaining === 0) complete();
    else render();
  }

  function toggle() {
    if (interval) {
      stop();
      render();
      return;
    }
    if (remaining === 0) remaining = MODES[mode].seconds;
    endsAt = Date.now() + remaining * 1000;
    interval = setInterval(tick, 250);
    render();
  }

  function setMode(next) {
    stop();
    mode = next;
    remaining = MODES[mode].seconds;
    document.querySelectorAll('.modes button').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
    render();
  }

  toggleButton.addEventListener('click', toggle);
  $('reset').addEventListener('click', () => setMode(mode));
  document.querySelectorAll('.modes button').forEach((b) => {
    b.addEventListener('click', () => setMode(b.dataset.mode));
  });
  document.addEventListener('keydown', (event) => {
    const tag = event.target.tagName;
    if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (event.code === 'Space') { event.preventDefault(); toggle(); }
    if (event.key.toLowerCase() === 'r') setMode(mode);
  });

  render();
})();
