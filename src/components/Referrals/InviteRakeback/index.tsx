import * as React from 'react';
import { ContainerDark } from '@/components/ui/container-dark';
import { GreenButton } from '@/components/ui/green-button';
import { RadioButton } from '@/components/ui/radiobutton';
import { Input } from '@/components/ui/input';
import { useRakeback } from '@/hooks/use-rakeback';
import useReferals from '@/hooks/use-refs';

interface IInviteRakeback {
  isAgent?: boolean;
  onCreated?: () => void;
}

export const InviteRakeback: React.FC<IInviteRakeback> = ({ isAgent = false, onCreated }) => {
  const { rakeback, isReusable, setRakeback, toggleReusable, agentCommission, setAgentCommission } = useRakeback();
  const { createLink } = useReferals();
  const MAX_VALUE = 25;

  // Local string state to allow empty input while editing
  const [rakebackInput, setRakebackInput] = React.useState<string>(String(rakeback));
  const [agentCommissionInput, setAgentCommissionInput] = React.useState<string>(String(agentCommission));

  // Sync local when external context changes (e.g., reset elsewhere)
  React.useEffect(() => {
    setRakebackInput(String(rakeback));
  }, [rakeback]);
  React.useEffect(() => {
    setAgentCommissionInput(String(agentCommission));
  }, [agentCommission]);

  const sanitizeNumberString = (raw: string) => raw.replace(/[^0-9]/g, '');

  const clamp = (val: number, max: number) => Math.min(val, max);

  const handleRakebackChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') {
      setRakebackInput('');
      return;
    }
    const digits = sanitizeNumberString(raw);
    if (digits === '') {
      return;
    }
    // Do not immediately coerce leading zeros; keep as typed but limit length to 2
    const limited = digits.slice(0, 2);
    setRakebackInput(limited);
  };

  const handleRakebackBlur = () => {
    if (rakebackInput === '') {
      setRakeback(0);
      setRakebackInput('0');
      return;
    }
    const num = clamp(Number(rakebackInput), MAX_VALUE);
    setRakeback(num);
    setRakebackInput(String(num));
  };

  const handleAgentCommissionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') {
      setAgentCommissionInput('');
      return;
    }
    const digits = sanitizeNumberString(raw).slice(0, 2);
    if (digits === '') return;
    setAgentCommissionInput(digits);
  };

  const handleAgentCommissionBlur = () => {
    if (agentCommissionInput === '') {
      setAgentCommission(0);
      setAgentCommissionInput('0');
      return;
    }
    const num = Number(agentCommissionInput);
    setAgentCommission(num);
    setAgentCommissionInput(String(num));
  };

  const handleRadioChange = (value: boolean) => {
    toggleReusable(value);
  };
  const handleCreate = async () => {
    try {
      await createLink({ reusable: isReusable, rakeback, commission: isAgent ? agentCommission : 0 });
      onCreated?.();
    } catch (e) {
      console.error('create link error', e);
    }
  };

  return (
    <div className='text-center text-white text-sm font-bold my-6'>
      <ContainerDark>
        {!isAgent && <p className=''>Rakeback limit: {rakeback}%</p>}
        <div className='flex items-center mt-2'>
          <Input
            type='text'
            inputMode='numeric'
            value={rakebackInput}
            onChange={handleRakebackChange}
            onBlur={handleRakebackBlur}
            maxLength={2}
            className='bg-white w-5 min-w-[50px] text-black font-bold appearance-none'
            placeholder='%'
          />
          <p className=' ml-4 flex-shrink'>Player rakeback</p>
        </div>
        {isAgent && (
          <div className='flex items-center mt-2'>
            <Input
              type='text'
              inputMode='numeric'
              value={agentCommissionInput}
              onChange={handleAgentCommissionChange}
              onBlur={handleAgentCommissionBlur}
              maxLength={2}
              className='bg-white w-5 min-w-[50px] text-black font-bold appearance-none'
              placeholder='%'
            />
            <p className=' ml-4 flex-shrink'>Agent commission</p>
          </div>
        )}
        <p className=''>Your commission: 45%</p>
        {!isAgent && (
          <div className='flex items-center justify-between'>
            <span className={`${!isReusable ? 'text-gradient' : ''}`}>Onetime</span>
            <RadioButton value={isReusable} onClick={() => handleRadioChange(!isReusable)} />
            <span className={`${isReusable ? 'text-gradient' : ''}`}>Reusable</span>
          </div>
        )}
        <GreenButton className='mt-4 w-full' onClick={handleCreate}>
          <span className='text-gradient-green font-bold'>{isAgent ? 'CREATE ONETIME LINK' : 'CREATE LINK'}</span>
        </GreenButton>
      </ContainerDark>
    </div>
  );
};
