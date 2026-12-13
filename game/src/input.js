// Keyboard + mouse: WASD/arrows answer at once, click a seen tile to
// auto-walk the charted path, 1-4/QERF tools, M big chart, Esc pause.
export const MOVE_KEYS = {
  ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 },
};
export const TOOL_KEYS = {
  Digit1: 'flare', KeyQ: 'flare',
  Digit2: 'chalk', KeyE: 'chalk',
  Digit3: 'runeKey', KeyR: 'runeKey',
  Digit4: 'pump', KeyF: 'pump',
};
export function attachInput(canvas, handlers) {
  const held = new Set();
  window.addEventListener('keydown', (ev) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(ev.code)) ev.preventDefault();
    if (!ev.repeat) handlers.onKey(ev.code);
    if (MOVE_KEYS[ev.code]) held.add(ev.code);
  });
  window.addEventListener('keyup', (ev) => held.delete(ev.code));
  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    handlers.onClick(
      (ev.clientX - rect.left) * (canvas.width / rect.width),
      (ev.clientY - rect.top) * (canvas.height / rect.height),
    );
  });
  return {
    heldDirection() {
      for (const code of held) if (MOVE_KEYS[code]) return MOVE_KEYS[code];
      return null;
    },
  };
}
