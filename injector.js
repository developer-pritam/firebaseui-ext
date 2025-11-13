(function () {
  console.log('🔥 Firestore Dragger Extension Loaded');

  (function autoInit() {
    let lastUrl = location.href;

    const observer = new MutationObserver(() => {
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        console.log('🔁 URL changed — reapplying draggable logic...');
        setTimeout(applyDragFeature, 1000);
      }
    });

    observer.observe(document, { subtree: true, childList: true });

    const tryApply = setInterval(() => {
      if (applyDragFeature()) clearInterval(tryApply);
    }, 1000);

    console.log(
      '🚀 Auto-rerun enabled. Will reapply logic on every URL change.',
    );
  })();

  // === Your full applyDragFeature() code below ===

  function applyDragFeature() {
    const allBtns = document.querySelectorAll(
      '[data-test-id="add-field-button"]',
    );
    const subpanels = document.querySelectorAll('f7e-fields-subpanel');

    allBtns.forEach((btn, idx) => {
      const subpanel = subpanels[idx];

      let elementAbove = subpanel?.previousElementSibling;
      let hasPanelListItem = false;

      if (elementAbove?.querySelector?.('f7e-panel-list-item')) {
        hasPanelListItem = true;
      }

      if (!hasPanelListItem) return;

      while (btn.children.length > 1) {
        btn.removeChild(btn.lastChild);
      }

      const firstChild = btn.children[0];
      if (!firstChild) return;

      const clone = firstChild.cloneNode(true);
      clone.style.cursor = 'ns-resize';
      clone.style.userSelect = 'none';
      clone.style.transition = 'background 0.15s ease';
      clone.style.display = 'inline-flex';
      clone.style.alignItems = 'center';
      clone.style.maxWidth = '100%';
      clone.style.overflow = 'hidden';
      firstChild.style.width = 'fit-content';

      firstChild.insertAdjacentElement('afterend', clone);

      ['click'].forEach((evt) => {
        clone.addEventListener(
          evt,
          (e) => {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            return false;
          },
          true,
        );
      });

      clone.style.cursor = 'grab';

      const icon = clone.querySelector('mat-icon');
      if (icon) icon.textContent = 'drag_handle';
      const label = clone.querySelector('.add-data-label');
      if (label) label.textContent = 'Drag';

      let startY = 0;
      let startHeight = 0;
      const MIN_HEIGHT = 50;
      const MAX_HEIGHT = 370;

      const onMouseMove = (e) => {
        const delta = startY - e.clientY;
        let newHeight = startHeight + delta;
        newHeight = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, newHeight));
        subpanel.style.maxHeight = newHeight + 'px';
      };

      const onMouseUp = () => {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
      };

      clone.addEventListener('mousedown', (e) => {
        startY = e.clientY;
        startHeight =
          parseInt(getComputedStyle(subpanel).maxHeight) ||
          subpanel.offsetHeight;

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
      });

      console.log('✅ Draggable feature applied.');
    });

    return subpanels.length > 0;
  }
})();
