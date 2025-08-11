import * as React from 'react';
import { ReactSVG } from 'react-svg';
import copyIcon from '@/assets/images/copy-gold.svg';
import Config from '@/services/Config';
interface BaseLinkObject {
  id?: number;
  rk?: string;
  reusable?: boolean;
  agentComission?: number; // only for agent links
}
type AgentLinkObject = BaseLinkObject;
type PlayerLinkObject = BaseLinkObject;

interface InvitedPlayersProps {
  linkObjects: Array<AgentLinkObject> | Array<PlayerLinkObject>;
  isAgent?: boolean;
}

export const InvitedPlayers: React.FC<InvitedPlayersProps> = ({ linkObjects, isAgent }) => {
  const baseUrl = Config?.data?.api?.http?.baseURL || (typeof window !== 'undefined' ? window.location.origin : '');
  const memoizedLinks = React.useMemo(() => linkObjects, [linkObjects]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className='text-white content-center text-center'>
      <h2 className='text-gradient font-bold text-lg mb-4'>Links for {isAgent ? 'agents' : 'players'}:</h2>
      <div className='flex flex-col gap-2'>
        {memoizedLinks.map((link, index) => (
          <div key={index} className='flex text-[12px] font-bold items-center max-w-[255px] gap-6 justify-between bg-[#0F090B] border border-[#645E56] rounded-[6px] px-4 py-2'>
            {isAgent && 'agentComission' in link && link.agentComission !== undefined ? (
              `${link.agentComission} Agent comission, ${link.rk ?? ''} RB limit, ${link.reusable ? 'Reusable' : 'Onetime'}`
            ) : (
              <span>{`${link.rk ?? ''} RB - ${link.reusable ? 'Reusable' : 'Onetime'}`}</span>
            )}
            <ReactSVG
              src={copyIcon}
              className='cursor-pointer'
              onClick={() => {
                console.log('ling ikd', link.id);
                const baseUrl = window.location.href.split('/').slice(0, 3).join('/');
                handleCopy(link.id != null ? `${baseUrl}/signin?referrerLinkId=${encodeURIComponent(link.id)}` : `${link.rk ?? ''} RB - ${link.reusable ? 'Reusable' : 'Onetime'}`);
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
