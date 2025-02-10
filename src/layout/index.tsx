import Header from './Header';
import Footer from './Footer';
import Main from './Main';
import {ReactNode, ReactElement} from 'react';


interface LayoutProps {
  children: ReactNode;
}


export default function Layout({ children }: LayoutProps): ReactElement {
  return (
    <>
      <Header />
      <Main>
        {children}
      </Main>
      <Footer />
    </>
  );
}