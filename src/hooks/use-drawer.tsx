import { useState, ReactNode } from 'react';

export function useDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState<ReactNode | null>(null);

  function openDrawer(node: ReactNode): void {
    setContent(node);
    setIsOpen(true);
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer(): void {
    setIsOpen(false);
    document.body.style.overflow = '';
  }

  return { isOpen, content, openDrawer, closeDrawer } as const;
}
