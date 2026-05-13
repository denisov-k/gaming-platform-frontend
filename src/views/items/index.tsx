import {Items} from '@/components/Items/index.tsx';

import {useTranslation} from "react-i18next";
import { appKickerClass, appPageInsetClass, appSectionClass, appTitleClass } from '@/ui/app-styles';

export default function Index() {
  const { t } = useTranslation();

  return (
    <div id='items-view' className={appPageInsetClass}>
      <div className={appSectionClass}>
      <div className="flex flex-col gap-1">
        <span className={appKickerClass}>{t('items.kicker')}</span>
        <span className={appTitleClass}>{ t('items.your_collection') }</span>
      </div>
      <Items></Items>
      </div>
    </div>
  );
}
