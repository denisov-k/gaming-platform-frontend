import InviteFriend from '@/components/Referrals/InviteSwitcher';

interface InviteViewProps {
  role: 'user' | 'agent' | 'super';
}

export default function InviteView({ role }: InviteViewProps): JSX.Element {
  return <InviteFriend role={role} />;
}
