import Profile from '@/components/Profile';
import { appPageInsetClass } from '@/ui/app-styles';


export default function Index() {

  return (
    <div id='profile-view' className={appPageInsetClass}>
      <Profile></Profile>
    </div>
  );
}
