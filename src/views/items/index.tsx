import {Items} from '@/components/Items/index.tsx';

import {useTranslation} from "react-i18next";
import { appKickerClass, appTitleClass } from '@/ui/app-styles';
import { PageSection, PageView } from '@/ui/page-view';

export default function Index() {
  const { t } = useTranslation();

  return (
    <PageView id="items-view">
      <PageSection>
        <div className="flex flex-col gap-1">
          <span className={appKickerClass}>{t('items.kicker')}</span>
          <span className={appTitleClass}>{t('items.your_collection')}</span>
        </div>
        <Items />
      </PageSection>
    </PageView>
  );
}
