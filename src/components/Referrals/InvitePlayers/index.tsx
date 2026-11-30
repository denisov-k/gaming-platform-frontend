import { FC, useState } from 'react';
import { useTranslation } from "react-i18next";

import { CreateLink } from '../CreateLink';
import { Links } from "@/components/Referrals/Links";
import { ShadowContainer } from "@/ui/shadow-container";
import { appHintTextClass, appSectionClass, appTitleClass } from "@/ui/app-styles";

// A link for a player, and the links made so far.
export const InvitePlayers: FC = () => {
  const { t } = useTranslation();
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <>
      <ShadowContainer>
        <div id="invite-players" className={appSectionClass}>
          <div className="flex flex-col gap-1">
            <span className={appTitleClass}>{t('frens.invite_players.title')}</span>
            <span className={appHintTextClass}>{t('frens.invite_players.description')}</span>
          </div>
          <CreateLink isAgent={false} onCreated={() => setReloadKey((key) => key + 1)} />
        </div>
      </ShadowContainer>
      <ShadowContainer>
        <Links isSuperAgent={false} reloadKey={reloadKey} />
      </ShadowContainer>
    </>
  );
};
