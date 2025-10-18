
import Main from './Main';
import {ReactNode, ReactElement} from 'react';


interface LayoutProps {
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}


export default function Layout({ children, header, footer }: LayoutProps): ReactElement {
  return (
    <>
      {header}
      <Main>
        {children}
      </Main>
      {footer}
    </>
  );
}
