'use strict';

(() => {
  const gamepad = document.querySelector('.gamepad');
  const dpad = document.querySelector('.gamepad__dpad');
  const leftBtn = document.querySelector('[data-touch-dir="-1"]');
  const rightBtn = document.querySelector('[data-touch-dir="1"]');
  const waterTouch = document.querySelector('[data-touch-act="drink"]');
  const malaTouch = document.querySelector('[data-touch-act="mala"]');
  const rotateTip = document.querySelector('.rotate-tip');
  const rotateDismiss = document.querySelector('.rotate-tip__btn');
  const dismissKey = 'atisha-portrait-ok';

  // Unlock Web Audio on the very first touch (required by iOS Safari & mobile Chrome).
  let audioUnlocked = false;
  document.addEventListener('pointerdown', () => {
    if (audioUnlocked) return;
    audioUnlocked = true;
    if (typeof audioStart === 'function') audioStart();
  }, { passive: true });

  // Rotate-to-landscape prompt with per-session "Play anyway" opt-out.
  if (rotateTip && rotateDismiss) {
    try {
      if (sessionStorage.getItem(dismissKey) === '1') {
        rotateTip.classList.add('rotate-tip_hidden');
      }
    } catch {}
    rotateDismiss.addEventListener('click', () => {
      rotateTip.classList.add('rotate-tip_hidden');
      try { sessionStorage.setItem(dismissKey, '1'); } catch {}
    });
  }

  // Smooth D-pad: supports multi-touch and sliding a thumb between left and right.
  const dpadPointers = new Map();
  function syncDpadVisuals() {
    let hasLeft = false;
    let hasRight = false;
    for (const dir of dpadPointers.values()) {
      if (dir < 0) hasLeft = true;
      if (dir > 0) hasRight = true;
    }
    if (leftBtn) leftBtn.classList.toggle('gamepad__btn_pressed', hasLeft);
    if (rightBtn) rightBtn.classList.toggle('gamepad__btn_pressed', hasRight);
  }
  function directionFromEvent(event) {
    const rect = dpad.getBoundingClientRect();
    return event.clientX < rect.left + rect.width / 2 ? -1 : 1;
  }
  function releaseDpad(pointerId) {
    if (!dpadPointers.has(pointerId)) return;
    dpadPointers.delete(pointerId);
    held.delete('pad-' + pointerId);
    syncDpadVisuals();
  }
  if (dpad) {
    dpad.addEventListener('pointerdown', event => {
      if (state !== 'play') return;
      event.preventDefault();
      dpad.setPointerCapture(event.pointerId);
      const dir = directionFromEvent(event);
      dpadPointers.set(event.pointerId, dir);
      held.set('pad-' + event.pointerId, dir);
      syncDpadVisuals();
    });
    dpad.addEventListener('pointermove', event => {
      if (!dpadPointers.has(event.pointerId)) return;
      if (state !== 'play') {
        releaseDpad(event.pointerId);
        return;
      }
      const dir = directionFromEvent(event);
      if (dpadPointers.get(event.pointerId) !== dir) {
        dpadPointers.set(event.pointerId, dir);
        held.set('pad-' + event.pointerId, dir);
        syncDpadVisuals();
      }
    });
    dpad.addEventListener('pointerup', event => releaseDpad(event.pointerId));
    dpad.addEventListener('pointercancel', event => releaseDpad(event.pointerId));
    dpad.addEventListener('lostpointercapture', event => releaseDpad(event.pointerId));
  }

  // Action buttons (jump, slide, parry, water, mala).
  for (const button of document.querySelectorAll('[data-touch-act]')) {
    const actionName = button.dataset.touchAct;
    button.addEventListener('pointerdown', event => {
      if (state !== 'play') return;
      event.preventDefault();
      button.classList.add('gamepad__btn_pressed');
      if (typeof audioStart === 'function') audioStart();
      act(actionName);
    });
    const clearPress = () => button.classList.remove('gamepad__btn_pressed');
    button.addEventListener('pointerup', clearPress);
    button.addEventListener('pointercancel', clearPress);
    button.addEventListener('pointerleave', clearPress);
  }

  // Sync gamepad visibility and utility button availability with game state.
  function syncTouchControls() {
    if (gamepad) {
      const playing = state === 'play';
      gamepad.classList.toggle('gamepad_visible', playing);
      gamepad.setAttribute('aria-hidden', String(!playing));
      if (!playing && dpadPointers.size > 0) {
        for (const id of [...dpadPointers.keys()]) releaseDpad(id);
      }
    }
    if (waterTouch) {
      const empty = !water;
      waterTouch.disabled = empty;
      waterTouch.classList.toggle('gamepad__btn_disabled', empty);
    }
    if (malaTouch) {
      const ready = Math.floor(rice / ricePerCharge) > 0 && auraRemaining <= 0;
      const active = auraRemaining > 0;
      malaTouch.disabled = !ready;
      malaTouch.classList.toggle('gamepad__btn_ready', ready || active);
      malaTouch.classList.toggle('gamepad__btn_disabled', !ready && !active);
    }
  }
  window.syncTouchControls = syncTouchControls;

  // Lightweight state watcher so opening/closing pause, menu, and cutscenes hides the pad.
  let lastState = null;
  function pollState() {
    if (state !== lastState) {
      lastState = state;
      syncTouchControls();
    }
    requestAnimationFrame(pollState);
  }
  requestAnimationFrame(pollState);

  window.addEventListener('blur', () => {
    for (const id of [...dpadPointers.keys()]) releaseDpad(id);
  });

  // Register PWA service worker on HTTP(S) origins (skipped on file://).
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
