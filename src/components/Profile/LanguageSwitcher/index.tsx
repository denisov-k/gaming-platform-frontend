import { useTranslation } from "react-i18next";
import { ChangeEvent } from "react";
import AuthService from "@/services/Auth";
import { track } from "@/utils/analytics";
import { appFieldLabelClass, appInputClassName } from "@/ui/app-styles";

// Each language under its own name, the way its speakers write it.
const LANGUAGE_NAMES: Record<string, string> = {
  ru: "Русский",
  en: "English",
  uk: "Українська",
  uz: "Oʻzbekcha",
};

const LanguageSwitcher = () => {
  const { t, i18n } = useTranslation();

  const loadedLanguages = Object.keys(i18n.services.resourceStore.data);

  const changeLanguage = (event: ChangeEvent<HTMLSelectElement>) => {
    const language = event.target.value;
    // Saved on this device (see i18n.js) and on the account, so the bot
    // writes in it too.
    track("language_change", { from: i18n.language, to: language });
    void i18n.changeLanguage(language);
    AuthService.setLanguage(language).catch(() => undefined);
  };

  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)_minmax(140px,44%)] items-center gap-3 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-2.5">
      <label htmlFor="profile-language" className={`${appFieldLabelClass} flex min-w-0 items-center`}>{ t('profile.language') }</label>
      <select
        id="profile-language"
        onChange={changeLanguage}
        value={i18n.language}
        className={appInputClassName("h-10 w-full bg-[rgba(34,37,42,0.98)] text-sm")}
      >
        {
          loadedLanguages.map((lang) => (
            <option value={lang} key={lang}>{LANGUAGE_NAMES[lang] ?? lang}</option>
          ))
        }
      </select>
    </div>
  );
};

export default LanguageSwitcher;
