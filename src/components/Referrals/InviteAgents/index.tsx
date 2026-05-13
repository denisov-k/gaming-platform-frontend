import { FC } from 'react';

import { CreateLink } from '../CreateLink';

import {useTranslation} from "react-i18next";
import {ShadowContainer} from "@/ui/shadow-container";
import {Links} from "@/components/Referrals/Links";
import { appMutedPanelClass, appSectionClass, appSubtitleClass, appTitleClass } from "@/ui/app-styles";

type InviteAgentsType = object

export const InviteAgents: FC<InviteAgentsType> = () => {
  const { t } = useTranslation();

  return (
    <>
      <ShadowContainer>
        <div id="invite-agents" className={appSectionClass}>
          <span className={appTitleClass}>{ t('frens.navigation.invite_agents') }</span>
          <div className={appMutedPanelClass}>
            <p className={appSubtitleClass}>{ t('frens.invite_agents.description') }</p>
          </div>

          <CreateLink isAgent={true}></CreateLink>
        </div>
      </ShadowContainer>
      <ShadowContainer>
        <Links isSuperAgent={true}></Links>
      </ShadowContainer>
    </>
  );
};
