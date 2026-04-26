import { useState, FC } from 'react';
import { RadioButton } from '@//ui/radiobutton/';

import {useTranslation} from "react-i18next";
import { createLink, LinkType } from "@/services/Refs.ts";
import {
  appFieldGroupClass,
  appFieldLabelClass,
  appInputClassName,
  appPrimaryButtonClassName,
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

      {!isAgent && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#06243a] px-4 py-3">
          <span className={`text-sm ${!isReusable ? 'font-semibold text-white' : 'text-[#9cc8de]'}`}>{ t('frens.create_link.onetime') }</span>
          <RadioButton value={isReusable} onClick={() => handleRadioChange(!isReusable)} />
          <span className={`text-sm ${isReusable ? 'font-semibold text-white' : 'text-[#9cc8de]'}`}>{ t('frens.create_link.reusable') }</span>
        </div>
      )}
      <button className={appPrimaryButtonClassName()} type="button" onClick={handleCreate}>
        { t('frens.create_link.create') }
      </button>
    </div>
  );
};
