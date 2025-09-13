import * as React from 'react';

interface ContainerDarkProps {
  children: React.ReactNode;
}

export const ContainerDark: React.FC<ContainerDarkProps> = ({ children }) => {
  return <div className='w-[255px] bg-[#0F090B] border border-[#645E56] rounded-[6px] px-8 py-3 gap-2 flex flex-col'>{children}</div>;
};
