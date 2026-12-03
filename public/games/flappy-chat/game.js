import { height, robotX, bubbleWidth, corner, newRun, flap, step, gateY } from './physics.mjs?v=7';

const byId = id => document.getElementById(id);
const canvas = byId('game');
const ctx = canvas.getContext('2d');
const overlay = byId('overlay');
const button = byId('start');
const bestKey = 'neto.flappy-chat.best';
let best = 0;
try { best = Number(localStorage.getItem(bestKey)) || 0; } catch {}
byId('best').textContent = best;
const player = byId('player');
const playerKey = 'neto.flappy-chat.player';
try { player.value = localStorage.getItem(playerKey) || ''; } catch {}
let pilot = 'Phi công';
const standingsKey = 'neto.flappy-chat.standings';
const endPanel = byId('end-panel');
let standings = { day: '', daily: [], all: [] };
try { standings = JSON.parse(localStorage.getItem(standingsKey)) ?? standings; } catch {}
let daily = true;

function recordScore(board, entry, day) {
  const insert = scores => [...scores, entry].sort((a, b) => (b.points ?? b) - (a.points ?? a)).slice(0, 5);
  return { day, daily: insert(board.day === day ? board.daily : []), all: insert(board.all) };
}

function renderRanks() {
  const scores = daily
    ? (standings.day === new Date().toDateString() ? standings.daily : [])
    : standings.all;
  byId('daily').setAttribute('aria-pressed', String(daily));
  byId('all-time').setAttribute('aria-pressed', String(!daily));
  const list = byId('ranks');
  list.replaceChildren(...scores.map(entry => {
    const row = document.createElement('li');
    row.textContent = (entry.name || 'Phi công') + ' · ' + (entry.points ?? entry) + ' điểm';
    return row;
  }));
  if (!scores.length) {
    const empty = document.createElement('li');
    empty.className = 'empty-rank';
    empty.textContent = 'Chưa có lượt nào';
    list.append(empty);
  }
}
byId('daily').onclick = () => { daily = true; renderRanks(); };
byId('all-time').onclick = () => { daily = false; renderRanks(); };
let run = newRun(canvas.width);
let playing = false;
let lastFrame;
let restartAt = 0;
const score = byId('score');
const sound = byId('sound');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const soundKey = 'neto.flappy-chat.muted';
let muted = false;
let audio;
try { muted = localStorage.getItem(soundKey) === '1'; } catch {}
function displaySound() {
  sound.textContent = muted ? 'Âm thanh: Tắt' : 'Âm thanh: Bật';
  sound.setAttribute('aria-pressed', String(!muted));
}
function unlockAudio() {
  if (muted) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  audio ??= new Audio();
  if (audio.state !== 'running') audio.resume().catch(() => {});
}
function tone(from, to, duration, delay = 0) {
  if (muted || audio?.state !== 'running') return;
  const start = audio.currentTime + delay;
  const voice = audio.createOscillator();
  const volume = audio.createGain();
  voice.type = 'triangle';
  voice.frequency.setValueAtTime(from, start);
  voice.frequency.exponentialRampToValueAtTime(to, start + duration);
  volume.gain.setValueAtTime(.001, start);
  volume.gain.exponentialRampToValueAtTime(.13, start + .008);
  volume.gain.exponentialRampToValueAtTime(.001, start + duration);
  voice.connect(volume).connect(audio.destination);
  voice.start(start);
  voice.stop(start + duration);
}
sound.addEventListener('click', () => {
  muted = !muted;
  try { localStorage.setItem(soundKey, muted ? '1' : '0'); } catch {}
  displaySound();
  unlockAudio();
});
displaySound();

