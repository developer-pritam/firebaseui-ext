(function autoInit() {
  // === Function that applies the draggable behavior ===

  // === Function to watch for URL changes and re-apply feature ===
  let lastUrl = location.href;
  const observer = new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      console.log('🔁 URL changed — reapplying draggable logic...');
      setTimeout(applyDragFeature, 1000); // wait briefly for DOM to load
    }
  });

  observer.observe(document, { subtree: true, childList: true });

  // Also try applying immediately and retry until found
  const tryApply = setInterval(() => {
    if (applyDragFeature()) clearInterval(tryApply);
  }, 1000);

  console.log('🚀 Auto-rerun enabled. Will reapply logic on every URL change.');
})();

function applyDragFeature() {
  const allBtns = document.querySelectorAll(
    '[data-test-id="add-field-button"]',
  );
  const subpanels = document.querySelectorAll('f7e-fields-subpanel');

  allBtns.forEach((btn, idx) => {
    const subpanel = subpanels[idx];

    let elementAbove = subpanel.previousElementSibling;

    let hasPanelListItem = false;

    if (elementAbove) {
      if (elementAbove.querySelector('f7e-panel-list-item')) {
        hasPanelListItem = true;
      }
    }

    if (!hasPanelListItem) return;
    //   if (btn.children.length != 1) return;
    // if there are more than one children we will remove all but the first, then proceed
    while (btn.children.length > 1) {
      btn.removeChild(btn.lastChild);
    }

    const firstChild = btn.children[0];
    if (!firstChild) return;

    // Clone the first child
    const clone = firstChild.cloneNode(true);
    clone.style.cursor = 'ns-resize';
    clone.style.userSelect = 'none';
    clone.style.transition = 'background 0.15s ease';
    clone.style.display = 'inline-flex';
    clone.style.alignItems = 'center';
    clone.style.maxWidth = '100%';
    clone.style.overflow = 'hidden';
    // Fit-content width for original
    firstChild.style.width = 'fit-content';

    // Insert clone after original
    firstChild.insertAdjacentElement('afterend', clone);

    // ---------------------------------------------------
    // FULLY DISABLE CLICK / TAP / MOUSEUP / MOUSEDOWN
    // ---------------------------------------------------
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
      ); // <---- CAPTURE PHASE (important)
    });

    // ---------------------------------------------------
    // ADD DRAG HANDLER (custom)
    // ---------------------------------------------------
    clone.style.cursor = 'grab';

    //   clone.addEventListener('mousedown', (e) => {
    //     e.preventDefault();
    //     e.stopPropagation();
    //     let startY = e.clientY;

    //     const onMove = (moveEvent) => {
    //       const dy = moveEvent.clientY - startY;
    //       clone.style.transform = `translateY(${dy}px)`;
    //     };

    //     const onUp = () => {
    //       window.removeEventListener('mousemove', onMove);
    //       window.removeEventListener('mouseup', onUp);
    //       clone.style.transform = '';
    //       clone.style.cursor = 'grab';
    //     };

    //     window.addEventListener('mousemove', onMove);
    //     window.addEventListener('mouseup', onUp);

    //     clone.style.cursor = 'grabbing';
    //   });

    // ---------------------------------------------------
    // Set icon and label for clone
    // ---------------------------------------------------

    const icon = clone.querySelector('mat-icon');
    if (icon) icon.textContent = 'drag_handle';
    const label = clone.querySelector('.add-data-label');
    if (label) label.textContent = 'Drag';

    let startY = 0;
    let startHeight = 0;

    const MIN_HEIGHT = 50;
    const MAX_HEIGHT = 370;

    const onMouseMove = (e) => {
      const delta = startY - e.clientY; // invert drag direction since bar is above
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
        parseInt(getComputedStyle(subpanel).maxHeight) || subpanel.offsetHeight;
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    });
    //   clone.addEventListener('mousedown', (e) => {
    //     e.preventDefault();
    //     startY = e.clientY;
    //     startSubHeight =
    //       parseInt(getComputedStyle(subpanel).maxHeight) || subpanel.offsetHeight;

    //     const onMouseMove = (ev) => {
    //       const delta = startY - ev.clientY;
    //       let newSubHeight = startSubHeight + delta;

    //       newSubHeight = Math.max(SUB_MIN, Math.min(SUB_MAX, newSubHeight));
    //       subpanel.style.maxHeight = newSubHeight + 'px';

    //       // Beyond max: start reducing panel height
    //       if (newSubHeight === SUB_MAX) {
    //         const extraDrag = delta - (SUB_MAX - startSubHeight);
    //         if (extraDrag > 0) {
    //           const newPanelHeight = Math.max(PANEL_MIN, PANEL_MAX - extraDrag);
    //           //   panel.style.minHeight = newPanelHeight + 'px';
    //         }
    //       } else {
    //         // panel.style.minHeight = PANEL_MAX + 'px';
    //       }
    //     };

    //     const onMouseUp = () => {
    //       document.removeEventListener('mousemove', onMouseMove);
    //       document.removeEventListener('mouseup', onMouseUp);
    //     };

    //     document.addEventListener('mousemove', onMouseMove);
    //     document.addEventListener('mouseup', onMouseUp);
    //   });

    console.log('✅ Draggable feature applied to Add Field button.');
    return true;
  });
  if (subpanels.length === 0) {
    return false;
  } else {
    return true;
  }
}

function applyDragFeatureOld() {
  const subpanel = document.querySelector('f7e-fields-subpanel');
  // const panel = document.querySelector('f7e-panel.collection-list-panel');
  const addButton = document.querySelector(
    'f7e-panel-add-data-button[data-test-id="add-field-button"]',
  );

  if (!subpanel || !addButton) {
    console.log('⏳ Waiting for elements...');
    return false;
  }

  // Avoid double attaching
  if (addButton.dataset.dragApplied === 'true') return true;
  addButton.dataset.dragApplied = 'true';

  // Style
  addButton.style.cursor = 'ns-resize';
  addButton.style.userSelect = 'none';
  addButton.style.transition = 'background 0.15s ease';
  addButton.addEventListener(
    'mouseenter',
    () => (addButton.style.background = '#ede7ff'),
  );
  addButton.addEventListener(
    'mouseleave',
    () => (addButton.style.background = ''),
  );

  let startY = 0;
  let startSubHeight = 0;

  const SUB_MIN = 80;
  const SUB_MAX = 370;
  const PANEL_MAX = 150;
  const PANEL_MIN = 80;

  addButton.addEventListener('mousedown', (e) => {
    e.preventDefault();
    startY = e.clientY;
    startSubHeight =
      parseInt(getComputedStyle(subpanel).maxHeight) || subpanel.offsetHeight;

    const onMouseMove = (ev) => {
      const delta = startY - ev.clientY;
      let newSubHeight = startSubHeight + delta;

      newSubHeight = Math.max(SUB_MIN, Math.min(SUB_MAX, newSubHeight));
      subpanel.style.maxHeight = newSubHeight + 'px';

      // Beyond max: start reducing panel height
      if (newSubHeight === SUB_MAX) {
        const extraDrag = delta - (SUB_MAX - startSubHeight);
        if (extraDrag > 0) {
          const newPanelHeight = Math.max(PANEL_MIN, PANEL_MAX - extraDrag);
          panel.style.minHeight = newPanelHeight + 'px';
        }
      } else {
        panel.style.minHeight = PANEL_MAX + 'px';
      }
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  });

  console.log('✅ Draggable feature applied to Add Field button.');
  return true;
}
