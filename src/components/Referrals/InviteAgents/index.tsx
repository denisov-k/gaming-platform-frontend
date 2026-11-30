import { FC, useState } from 'react';
import { useTranslation } from "react-i18next";

import { CreateLink } from '../CreateLink';
import { Links } from "@/components/Referrals/Links";
import { ShadowContainer } from "@/ui/shadow-container";
import { appHintTextClass, appSectionClass, appTitleClass } from "@/ui/app-styles";

// A link for an agent, and the links made so far.
export const InviteAgents: FC = () => {
  const { t } = useTranslation();
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <>
      <ShadowContainer>
        <div id="invite-agents" className={appSectionClass}>
          <div className="flex flex-col gap-1">
            <span className={appTitleClass}>{t('frens.invite_agents.title')}</span>
            <span className={appHintTextClass}>{t('frens.invite_agents.description')}</span>
          </div>
          <CreateLink isAgent={true} onCreated={() => setReloadKey((key) => key + 1)} />
        </div>
      </ShadowContainer>
      <ShadowContainer>
        <Links isSuperAgent={true} reloadKey={reloadKey} />
      </ShadowContainer>
    </>
  );
};
