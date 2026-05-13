import { FC } from 'react';

import { CreateLink } from '../CreateLink';

import {useTranslation} from "react-i18next";
import {ShadowContainer} from "@/ui/shadow-container";
import {Links} from "@/components/Referrals/Links";
import { appMutedPanelClass, appSectionClass, appSubtitleClass, appTitleClass } from "@/ui/app-styles";

type InviteAgentsType = object

export const InvitePlayers: FC<InviteAgentsType> = () => {
  const { t } = useTranslation();

  return (
    <>
      <ShadowContainer>
        <div id="invite-players" className={appSectionClass}>
          <span className={appTitleClass}>{ t('frens.navigation.invite_players') }</span>
          <div className={appMutedPanelClass}>
            <p className={appSubtitleClass}>{ t('frens.invite_players.description') }</p>
          </div>

          <CreateLink isAgent={false}></CreateLink>
        </div>
      </ShadowContainer>
      <ShadowContainer>
        <Links isSuperAgent={false}></Links>
      </ShadowContainer>
    </>
  );
};
