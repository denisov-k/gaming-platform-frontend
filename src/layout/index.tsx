
import Main from './Main';
import {ReactNode, ReactElement} from 'react';
import { cn } from '@/lib/utils';
import { isTelegramFullscreen } from '@/utils/telegram';


interface LayoutProps {
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}


export default function Layout({ children, header, footer }: LayoutProps): ReactElement {
  return (
    <div
      className={cn(
        'relative flex min-h-0 flex-1 flex-col overflow-hidden',
        isTelegramFullscreen() && 'max-md:[&>#header]:mt-[90px] max-md:[&>#footer]:mb-[30px]'
      )}
    >
      {header}
      <Main>
        {children}
      </Main>
      {footer}
    </div>
  );
}
