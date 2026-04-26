import { FC } from 'react';

import { CreateLink } from '../CreateLink';

import {useTranslation} from "react-i18next";
import {ShadowContainer} from "@/ui/shadow-container";
import {Links} from "@/components/Referrals/Links";

type InviteAgentsType = object

export const InviteAgents: FC<InviteAgentsType> = () => {
  const { t } = useTranslation();

  return (
    <>
      <ShadowContainer>
        <div id="invite-agents" className="flex flex-col gap-4 text-white">
          <p className="text-sm leading-6 text-[#d8eff9]">{ t('frens.invite_agents.description') }</p>

          <CreateLink isAgent={true}></CreateLink>
        </div>
      </ShadowContainer>
      <ShadowContainer>
        <Links isSuperAgent={true}></Links>
      </ShadowContainer>
    </>
  );
};
