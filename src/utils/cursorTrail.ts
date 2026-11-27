/**
 * Pixel cursor trail — tiny stars follow the mouse
 */

const TRAIL_COLORS = ['#f6c833', '#d93876', '#45b7d1', '#26c281', '#c084fc', '#f3eeff'];
const SHAPES = ['★', '✦', '·', '◆', '✧'];

let enabled = true;
let lastX = -99;
let lastY = -99;
let frameId: number | null = null;
let trailQueue: { x: number; y: number }[] = [];

function spawnTrailParticle(x: number, y: number) {
  const el = document.createElement('span');
  el.textContent = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  el.style.cssText = `
    position: fixed;
    left: ${x}px;
    top: ${y}px;
    pointer-events: none;
    z-index: 99999;
    font-size: ${Math.random() * 8 + 7}px;
    color: ${TRAIL_COLORS[Math.floor(Math.random() * TRAIL_COLORS.length)]};
    line-height: 1;
    user-select: none;
    transform: translate(-50%, -50%);
    transition: none;
  `;
  document.body.appendChild(el);

  const dx = (Math.random() - 0.5) * 30;
  const dy = -Math.random() * 40 - 10;

  el.animate(
    [
      { opacity: 1, transform: `translate(-50%, -50%) scale(1)` },
      { opacity: 0, transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.2)` },
    ],
    { duration: 600 + Math.random() * 300, easing: 'ease-out', fill: 'forwards' }
  ).onfinish = () => el.remove();
}

function onMouseMove(e: MouseEvent) {
  if (!enabled) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 12) return; // only emit when cursor moves enough
  lastX = e.clientX;
  lastY = e.clientY;
  trailQueue.push({ x: e.clientX, y: e.clientY });
}

function flush() {
  for (const pt of trailQueue) {
    spawnTrailParticle(pt.x, pt.y);
  }
  trailQueue = [];
  frameId = requestAnimationFrame(flush);
}

export function initCursorTrail() {
  if (typeof window === 'undefined') return;
  // Skip on touch-only devices (no mouse)
  if (window.matchMedia('(hover: none)').matches) return;
  window.addEventListener('mousemove', onMouseMove, { passive: true });
  frameId = requestAnimationFrame(flush);
}

export function destroyCursorTrail() {
  if (typeof window === 'undefined') return;
  window.removeEventListener('mousemove', onMouseMove);
  if (frameId !== null) cancelAnimationFrame(frameId);
}
