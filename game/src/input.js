// Keyboard and mouse, translated into game verbs: press (charge / strike),
// release (cast), hold (reel), aim, and panel shortcuts. The canvas is
// scaled by CSS, so mouse points are mapped back to game coordinates.

import { VIEW } from './config.js';
import { wakeAudio } from './audio.js';

export function attachInput(canvas, g, actions) {
  let held = false;

  const press = () => {
    wakeAudio();
    if (held) return;
    held = true;
    actions.press();
  };
  const release = () => {
    if (!held) return;
    held = false;
    actions.release();
  };

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'enter') { event.preventDefault(); press(); }
    else if (key === 'arrowup' || key === 'w') g.aim = Math.min(1, g.aim + 0.09);
    else if (key === 'arrowdown' || key === 's') g.aim = Math.max(0, g.aim - 0.09);
    else if (key === 'l') actions.togglePanel('ledger');
    else if (key === 'm') actions.togglePanel('spots');
    else if (key === 'b') actions.togglePanel('log');
    else if (key === 'escape') actions.togglePanel(null);
    else if (key === 't') actions.waitNext();
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === ' ' || event.key === 'Enter') release();
  });

  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (VIEW.width / rect.width),
      y: (event.clientY - rect.top) * (VIEW.height / rect.height),
    };
  };

  canvas.addEventListener('mousedown', (event) => {
    wakeAudio();
    const point = toGame(event);
    if (actions.click(point.x, point.y)) return;
    press();
  });
  window.addEventListener('mouseup', release);
  canvas.addEventListener('mousemove', (event) => {
    const point = toGame(event);
    // The mouse aims the cast while idle: higher pointer, higher arc.
    if (g.mode === 'idle' || g.mode === 'charging') {
      g.aim = Math.max(0, Math.min(1, 1 - point.y / VIEW.height));
    }
  });

  return { isHeld: () => held };
}
