const KEYS = new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D',' ','Escape','p','P','r','R','m','M']);

export function createInput(canvas, actions) {
  const held = new Set();
  const once = new Set();
  window.addEventListener('keydown', (event) => {
    if (!KEYS.has(event.key)) return;
    event.preventDefault();
    if (!held.has(event.key)) once.add(event.key);
    held.add(event.key);
  });
  window.addEventListener('keyup', (event) => held.delete(event.key));
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('click', (event) => {
    const box = canvas.getBoundingClientRect();
    actions.click((event.clientX-box.left)/box.width, (event.clientY-box.top)/box.height);
  });
  const down = (...keys) => keys.some((key) => held.has(key));
  const tapped = (...keys) => keys.some((key) => { if (!once.has(key)) return false; once.delete(key); return true; });
  function clear() { once.clear(); }
  return { drive: () => ({ up: down('ArrowUp','w','W'), down: down('ArrowDown','s','S'), left: down('ArrowLeft','a','A'), right: down('ArrowRight','d','D'), fold: tapped(' '), brake: down('ArrowDown','s','S') }), action: (name) => name === 'restart' ? tapped('r','R') : name === 'pause' ? tapped('Escape','p','P') : name === 'mute' ? tapped('m','M') : false, clear };
}
