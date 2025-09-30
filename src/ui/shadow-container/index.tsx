import { FC, ReactNode } from 'react';

import './index.css';

  interface ContainerDarkProps {
    children: ReactNode;
  }

export const ContainerDark: FC<ContainerDarkProps> = ({ children }) => {
  return <div className='shadow-container'>
    <div className="inner">
      {children}
    </div>
  </div>
};
