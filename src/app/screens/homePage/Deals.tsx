import { useI18n } from '../../../lib/i18n';
import ProductTile from "../../components/ProductTile";
import { Product } from "../../../lib/types/product";

export default function Deals({ products }: { products: Product[] }) {
  const { t } = useI18n();
  return (
    <section className="home-section home-section--deals">
      <div className="th-container">
        <div className="home-section__head"><h2 className="home-section__title">{t("This week's deals")}</h2></div>
        {products.length === 0 ? (
          <div className="th-empty-state">{t("No deals right now — check back soon.")}</div>
        ) : (
          <div className="deals">
            {products.map((p) => {
              const percent = p.productOldPrice
                ? Math.round(((p.productOldPrice - p.productPrice) / p.productOldPrice) * 100)
                : undefined;
              return <ProductTile key={p._id} product={p} discountPercent={percent} />;
            })}
          </div>
        )}
      </div>
    </section>
  );
}
