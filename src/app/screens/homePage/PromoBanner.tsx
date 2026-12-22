import { useI18n } from '../../../lib/i18n';
import { Link } from "react-router-dom";
import ProductPhoto from "../../components/ProductPhoto";
import { Product } from "../../../lib/types/product";

export default function PromoBanner({ products }: { products: Product[] }) {
  const { t } = useI18n();
  return (
    <section className="home-section">
      <div className="th-container promo">
        <div className="promo__text">
          <h2 className="home-section__title">{t("Not sure which appliance suits you?")}</h2>
          <p>{t("Ask the Product Assistant what to consider before buying, or how to use and care for an appliance you own.")}</p>
          <Link to="/advisor" className="btn btn--big">{t("Ask the assistant")}</Link>
        </div>
        {products.length > 0 && <div className="promo__stage" aria-hidden="true">{products.slice(0, 3).map(p => <ProductPhoto key={p._id} path={p.productImages?.[0]} alt="" />)}</div>}
      </div>
    </section>
  );
}
