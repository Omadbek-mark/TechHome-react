import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../../../lib/i18n";
import { catalogSearch } from "../../../lib/catalog/query";
import { Room, roomProducts, rooms } from "../../../lib/catalog/rooms";
import { hasDiscount } from "../../../lib/catalog/specs";
import { ProductCategory } from "../../../lib/enums/product.enum";
import { Product } from "../../../lib/types/product";
import ProductService from "../../services/ProductService";
import ProductPhoto from "../ProductPhoto";
import "../../../css/house.css";

const place = ([left, top, right, bottom]: Room["frame"]) => ({ left: `${left}%`, top: `${top}%`, width: `${right - left}%`, height: `${bottom - top}%` });
const clip = ([left, top, right, bottom]: Room["frame"]) => `inset(${top}% ${100 - right}% ${100 - bottom}% ${left}%)`;

export default function HouseHero() {
  const { t } = useI18n();
  const [active, setActive] = useState(ProductCategory.KITCHEN);
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let mounted = true;
    setStatus("loading");
    new ProductService().getCatalog({ page: 1, limit: 50, order: "productViews" })
      .then(data => { if (mounted) { setProducts(data.items); setStatus("ready"); } })
      .catch(() => { if (mounted) setStatus("error"); });
    return () => { mounted = false; };
  }, [attempt]);

  const byRoom = useMemo(() => roomProducts(products), [products]);
  const current = byRoom[active];
  const categoryLink = `/products${catalogSearch({ page: 1, limit: 8, productCategory: active })}`;

  return (
    <div className="house-hero">
      <div className="house-hero__text">
        <h1 className="house-hero__title">{t("Which room are we upgrading?")}</h1>
        <p className="house-hero__lede">{t("Choose a room: its light comes on and shows an appliance for it.")}</p>
        <div className="house-hero__rooms" role="group" aria-label={t("Choose a room")}>
          {rooms.map(({ category }) => (
            <button key={category} type="button" className="house-chip" aria-pressed={category === active} onClick={() => setActive(category)}>{t(category)}</button>
          ))}
        </div>
        <div className="house-card" aria-live="polite">
          {status === "loading" && <p role="status">{t("Loading popular products…")}</p>}
          {status === "error" && <><p>{t("The catalog could not be loaded. Please retry.")}</p><button type="button" className="house-card__button" onClick={() => setAttempt(value => value + 1)}>{t("Retry")}</button></>}
          {status === "ready" && !current && <p>{t("No appliances in this room yet.")}</p>}
          {status === "ready" && current && <>
            <div className="house-card__info">
              <strong>{current.productName.trim()}</strong>
              {current.energyClass && <span>{t("Energy class {{value}}", { value: current.energyClass })}</span>}
              {current.installmentMonths > 0 && typeof current.installmentMonthly === "number" && <span>{current.installmentMonths}{t("mo · $")}{current.installmentMonthly}</span>}
            </div>
            <div className="house-card__price">${current.productPrice}{hasDiscount(current) && <s>${current.productOldPrice}</s>}</div>
            <Link className="house-card__button" to={`/products/${current._id}`}>{t("View product")}</Link>
          </>}
        </div>
        <Link className="house-hero__all" to={categoryLink}>{t("See the whole section: {{category}}", { category: t(active) })}</Link>
      </div>

      <div className="house">
        <img className="house__base" src="/img/house-dark.webp" width={1440} height={1096} alt={t("A two-storey house in cross-section with five rooms")} />
        {rooms.map(room => {
          const on = room.category === active, product = byRoom[room.category];
          return <div key={room.category} className={`house__room ${on ? "is-on" : ""}`}>
            <img className="house__light" src="/img/house-lit.webp" alt="" style={{ clipPath: clip(room.frame) }} />
            {product && <span className={`house__spot ${room.wall ? "house__spot--wall" : ""}`} style={place(room.spot)}><ProductPhoto path={product.productImages[0]} alt="" /></span>}
          </div>;
        })}
        {rooms.map(({ category, frame }) => (
          <button key={category} type="button" className="house__hit" style={place(frame)} aria-label={t(category)} aria-pressed={category === active} onClick={() => setActive(category)}>
            {byRoom[category] && <span className="house__tag">${byRoom[category]!.productPrice}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
