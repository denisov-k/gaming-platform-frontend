// On-screen keyboard handling for touch devices.
//
// When the keyboard opens in the Telegram mini app, the visible area shrinks
// to the space above it, while the bottom menu keeps its height; the field
// being edited could end up hidden behind the menu or the keyboard. While a
// text field has focus:
//   - <html> gets the `keyboard-open` class (index.css hides the bottom menu);
//   - the field is scrolled to the middle of what is still visible, again
//     after the keyboard has finished opening (the visible area changes size).

const TEXT_INPUT_TYPES = new Set(['text', 'number', 'email', 'password', 'search', 'tel', 'url', '']);

function isTextField(element: Element | null): element is HTMLElement {
  if (!element) {
    return false;
  }

  if (element instanceof HTMLTextAreaElement) {
    return true;
  }

  if (element instanceof HTMLInputElement) {
    return TEXT_INPUT_TYPES.has(element.type) && !element.readOnly;
  }

  return element instanceof HTMLElement && element.isContentEditable;
}

function isTouchDevice() {
  return window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
}

function revealFocusedField() {
  const field = document.activeElement;

  if (isTextField(field)) {
    // Instant: a smooth scroll can be cut short by the keyboard animation.
    field.scrollIntoView({ block: 'center' });
  }
}

// The game runs in its own frame: focus inside it never reaches this
// document, so the game reports its keyboard itself (components/Game) and the
// bottom menu is hidden the same way.
export function setFrameKeyboardOpen(open: boolean) {
  if (!isTouchDevice()) {
    return;
  }

  document.documentElement.classList.toggle('frame-keyboard-open', open);
}

export function installKeyboardHandling() {
  if (!isTouchDevice()) {
    return;
  }

  const root = document.documentElement;
  let blurTimeoutId: number | undefined;

  document.addEventListener('focusin', (event) => {
    if (!isTextField(event.target as Element)) {
      return;
    }

    window.clearTimeout(blurTimeoutId);
    root.classList.add('keyboard-open');

    // Once now, and again after the keyboard animation has resized the view.
    window.setTimeout(revealFocusedField, 50);
    window.setTimeout(revealFocusedField, 350);
  });

  document.addEventListener('focusout', () => {
    // Moving focus from one field to the next should not flash the menu.
    blurTimeoutId = window.setTimeout(() => {
      if (!isTextField(document.activeElement)) {
        root.classList.remove('keyboard-open');
      }
    }, 100);
  });

  // A tap outside the field closes the keyboard. The iPhone digit keypad has
  // no Enter key, so this is the way to close it there.
  document.addEventListener('touchstart', (event) => {
    const field = document.activeElement;

    if (isTextField(field) && !field.contains(event.target as Node)) {
      field.blur();
    }
  }, { passive: true });

  // The visible area shrinks while the keyboard opens; keep the field in view.
  window.visualViewport?.addEventListener('resize', () => {
    if (root.classList.contains('keyboard-open')) {
      revealFocusedField();
    }
  });
}
