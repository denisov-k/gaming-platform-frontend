import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { getTelegramWebApp } from '@/utils/telegram';

interface HowSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

// How far down a drag has to go to close the sheet, in pixels.
const CLOSE_DRAG = 80;

// A panel that slides up from the bottom over the page, as in Telegram:
// closed by the button, a tap on the dimmed page, a swipe down, Escape or
// Telegram's back button.
export default function HowSheet({ open, title, onClose, children }: HowSheetProps) {
  const { t } = useTranslation();
  const [drag, setDrag] = useState(0);
  const dragStart = useRef<number | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const backButton = getTelegramWebApp()?.BackButton;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    backButton?.onClick?.(onClose);
    backButton?.show?.();
    closeButton.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
      backButton?.offClick?.(onClose);
      backButton?.hide?.();
      setDrag(0);
    };
  }, [open, onClose]);

  if (!open) return null;

  const onTouchStart = (event: React.TouchEvent) => {
    dragStart.current = event.touches[0].clientY;
  };
  const onTouchMove = (event: React.TouchEvent) => {
    if (dragStart.current === null) return;
    setDrag(Math.max(event.touches[0].clientY - dragStart.current, 0));
  };
  const onTouchEnd = () => {
    if (drag > CLOSE_DRAG) onClose();
    else setDrag(0);
    dragStart.current = null;
  };

  return createPortal(
    <div className="raffle-sheet-root">
      <div className="raffle-sheet-backdrop" onClick={onClose} aria-hidden="true" />
      <div
        className="raffle-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="raffle-sheet-title"
        style={drag ? { transform: `translateY(${drag}px)`, transition: 'none' } : undefined}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="raffle-sheet-handle" aria-hidden="true" />
        <h3 id="raffle-sheet-title" className="mb-4 text-lg font-semibold text-white">{title}</h3>
        {children}
        <button ref={closeButton} type="button" className="raffle-sheet-close" onClick={onClose}>
          {t('raffle.how.close')}
        </button>
      </div>
    </div>,
    document.body
  );
}
