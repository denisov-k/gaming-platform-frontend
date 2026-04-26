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
    <div className="flex w-full items-center justify-between gap-3">
      <label className={`${appFieldLabelClass} flex items-center`}>{ t('profile.language') }</label>
      <select
        onChange={changeLanguage}
        defaultValue={currentLanguage}
        className={appInputClassName("w-[190px] text-sm")}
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
