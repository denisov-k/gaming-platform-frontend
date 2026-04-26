import {ReactNode, ReactElement} from 'react';

interface LayoutProps {
  children: ReactNode;
}
export default function Main({ children }: LayoutProps): ReactElement {
  return (
    <div id="main" className="flex-1 overflow-auto px-2">
      {children}
    </div>
  );
}
