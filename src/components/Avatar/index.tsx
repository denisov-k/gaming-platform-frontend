import { useTranslation } from "react-i18next";
import { appDenseTextClass, appKickerClass } from "@/ui/app-styles";
import { useAuth } from "@/hooks/use-auth"
import {useNavigate} from "react-router-dom";

export default function Avatar() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate()

  const onClick = () => {
    navigate('/profile');
  }

  return (
    <div id="avatar" className="flex items-center justify-between rounded-[24px] border border-[rgba(125,184,211,0.12)] bg-[rgba(12,24,35,0.68)] px-3 py-2 font-medium text-white shadow-[0_10px_24px_rgba(0,0,0,0.16)]">
      <div onClick={onClick} className="flex cursor-pointer items-center gap-3">
        <div className="h-11 w-11 overflow-hidden rounded-full border border-[rgba(122,207,234,0.36)] shadow-[0_0_0_3px_rgba(91,184,215,0.08)]">
          <img src={user?.photo_url || "/avatar.png"} alt={t('profile.avatar_alt')} className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-col">
          <span className={appKickerClass}>{t('profile.avatar_kicker')}</span>
          <div className={appDenseTextClass}>
            {user?.name}
          </div>
        </div>
      </div>
      <div className="flex items-center">
        <div className="rounded-[14px] bg-[rgba(91,184,215,0.12)] px-3 py-1.5 text-sm font-semibold text-[var(--color-primary-strong)]">
          {user?.balance?.toFixed(2)} <span>$</span>
        </div>
      </div>
    </div>
  );
}
