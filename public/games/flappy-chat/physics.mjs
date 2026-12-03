export const width = 360;
export const height = 540;
export const robotX = 86;
const boost = -292;
export const corner = 5;
export const bubbleWidth = 72;

export function newRun(worldWidth = width) {
  return { width: worldWidth, y: height / 2, velocity: boost, score: 0, time: 0, wing: 0.18, dead: false,
    gates: [{ x: Math.min(worldWidth - 32, 390), middle: height / 2, passed: false, half: 100 }] };
}

export function flap(run) {
  run.velocity = boost;
  run.wing = 0.18;
}

export function step(run, dt, random = Math.random) {
  if (run.dead) return;
  run.time += dt;
  run.wing = Math.max(0, run.wing - dt);
  run.velocity += 940 * dt;
  run.y += run.velocity * dt;
  const speed = 150 + Math.min(run.score, 20) * 2;
  if (run.y - 12 <= 0 || run.y + 12 >= height) {
    run.dead = true;
    return;
  }
  for (const gate of run.gates) {
    gate.x -= speed * dt;
    const middle = gateY(gate, run.time);
    const top = middle - gate.half;
    const bottom = middle + gate.half;
    if (hitsBubble(run, gate.x, 0, top) || hitsBubble(run, gate.x, bottom, height - bottom)) {
      run.dead = true;
      return;
    }
    if (!gate.passed && gate.x + bubbleWidth <= robotX - 14) {
      gate.passed = true;
      run.score++;
    }
  }
  const last = run.gates.at(-1);
  if (last.x < run.width - 178) {
    const half = Math.max(73, 100 - run.score * 2);
    const shift = run.score < 3 ? 42 : 65;
    const sway = run.score < 5 ? 0 : Math.min(55, 18 + (run.score - 5) * 2);
    const margin = half + sway + 45;
    const middle = Math.max(margin, Math.min(height - margin, last.middle + (random() * 2 - 1) * shift));
    run.gates.push({ x: last.x + 178, middle, half, sway, created: run.time, passed: false });
  }
  if (run.gates[0].x < -bubbleWidth) run.gates.shift();
}
function hitsBubble(run, x, y, h) {
  const overlaps = (left, top, w, h) =>
    robotX + 12 > left && robotX - 12 < left + w &&
    run.y + 11 > top && run.y - 11 < top + h;
  return overlaps(x + corner, y, bubbleWidth - corner * 2, h) ||
    overlaps(x, y + corner, bubbleWidth, h - corner * 2);
}

export function gateY(gate, time) {
  if (!gate.sway) return gate.middle;
  return gate.middle + Math.sin((time - gate.created) * 1.7) * gate.sway;
}
