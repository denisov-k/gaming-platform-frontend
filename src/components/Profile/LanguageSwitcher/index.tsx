import { useTranslation } from "react-i18next";
import {ChangeEvent, ChangeEventHandler} from "react";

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
      <label className="flex items-center text-[13px] text-white">{ t('profile.language') }</label>
      <select
        onChange={changeLanguage}
        defaultValue={currentLanguage}
        className="w-[175px] rounded-md px-2 py-1 text-[13px] text-black"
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
