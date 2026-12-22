import { useI18n } from '../../lib/i18n';
import { Link } from "react-router-dom";
import { Product } from "../../lib/types/product";
import { hasDiscount } from "../../lib/catalog/specs";
import ProductPhoto from "./ProductPhoto";

const LOW_STOCK_THRESHOLD = 5;

/** Homepage appliance: it stands on a shared shelf line, or leads with its discount. */
export default function ProductTile({ product, discountPercent }: { product: Product; discountPercent?: number }) {
  const { t } = useI18n();
  const lowStock = product.productLeftCount <= LOW_STOCK_THRESHOLD;
  const deal = typeof discountPercent === "number";
  return (
    <Link to={`/products/${product._id}`} className={`shelf-item ${deal ? "shelf-item--deal" : ""}`}>
      <span className="shelf-item__stage">
        {deal && <span className="shelf-item__percent">−{discountPercent}%</span>}
        <ProductPhoto path={product.productImages?.[0]} alt={product.productName} />
      </span>
      <span className="shelf-item__body">
        <span className="shelf-item__name">{product.productName.trim()}</span>
        <span className="shelf-item__meta">{t(product.productCategory)}{product.energyClass ? `, ${product.energyClass}` : ""}</span>
        <span className="shelf-item__price">${product.productPrice}{hasDiscount(product) && <s>${product.productOldPrice}</s>}</span>
        {product.installmentMonths > 0 && typeof product.installmentMonthly === "number" && (
          <span className="shelf-item__meta">{product.installmentMonths}{t("mo · $")}{product.installmentMonthly}</span>
        )}
        {lowStock && <span className="shelf-item__stock">{t("{{count}} left", { count: product.productLeftCount })}</span>}
      </span>
    </Link>
  );
}
