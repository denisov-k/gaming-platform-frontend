import { useState, FC } from 'react';
import { RadioButton } from '@//ui/radiobutton/';

import './index.css';
import {useTranslation} from "react-i18next";
import { createLink, LinkType } from "@/services/Refs.ts";

interface IInviteRakeback {
  isAgent?: boolean;
  onCreated?: () => void;
}

export const CreateLink: FC<IInviteRakeback> = ({ isAgent = false, onCreated }) => {
  const { t } = useTranslation();

  const [rakeback] = useState<number>(0);
  const [isReusable, setIsReusable] = useState<boolean>(false);
  const [agentCommission] = useState<number>(0);


  const handleRadioChange = (value: boolean) => {
    setIsReusable(value);
  };

  const handleCreate = async () => {
    try {
      await createLink({
        reusable: isReusable,
        commission: isAgent ? agentCommission : 0,
        rakeback: isAgent ? 0 : rakeback,
        type: isAgent ? LinkType.Agent : LinkType.Player,
      });
      onCreated?.();
    } catch (e) {
      console.error('create link error', e);
    }
  };

  return (
    <div className="create-link">
      {!isAgent &&
        <>
          <div className="option">
            <label>{ t('frens.create_link.rakeback_limit') }</label>
            <input defaultValue={rakeback} readOnly/>
          </div>
          <div className="option">
            <label>{ t('frens.create_link.rakeback') }</label>
            <input defaultValue={rakeback}/>
          </div>
        </>
      }
      {isAgent &&
        <>
          <div className="option">
            <label>{ t('frens.create_link.commission_limit') }</label>
            <input defaultValue={50} readOnly/>
          </div>
          <div className="option">
            <label>{ t('frens.create_link.commission') }</label>
            <input defaultValue={agentCommission}/>
          </div>
        </>
      }

      {!isAgent && (
        <div className="link-type">
          <span className={`${!isReusable ? 'selected' : ''}`}>{ t('frens.create_link.onetime') }</span>
          <RadioButton value={isReusable} onClick={() => handleRadioChange(!isReusable)} />
          <span className={`${isReusable ? 'selected' : ''}`}>{ t('frens.create_link.reusable') }</span>
        </div>
      )}
      <div className='button' onClick={handleCreate}>
        { t('frens.create_link.create') }
      </div>
    </div>
  );
};
