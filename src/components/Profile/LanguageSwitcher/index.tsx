import { useTranslation } from "react-i18next";
import {ChangeEvent, ChangeEventHandler} from "react";
import { appFieldLabelClass, appInputClassName } from "@/ui/app-styles";

const LanguageSwitcher = () => {
  const { t, i18n } = useTranslation();

  const loadedLanguages = Object.keys(i18n.services.resourceStore.data);
  const currentLanguage = i18n.language;

  const changeLanguage: ChangeEventHandler = (event: ChangeEvent) => {
    const target = event.target as HTMLTextAreaElement;
    const lng = target.value;

    i18n.changeLanguage(lng); // Changes the language dynamically
  };

  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)_minmax(140px,44%)] items-center gap-3 rounded-[10px] border border-[rgba(0,0,0,0.82)] bg-[rgba(24,26,30,0.98)] px-3.5 py-2.5">
      <label className={`${appFieldLabelClass} flex min-w-0 items-center`}>{ t('profile.language') }</label>
      <select
        onChange={changeLanguage}
        defaultValue={currentLanguage}
        className={appInputClassName("h-10 w-full text-sm")}
      >
        {
          loadedLanguages.map((lang, index) => (
            <option value={lang} key={index}>{lang}</option>
          ))
        }
      </select>
    </div>
  );
};

export default LanguageSwitcher;
