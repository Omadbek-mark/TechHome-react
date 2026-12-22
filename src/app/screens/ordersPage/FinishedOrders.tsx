import { useI18n } from '../../../lib/i18n';
import TabPanel from '@mui/lab/TabPanel';
import { useSelector } from 'react-redux';
import { retrieveFinishedOrders } from './selector';
import OrderCard from './OrderCard';

export default function FinishedOrders() {
  const { t } = useI18n();
  const orders = useSelector(retrieveFinishedOrders);
  return <TabPanel className="page-tab" value="3"><div className="orders__list">
    {orders.map(order => <OrderCard key={order._id} order={order}></OrderCard>)}
    {!orders.length && <div className="empty">{t("No orders in this section.")}</div>}
  </div></TabPanel>;
}
