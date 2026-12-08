/**
 * Updates the simulator HUD cluster and wires interactive HUD buttons.
 */
export function createHud(handlers) {
  const speedEl = document.getElementById('hud-speed');
  const gearEl = document.getElementById('hud-gear');
  const rpmFillEl = document.getElementById('hud-rpm-fill');
  const rpmTextEl = document.getElementById('hud-rpm-text');
  const modeBtn = document.getElementById('btn-trans-mode');
  const camBtn = document.getElementById('btn-camera');
  const audioBtn = document.getElementById('btn-audio');
  const resetBtn = document.getElementById('btn-reset');
  const shiftUpBtn = document.getElementById('btn-shift-up');
  const shiftDownBtn = document.getElementById('btn-shift-down');

  camBtn?.addEventListener('click', () => handlers.onCycleCamera?.());
  audioBtn?.addEventListener('click', () => handlers.onToggleAudio?.());
  resetBtn?.addEventListener('click', () => handlers.onReset?.());
  modeBtn?.addEventListener('click', () => handlers.onToggleMode?.());
  shiftUpBtn?.addEventListener('click', () => handlers.onShiftUp?.());
  shiftDownBtn?.addEventListener('click', () => handlers.onShiftDown?.());

  function update(driveState, camName, audioOn) {
    if (speedEl) speedEl.textContent = String(driveState.speedKmh);
    if (gearEl) gearEl.textContent = driveState.gear;
    if (modeBtn) modeBtn.textContent = driveState.autoMode ? 'AUTO' : 'MANUAL';
    if (rpmTextEl) rpmTextEl.textContent = `${driveState.rpm} RPM`;

    if (rpmFillEl) {
      const pct = Math.min(100, Math.max(8, (driveState.rpm / 6800) * 100));
      rpmFillEl.style.width = `${pct.toFixed(1)}%`;
    }
    if (camBtn) camBtn.textContent = `Cam: ${camName}`;
    if (audioBtn) {
      audioBtn.textContent = audioOn ? 'Audio: V8 On' : 'Audio: Muted';
      audioBtn.classList.toggle('is-active', audioOn);
    }
  }

  return { update };
}
