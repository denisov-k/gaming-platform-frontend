
import Main from './Main';
import {ReactNode, ReactElement} from 'react';
import WebApp from "@twa-dev/sdk";
import { cn } from '@/lib/utils';


interface LayoutProps {
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}


export default function Layout({ children, header, footer }: LayoutProps): ReactElement {
  return (
    <div
      className={cn(
        'relative flex flex-1 flex-col overflow-hidden',
        WebApp.isFullscreen && 'max-md:[&>#header]:mt-[90px] max-md:[&>#footer]:mb-[30px]'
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
