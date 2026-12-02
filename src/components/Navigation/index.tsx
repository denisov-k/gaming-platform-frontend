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
import { useAuth } from "@/hooks/use-auth";
import { useDepositBonus } from "@/hooks/use-deposit-bonus";
import { useDailyBox } from "@/hooks/use-daily-box";


const Navigation = () => {
  const { t } = useTranslation();

  const navigate = useNavigate()
  const location = useLocation();
  const { pathname } = location;
  // The first deposit bonus, while it is on offer: a mark on the wallet tab,
  // seen from every section.
  const { user } = useAuth();
  const depositBonus = useDepositBonus(user?.id);
  // Today's box of the day is not opened yet: a mark on the promo tab.
  const dailyBox = useDailyBox(user?.id);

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
               'relative',
               pathname === route.path ? appShellButtonActiveClass : appShellButtonIdleClass,
               route.disabled && appShellButtonDisabledClass
             )}>
          {Icon ? <Icon className="h-[18px] w-[18px] shrink-0" /> : null}
          <span>{route.title}</span>
          {route.path === '/wallet' && depositBonus ? (
            <span
              id="wallet-bonus-mark"
              className="absolute -top-1.5 right-1 rounded-[6px] bg-[#57d37a] px-1 text-[11px] font-bold normal-case leading-4 tracking-normal text-[#052e16]"
            >
              +{depositBonus.percent}%
            </span>
          ) : null}
          {route.path === '/promo' && dailyBox?.available ? (
            <span
              id="promo-box-mark"
              className="absolute -top-1.5 right-1 rounded-[6px] bg-[#57d37a] px-1 text-[11px] font-bold normal-case leading-4 tracking-normal text-[#052e16]"
            >
              {t('daily_box.mark')}
            </span>
          ) : null}
        </button>
        );
      })}
    </div>
  );
}

export default Navigation;
