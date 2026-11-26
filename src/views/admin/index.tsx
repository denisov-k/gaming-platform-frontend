import AdminGiftMarket from '@/components/AdminGiftMarket';
import AdminTraffic from '@/components/AdminTraffic';
import AdminWithdrawals from '@/components/AdminWithdrawals';
import { PageView } from '@/ui/page-view';

export default function Index() {
  return (
    <PageView id="admin-view">
      <AdminWithdrawals />
      <AdminGiftMarket />
      <AdminTraffic />
    </PageView>
  );
}