function box(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function bubble(x, y, h, upper) {
  const color = upper ? '#82478e' : '#286e80';
  box(x + corner, y, bubbleWidth - corner * 2, h, color);
  box(x, y + corner, bubbleWidth, h - corner * 2, color);
  box(x + corner, upper ? y + h - 4 : y, bubbleWidth - corner * 2, 4, upper ? '#f3a8e0' : '#94f0d8');
  const line = upper ? y + h - 19 : y + 15;
  if (upper) {
    box(x + 15, line, 41, 3, '#ebd8f0');
    box(x + 15, line + 6, 26, 3, '#ebd8f0');
  } else {
    for (let i = 0; i < 3; i++) box(x + 17 + i * 16, line, 6, 6, '#ebd8f0');
  }
}

const sky = ctx.createLinearGradient(0, 0, 0, height);
sky.addColorStop(0, '#24204e');
sky.addColorStop(.57, '#814879');
sky.addColorStop(.83, '#ed967c');
sky.addColorStop(1, '#f3ba88');

function skyline(base, speed, color, lit) {
  const buildings = Math.ceil((canvas.width + 72) / 27);
  const span = buildings * 27;
  for (let i = 0; i < buildings; i++) {
    const x = ((i * 27 - run.time * speed) % span + span) % span - 45;
    const h = 18 + (i * 53 % 74);
    box(x, base - h, 24, height - base + h, color);
    box(x + 5, base - h - 5, 14, 5, color);
    if (lit) for (let j = 0; j < h - 8; j += 9) {
      box(x + 6 + ((i + j) % 2) * 8, base - h + j + 5, 3, 3, j % 3 ? '#85749e' : '#e3a582');
    }
  }
}
function draw() {
  box(0, 0, canvas.width, height, sky);
  for (let i = 0; i < Math.ceil(canvas.width / 11); i++) {
    box(i * 97 % canvas.width, i * 61 % 245, i % 5 ? 2 : 3, 2, i % 5 ? '#9276a3' : '#ffdcb0');
  }
  box(252, 111, 54, 42, '#d0829a');
  box(258, 105, 42, 54, '#d0829a');
  box(261, 114, 36, 36, '#ffd1ac');
  box(267, 108, 24, 48, '#ffd1ac');
  skyline(499, 13, '#705378', false);
  skyline(540, 26, '#352950', true);
  for (const gate of run.gates) {
    const middle = gateY(gate, run.time);
    const bottom = middle + gate.half;
    bubble(gate.x, 0, middle - gate.half, true);
    bubble(gate.x, bottom, height - bottom, false);
  }
  const y = run.y, x = robotX;
  box(x - 11, y - 12, 22, 24, '#81dfce');
  box(x - 14, y - 9, 28, 16, '#81dfce');
  box(x - 10, y - 12, 18, 3, '#b4fff0');
  box(x - 8, y - 7, 18, 12, '#17334a');
  box(x - 4, y - 3, 3, run.wing > .12 ? 2 : 4, '#fbdc82');
  box(x + 4, y - 3, 3, 4, '#fbdc82');
  box(x - 8, y + 12, 4, 3, '#41a6a3');
  box(x + 5, y + 12, 4, 3, '#41a6a3');
  if (run.wing > 0) {
    for (let i = 0; i < 3; i++) box(x - 19 - i * 6, y + 5 + i * 3, 3, 3, '#fbdc82');
  }
}

function frame(now) {
  if (!playing) return;
  const dt = Math.min((now - (lastFrame ?? now)) / 1000, 1 / 30);
  lastFrame = now;
  const previous = run.score;
  step(run, dt);
  if (run.score !== previous) {
    score.textContent = run.score;
    if (!reducedMotion.matches) score.animate([{transform:'scale(1.35)'},{transform:'scale(1)'}], 200);
    tone(660, 740, .09);
    tone(880, 1040, .12, .06);
  }
  draw();
  if (!run.dead) {
    requestAnimationFrame(frame);
    return;
  }
  playing = false;
  restartAt = now + 300;
  tone(210, 65, .22);
  if (!reducedMotion.matches) canvas.animate([{filter:'brightness(1.65)'},{filter:'none'}], 220);
  if (run.score > best) {
    best = run.score;
    byId('best').textContent = best;
    try { localStorage.setItem(bestKey, String(best)); } catch {}
  }
  standings = recordScore(standings, { name: pilot, points: run.score }, new Date().toDateString());
  try { localStorage.setItem(standingsKey, JSON.stringify(standings)); } catch {}
  byId('message').hidden = false;
  byId('game-title').hidden = true;
  byId('pilot').hidden = true;
  byId('home').hidden = false;
  byId('summary').hidden = true;
  byId('result-score').textContent = run.score;
  byId('result-best').textContent = best;
  byId('medal').textContent = run.score >= 30 ? '◆ Huy hiệu vàng'
    : run.score >= 20 ? '◆ Huy hiệu bạc'
    : run.score >= 10 ? '◆ Huy hiệu đồng' : 'Huy hiệu đầu tiên ở 10 điểm';
  renderRanks();
  endPanel.hidden = false;
  overlay.classList.add('game-over');
  button.textContent = 'Chơi lại';
  overlay.hidden = false;
}

function start() {
  if (playing || performance.now() < restartAt) return;
  pilot = player.value.trim().slice(0, 20) || 'Phi công';
  try { localStorage.setItem(playerKey, player.value.trim().slice(0, 20)); } catch {}
  player.blur();
  run = newRun(canvas.width);
  score.textContent = 0;
  tone(320, 580, .10);
  playing = true;
  lastFrame = undefined;
  overlay.hidden = true;
  requestAnimationFrame(frame);
}

function playAction() {
  unlockAudio();
  if (playing) {
    flap(run);
    tone(320, 580, .10);
  } else start();
}
button.addEventListener('click', playAction);
byId('home').addEventListener('click', () => {
  run = newRun(canvas.width);
  restartAt = 0;
  score.textContent = 0;
  endPanel.hidden = true;
  byId('message').hidden = true;
  byId('game-title').hidden = false;
  byId('pilot').hidden = false;
  byId('summary').hidden = false;
  byId('home').hidden = true;
  overlay.classList.remove('game-over');
  overlay.scrollTop = 0;
  button.textContent = 'Bắt đầu bay';
  button.focus({preventScroll:true});
  draw();
});
player.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) playAction();
});
byId('stage').addEventListener('pointerdown', event => {
  if ((playing || !run.dead) && event.isPrimary && event.button === 0 && !event.target.closest('button, .end-card, .pilot')) {
    event.preventDefault();
    playAction();
  }
});
overlay.addEventListener('click', event => {
  if (!playing && run.dead && !event.target.closest('button, .end-card, .pilot')) playAction();
});
document.addEventListener('keydown', event => {
  if (event.target === player) return;
  if (!['Space','ArrowUp'].includes(event.code) || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === 'Space' && event.target.closest?.('button')) return;
  event.preventDefault();
  if (!event.repeat) playAction();
});
document.addEventListener('visibilitychange', () => { lastFrame = undefined; });
const stage = byId('stage');
function resize() {
  canvas.width = Math.max(200, Math.round(height * stage.clientWidth / stage.clientHeight));
  run.width = canvas.width;
  draw();
}
new ResizeObserver(resize).observe(stage);
resize();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
