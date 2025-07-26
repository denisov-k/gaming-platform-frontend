import * as React from 'react';
import { ContainerDark } from '@/components/ui/container-dark';
import { GreenButton } from '@/components/ui/green-button';
import { RadioButton } from '@/components/ui/radiobutton';
import { Input } from '@/components/ui/input';
import { useRakeback } from '@/hooks/use-rakeback';

interface IInviteRakeback {
  isAgent?: boolean;
}

export const InviteRakeback: React.FC<IInviteRakeback> = ({ isAgent = false }) => {
  const { rakeback, isReusable, setRakeback, toggleReusable, generateLinkObject, generateAgentLinkObject, agentCommission, setAgentCommission } = useRakeback();
  const MAX_VALUE = 25;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.min(Number(e.target.value), MAX_VALUE);
    setRakeback(value);
  };

  const handleAgentCommissionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    setAgentCommission(value);
  };

  const handleRadioChange = (value: boolean) => {
    toggleReusable(value);
  };
  const onClickFunction = isAgent ? generateAgentLinkObject : generateLinkObject;

  return (
    <div className='text-center text-white text-sm font-bold my-6'>
      <ContainerDark>
        {!isAgent && <p className=''>Rakeback limit: {rakeback}%</p>}
        <div className='flex items-center mt-2'>
          <Input
            type='number'
            value={rakeback}
            onChange={handleInputChange}
            max={MAX_VALUE}
            className='bg-white w-5 min-w-[50px] text-black font-bold appearance-none'
            placeholder='%'
          />
          <p className=' ml-4 flex-shrink'>Player rakeback</p>
        </div>
        {isAgent && (
          <div className='flex items-center mt-2'>
            <Input
              type='number'
              value={agentCommission}
              onChange={handleAgentCommissionChange}
              className='bg-white w-5 min-w-[50px] text-black font-bold appearance-none'
              placeholder='%'
            />
            <p className=' ml-4 flex-shrink'>Agent commission</p>
          </div>
        )}
        <p className=''>Your commission: 45%</p>
        {!isAgent && (
          <div className='flex items-center justify-between'>
            <span className={`${!isReusable ? 'text-gradient' : ''} `}>Onetime</span>
            <RadioButton onClick={() => handleRadioChange(false)} />
            <span className={`${isReusable ? 'text-gradient' : ''} `}>Reusable</span>
          </div>
        )}
        <GreenButton className='mt-4 w-full' onClick={onClickFunction}>
          <span className='text-gradient-green font-bold'>{isAgent ? 'CREATE ONETIME LINK' : 'CREATE LINK'}</span>
        </GreenButton>
      </ContainerDark>
    </div>
  );
};
