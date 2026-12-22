import { useI18n } from '../../../lib/i18n';
import { Alert } from '@mui/material';
import { Order } from '../../../lib/types/order';
import { ReactNode } from 'react';
import ProductPhoto from '../../components/ProductPhoto';

export default function OrderCard({ order, children }: { order: Order; children?: ReactNode }) {
  const { t, date } = useI18n();
  return <article className="panel order-card">
    <time dateTime={order.createdAt}>{date(order.createdAt)}</time>
    {order.readOnly !== false && <Alert severity="info">{t("Historical order — view only.")}</Alert>}
    <ul className="order-card__items">
      {order.orderItems?.map(item => {
        const product = order.productData?.find(value => value._id === item.productId);
        const name = item.productName || product?.productName || t('Unavailable product');
        return <li key={item._id}>
          <span className="order-card__photo"><ProductPhoto path={item.productImage || product?.productImages?.[0]} alt="" /></span>
          <span className="order-card__name">{name}</span>
          <span>${item.itemPrice.toFixed(2)} × {item.itemQuantity}</span>
          <strong>${(item.itemPrice * item.itemQuantity).toFixed(2)}</strong>
        </li>;
      })}
    </ul>
    <div className="order-card__foot">
      <div className="order-card__sums"><p>{t("Products: $")}{(order.orderTotal - order.orderDelivery).toFixed(2)}</p><p>{t("Delivery: $")}{order.orderDelivery.toFixed(2)}</p><p className="order-card__total">{t("Total: $")}{order.orderTotal.toFixed(2)}</p></div>
      {children && <div className="order-card__actions">{children}</div>}
    </div>
  </article>;
}
