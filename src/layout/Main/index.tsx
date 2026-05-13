import {ReactNode, ReactElement} from 'react';

interface LayoutProps {
  children: ReactNode;
}
export default function Main({ children }: LayoutProps): ReactElement {
  return (
    <div id="main" className="flex min-h-0 flex-1 flex-col overflow-auto">
      {children}
    </div>
  );
}
