/**
 * Manages keyboard and mobile touch controls for driving, shifting, and debug toggle.
 */
export function createControls(actions) {
  const keys = new Set();
  const touch = { left: false, right: false, gas: false, brake: false };

  function onKeyDown(e) {
    actions.onFirstInteract?.();
    const code = e.code;

    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      e.preventDefault();
    }

    if (!e.repeat) {
      if (code === 'ArrowUp') actions.onShiftUp?.();
      if (code === 'ArrowDown') actions.onShiftDown?.();
      if (code === 'KeyM') actions.onToggleMode?.();
      if (code === 'KeyC') actions.onCycleCamera?.();
      if (code === 'KeyR') actions.onReset?.();
      if (code === 'KeyB') actions.onToggleDebug?.();
    }
    keys.add(code);
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  function bindTouch(id, field) {
    const el = document.getElementById(id);
    if (!el) return;
    const setVal = (val) => (e) => {
      e.preventDefault();
      actions.onFirstInteract?.();
      touch[field] = val;
    };
    el.addEventListener('pointerdown', setVal(true));
    el.addEventListener('pointerup', setVal(false));
    el.addEventListener('pointercancel', setVal(false));
    el.addEventListener('pointerleave', setVal(false));
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  bindTouch('touch-left', 'left');
  bindTouch('touch-right', 'right');
  bindTouch('touch-gas', 'gas');
  bindTouch('touch-brake', 'brake');

  function getInput() {
    const throttle = (keys.has('KeyW') || touch.gas) ? 1 : 0;
    const brake = (keys.has('KeyS') || touch.brake) ? 1 : 0;
    const left = (keys.has('KeyA') || keys.has('ArrowLeft') || touch.left) ? 1 : 0;
    const right = (keys.has('KeyD') || keys.has('ArrowRight') || touch.right) ? 1 : 0;
    const handbrake = keys.has('Space');
    return { throttle, brake, steer: left - right, handbrake };
  }

  function destroy() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  }

  return { getInput, destroy };
}
