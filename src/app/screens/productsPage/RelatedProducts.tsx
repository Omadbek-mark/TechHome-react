import { useEffect, useState } from "react";
import { useI18n } from "../../../lib/i18n";
import { Product } from "../../../lib/types/product";
import ProductTile from "../../components/ProductTile";
import ProductService from "../../services/ProductService";

const LIMIT = 4;

/** Other products of the same room. It is an extra, so it stays hidden when empty or unavailable. */
export default function RelatedProducts({ product }: { product: Product }) {
  const { t } = useI18n();
  const { _id, productCategory } = product;
  const [items, setItems] = useState<Product[]>([]);
  useEffect(() => {
    let active = true;
    setItems([]);
    new ProductService().getCatalog({ page: 1, limit: LIMIT + 1, order: "productViews", productCategory })
      .then(data => { if (active) setItems(data.items.filter(item => item._id !== _id).slice(0, LIMIT)); })
      .catch(() => { if (active) setItems([]); });
    return () => { active = false; };
  }, [_id, productCategory]);
  if (!items.length) return null;
  return <section className="related">
    <h2 className="section-title">{t("More for this room")}</h2>
    <div className="shelf">{items.map(item => <ProductTile key={item._id} product={item} />)}</div>
  </section>;
}
