import React, { createContext, useContext, useState, ReactNode } from 'react';

interface RakebackContextProps {
  rakeback: number;
  isReusable: boolean;
  setRakeback: (value: number) => void;
  toggleReusable: (value?: boolean) => void;
  generateLinkObject: () => void;
  linkObjects: Array<{ rk: string; reusable: boolean }>;
  agentCommission: number;
  setAgentCommission: (value: number) => void;
  generateAgentLinkObject: () => void;
  agentObjects: Array<ILinkObjectsAgent>;
}

interface ILinkObjects {
  rk: string;
  reusable: boolean;
}

interface ILinkObjectsAgent extends ILinkObjects {
  agentComission: string;
}

const RakebackContext = createContext<RakebackContextProps | undefined>(undefined);

export const RakebackProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [rakeback, setRakebackState] = useState<number>(25);
  const [isReusable, setIsReusable] = useState<boolean>(false);
  const [linkObjects, setLinkObjects] = useState<Array<ILinkObjects>>([{ rk: '25', reusable: false }]);
  const [agentObjects, setAgentObjects] = useState<Array<ILinkObjectsAgent>>([{ rk: '25', reusable: false, agentComission: '25' }]);
  const [agentCommission, setAgentCommissionState] = useState<number>(10);
  const MAX_RAKEBACK = 25;

  const setRakeback = (value: number) => {
    setRakebackState(Math.min(value, MAX_RAKEBACK));
  };

  const setAgentCommission = (value: number) => {
    setAgentCommissionState(value);
  };

  const toggleReusable = (value?: boolean) => {
    if (typeof value === 'boolean') {
      setIsReusable(value);
    } else {
      setIsReusable((prev) => !prev);
    }
  };

  const generateLinkObject = () => {
    const newObject = { rk: `${rakeback}%`, reusable: isReusable };
    setLinkObjects((prev) => [...prev, newObject]);
  };

  const generateAgentLinkObject = () => {
    const newObject = { rk: `${rakeback}%`, reusable: isReusable, agentComission: `${agentCommission}%` };
    setAgentObjects((prev) => [...prev, newObject]);
  };

  return (
    <RakebackContext.Provider
      value={{
        rakeback,
        isReusable,
        setRakeback,
        toggleReusable,
        generateLinkObject,
        linkObjects,
        agentCommission,
        agentObjects,
        setAgentCommission,
        generateAgentLinkObject,
      }}
    >
      {children}
    </RakebackContext.Provider>
  );
};

export const useRakeback = (): RakebackContextProps => {
  const context = useContext(RakebackContext);
  if (!context) {
    throw new Error('useRakeback must be used within a RakebackProvider');
  }
  return context;
};
