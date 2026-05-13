import { useTranslation } from "react-i18next";
import { appDenseTextClass } from "@/ui/app-styles";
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
    <div id="avatar" className="flex items-center justify-between rounded-[10px] border border-[rgba(0,0,0,0.82)] bg-[rgba(28,31,35,0.95)] px-3 py-2 font-medium text-white">
      <div onClick={onClick} className="flex cursor-pointer items-center gap-3">
        <div className="h-10 w-10 overflow-hidden rounded-full border border-[rgba(59,146,187,0.28)]">
          <img src={user?.photo_url || "/avatar.png"} alt={t('profile.avatar_alt')} className="h-full w-full object-cover" />
        </div>
        <div className="flex min-h-10 items-center">
          <div className={appDenseTextClass}>
            {user?.name}
          </div>
        </div>
      </div>
      <div className="flex items-center">
        <div className="rounded-[8px] border border-[rgba(0,0,0,0.82)] bg-[rgba(24,26,30,0.98)] px-3 py-1 text-sm font-semibold text-[var(--color-text)]">
          {user?.balance?.toFixed(2)} <span>$</span>
        </div>
      </div>
    </div>
  );
}
