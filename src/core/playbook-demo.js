/**
 * Interactive Playbook Demo Controls
 * Powers the themed modal overlay, non-blocking toast, and custom segmented pill.
 */
export function initPlaybookDemo() {
  const modal = document.getElementById('playbook-modal');
  const openBtn = document.getElementById('open-modal-demo');
  const closeBtn = document.getElementById('close-modal-demo');
  const confirmBtn = document.getElementById('confirm-modal-demo');
  const toastBtn = document.getElementById('open-toast-demo');
  const toastEl = document.getElementById('playbook-toast');
  const segPill = document.getElementById('playbook-segment');

  let toastTimer = null;

  const showToast = (msg) => {
    if (!toastEl) return;
    const textNode = toastEl.querySelector('.toast-text');
    if (textNode) textNode.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    openBtn?.focus();
  };

  if (openBtn && modal) {
    openBtn.addEventListener('click', () => {
      modal.hidden = false;
      closeBtn?.focus();
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
  }

  closeBtn?.addEventListener('click', closeModal);
  confirmBtn?.addEventListener('click', () => {
    closeModal();
    showToast('Confirmed with themed overlay');
  });
  toastBtn?.addEventListener('click', () => showToast('Non-blocking toast active'));

  if (segPill) {
    segPill.addEventListener('click', (e) => {
      const btn = e.target.closest('.segment-btn');
      if (!btn) return;
      segPill.querySelectorAll('.segment-btn').forEach((item) => {
        item.setAttribute('aria-pressed', String(item === btn));
      });
      showToast(`Selected ${btn.textContent.trim()}`);
    });
  }
}
