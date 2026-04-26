import {Items} from '@/components/Items/index.tsx';

import {useTranslation} from "react-i18next";

export default function Index() {
  const { t } = useTranslation();

  return (
    <div id='items-view' className="flex w-full flex-col gap-4 text-white">
      <span className="text-xl font-semibold">{ t('items.your_collection') }</span>
      <Items></Items>
    </div>
  );
}
