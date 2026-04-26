import { ReactNode, FC } from 'react';

interface props {
  children: ReactNode;
}

export const Notification: FC<props> = ({ children }) => {
  return <span className="absolute top-4 rounded-md border border-[#3b92bb] bg-[#535353] px-1.5 py-1 text-[13px] text-[#e1e1e1]">{children}</span>;
};
