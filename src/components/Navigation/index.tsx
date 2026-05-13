import {useNavigate, useLocation} from "react-router-dom";
import type { ComponentType } from 'react';
import { Gamepad2, Gift, Users, Wallet } from 'lucide-react';
import { cn } from "@/lib/utils";
import {useTranslation} from "react-i18next";
import {
  appMetaCapsClass,
  appShellButtonActiveClass,
  appShellButtonClass,
  appShellButtonDisabledClass,
  appShellButtonIdleClass,
} from "@/ui/app-styles";
import { triggerTelegramImpact } from "@/utils/telegram";


const Navigation = () => {
  const { t } = useTranslation();

  const navigate = useNavigate()
  const location = useLocation();
  const { pathname } = location;

  const routes: Array<{ path: string; title: string; icon: ComponentType<{ className?: string }> | null; disabled?: boolean }> = [
    { path: '/', title: t('navigation.play'), icon: Gamepad2 },
    { path: '/wallet', title: t('navigation.wallet'), icon: Wallet },
    { path: '/frens', title: t('navigation.frens'), icon: Users },
    /*{ path: '/items', title: t('navigation.items'), icon: itemsIcon },*/
    { path: '/promo', title: t('navigation.promo'), icon: Gift },
  ]

  const onClick = (path: string) => {
    triggerTelegramImpact('medium');
    navigate(path);
  }

  return (
    <div id="navigation" className={`flex w-full justify-around gap-2 text-[var(--color-primary)] ${appMetaCapsClass}`}>
      {routes.map(route => {
        const Icon = route.icon;

        return (
        <button key={route.path}
             type="button"
             disabled={route.disabled}
             onClick={() => onClick(route.path)}
             className={cn(
               appShellButtonClass,
               pathname === route.path ? appShellButtonActiveClass : appShellButtonIdleClass,
               route.disabled && appShellButtonDisabledClass
             )}>
          {Icon ? <Icon className="h-[18px] w-[18px] shrink-0" /> : null}
          <span>{route.title}</span>
        </button>
        );
      })}
    </div>
  );
}

export default Navigation;
