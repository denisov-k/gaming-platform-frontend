
import Main from './Main';
import {ReactNode, ReactElement} from 'react';
import { cn } from '@/lib/utils';


interface LayoutProps {
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  // Full-screen content (the game): it runs under Telegram's buttons and
  // under the menu, and keeps its own controls clear of them.
  immersive?: boolean;
}


export default function Layout({ children, header, footer, immersive = false }: LayoutProps): ReactElement {
  return (
    <div
      data-layout
      className={cn('relative flex min-h-0 flex-1 flex-col overflow-hidden', !immersive && 'app-safe-area')}
    >
      {header}
      <Main>
        {children}
      </Main>
      {footer}
    </div>
  );
}
