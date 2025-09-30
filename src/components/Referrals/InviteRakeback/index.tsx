import { useEffect, useState, FC } from 'react';
import { RadioButton } from '@//ui/radiobutton/';
import { useRakeback } from '@/hooks/use-rakeback';
import useReferals from '@/hooks/use-refs';

import './index.css';

interface IInviteRakeback {
  isAgent?: boolean;
  onCreated?: () => void;
}

export const InviteRakeback: FC<IInviteRakeback> = ({ isAgent = false, onCreated }) => {
  const { rakeback, isReusable, setRakeback, toggleReusable, agentCommission, setAgentCommission } = useRakeback();
  const { createLink, LinkType } = useReferals();

  // Local string state to allow empty input while editing
  const [rakebackInput, setRakebackInput] = useState<string>(String(rakeback));
  const [agentCommissionInput, setAgentCommissionInput] = useState<string>(String(agentCommission));

  // Sync local when external context changes (e.g., reset elsewhere)
  useEffect(() => {
    setRakebackInput(String(rakeback));
  }, [rakeback]);
  useEffect(() => {
    setAgentCommissionInput(String(agentCommission));
  }, [agentCommission]);


  const handleRadioChange = (value: boolean) => {
    toggleReusable(value);
  };
  const handleCreate = async () => {
    try {
      await createLink({ reusable: isReusable, rakeback, commission: isAgent ? agentCommission : 0, type: isAgent ? LinkType.Agent : LinkType.Player });
      onCreated?.();
    } catch (e) {
      console.error('create link error', e);
    }
  };

  return (
    <div id="invite-rakeback">
      {!isAgent &&
        <div className="option">
          <label>Player rakeback limit:</label>
          <input defaultValue={rakeback} readOnly/>
        </div>
      }
      <div className="option">
        <label>Player rakeback:</label>
        <input defaultValue={rakebackInput}/>
      </div>
      {isAgent && (
        <div className="option">
          <label>Agent commission:</label>
          <input defaultValue={agentCommissionInput}/>
        </div>
      )}

      {!isAgent && (
        <div className="link-type">
          <span className={`${!isReusable ? 'selected' : ''}`}>Onetime</span>
          <RadioButton value={isReusable} onClick={() => handleRadioChange(!isReusable)} />
          <span className={`${isReusable ? 'selected' : ''}`}>Reusable</span>
        </div>
      )}
      <div className='button' onClick={handleCreate}>
        Create link
      </div>
    </div>
  );
};
