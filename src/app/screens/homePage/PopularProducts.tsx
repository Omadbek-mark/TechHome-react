import { Link } from "react-router-dom";
import { useI18n } from '../../../lib/i18n';
import ProductTile from "../../components/ProductTile";
import { Product } from "../../../lib/types/product";

export default function PopularProducts({ products }: { products: Product[] }) {
  const { t } = useI18n();
  return (
    <section className="home-section">
      <div className="th-container">
        <div className="home-section__head">
          <h2 className="home-section__title">{t("Popular this month")}</h2>
          <Link to="/products" className="home-section__link">{t("All products")}</Link>
        </div>
        {products.length === 0 ? (
          <div className="th-empty-state">{t("Popular products are not available.")}</div>
        ) : (
          <div className="shelf">{products.map((p) => <ProductTile key={p._id} product={p} />)}</div>
        )}
      </div>
    </section>
  );
}
