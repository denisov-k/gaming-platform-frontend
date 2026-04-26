import { useState, FC } from 'react';
import { RadioButton } from '@/ui/radiobutton';

import {useTranslation} from "react-i18next";
import { createLink, LinkType } from "@/services/Refs.ts";
import {
  appFormActionsClass,
  appFormFieldsClass,
  appFieldGroupClass,
  appFieldLabelClass,
  appInputClassName,
  appMutedPanelClass,
  appPrimaryButtonClassName,
  appSubtitleClass,
} from "@/ui/app-styles";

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
    <div className="flex flex-col gap-4 text-white">
      <div className={appMutedPanelClass}>
        <p className={appSubtitleClass}>
          {isAgent
            ? 'Set the commission level for the agent invite link.'
            : 'Create one-time or reusable links for player referrals.'}
        </p>
      </div>
      <div className={appFormFieldsClass}>
        {!isAgent &&
          <>
            <div className={appFieldGroupClass}>
              <label className={appFieldLabelClass}>{ t('frens.create_link.rakeback_limit') }</label>
              <input className={appInputClassName()} defaultValue={rakeback} readOnly/>
            </div>
            <div className={appFieldGroupClass}>
              <label className={appFieldLabelClass}>{ t('frens.create_link.rakeback') }</label>
              <input className={appInputClassName()} defaultValue={rakeback}/>
            </div>
          </>
        }
        {isAgent &&
          <>
            <div className={appFieldGroupClass}>
              <label className={appFieldLabelClass}>{ t('frens.create_link.commission_limit') }</label>
              <input className={appInputClassName()} defaultValue={50} readOnly/>
            </div>
            <div className={appFieldGroupClass}>
              <label className={appFieldLabelClass}>{ t('frens.create_link.commission') }</label>
              <input className={appInputClassName()} defaultValue={agentCommission}/>
            </div>
          </>
        }
      </div>

      {!isAgent && (
        <div className="flex items-center justify-between gap-3 rounded-[22px] border border-[rgba(125,184,211,0.12)] bg-[linear-gradient(180deg,rgba(16,37,53,0.92),rgba(11,26,38,0.92))] px-4 py-3">
          <span className={`text-sm ${!isReusable ? 'font-semibold text-white' : 'text-[#9cc8de]'}`}>{ t('frens.create_link.onetime') }</span>
          <RadioButton value={isReusable} onClick={() => handleRadioChange(!isReusable)} />
          <span className={`text-sm ${isReusable ? 'font-semibold text-white' : 'text-[#9cc8de]'}`}>{ t('frens.create_link.reusable') }</span>
        </div>
      )}
      <div className={appFormActionsClass}>
        <button className={appPrimaryButtonClassName()} type="button" onClick={handleCreate}>
          { t('frens.create_link.create') }
        </button>
      </div>
    </div>
  );
};
