import * as React from 'react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { ReactSVG } from 'react-svg';
import copyIcon from '@/assets/images/copy.svg';
import { Badge } from '@/components/ui/badge';
import { GreenButton } from '@/components/ui/green-button';
import Config from '@/services/Config';
import telegramIcon from '@/assets/images/telegram-green.svg';

interface InviteClipboardProps {
  id: string;
}

export const InviteClipboard: React.FC<InviteClipboardProps> = ({ id }) => {
  const [copied, setCopied] = useState(false);
  const baseUrl = Config?.data?.api?.http?.baseURL || window.location.origin;
  const referralUrl = React.useMemo(() => `${baseUrl}?referredId=${encodeURIComponent(id)}`, [baseUrl, id]);

  const handleCopy = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 4000);
  };

  return (
    <div className='flex flex-col items-center justify-center'>
      <div className='flex flex-col items-center gap-2 w-[255px] p-1.5 mt-2'>
        <p className='text-white w-[215px] text-xs align-center text-center'>
          Invite a friend and earn 10% of their rake. Simply send the invitation link to someone who hasn't played in our room yet, or ask them to enter your referral ID during
          registration.
        </p>
        <p className='text-gradient font-bold text-sm'>Your ID {id}</p>
        <div className='relative w-full' onClick={handleCopy}>
          <Input className='bg-white w-full mt-2.5 cursor-pointer' readOnly value={referralUrl} />
          <ReactSVG src={copyIcon} className='absolute right-2 top-1/2 -translate-y-1/4' />
        </div>
        {copied && (
          <Badge>
            <span className='text-gradient'>Copied!</span>
          </Badge>
        )}

        <GreenButton onClick={() => null} icon={telegramIcon} className='w-full mt-2.5'>
          <span className='text-gradient-green text-[13px] font-bold'>INVITE FRIENDS</span>
        </GreenButton>
      </div>
    </div>
  );
};
