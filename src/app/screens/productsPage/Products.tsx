import { useI18n } from '../../../lib/i18n';
import { ChangeEvent, useState, useEffect, useMemo } from "react";
import { Alert, Button } from "@mui/material";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";
import Pagination from "@mui/material/Pagination";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { setProducts } from "./slice";
import { createSelector } from "reselect";
import { Product, ProductInquiry } from "../../../lib/types/product";
import { retrieveProducts } from "./selector";
import ProductService from "../../services/ProductService";
import { ProductCategory } from "../../../lib/enums/product.enum";
import { Link, useHistory, useLocation } from "react-router-dom";
import { CartItem } from "../../../lib/types/search";

import { parseCatalog, catalogSearch } from "../../../lib/catalog/query";
import { hasDiscount } from "../../../lib/catalog/specs";
import { rooms } from "../../../lib/catalog/rooms";
import ProductPhoto from "../../components/ProductPhoto";
import RoomPhoto from "../../components/RoomPhoto";

const brandLogos = [
  { id: 1, img: "/img/lg11.png", alt: "LG" },
  { id: 2, img: "/img/samsung11.png", alt: "Samsung" },
  { id: 3, img: "/img/artel11.png", alt: "Artel" },
  { id: 4, img: "/img/bosch2.png", alt: "Bosch" },
  { id: 5, img: "/img/beko.png", alt: "Beko" },
  { id: 6, img: "/img/xiaomi2.png", alt: "Xiaomi" },
  { id: 7, img: "/img/midea.png", alt: "Midea" },
];

/** REDUX SLICE & SELECTOR **/
const actionDispatch = (dispatch: Dispatch) => ({
  setProducts: (data: Product[]) => dispatch(setProducts(data)),
});
const productsRetriever = createSelector(
  retrieveProducts, (products) => ({ products })
);

interface ProductsProps {
  onAdd: (item: CartItem) => void;
}

export default function Products(props: ProductsProps) {
  const { t } = useI18n();
  const { onAdd } = props;
  const { setProducts } = actionDispatch(useDispatch());
  const { products } = useSelector(productsRetriever);

  const history = useHistory();
  const location = useLocation();
  const productSearch = useMemo(() => parseCatalog(location.search), [location.search]);
  const [searchText, setSearchText] = useState(productSearch.search ?? "");
  const [brandText, setBrandText] = useState(productSearch.brand ?? "");
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => { setSearchText(productSearch.search ?? ""); setBrandText(productSearch.brand ?? ""); }, [productSearch]);
  useEffect(() => {
    let active = true; setLoading(true); setError("");
    new ProductService().getCatalog(productSearch).then(data => {
      if (!active) return;
      setProducts(data.items); setTotal(data.total); setLoading(false);
      const lastPage = Math.max(1, Math.ceil(data.total / data.limit));
      if (data.page > lastPage) history.replace({ ...location, search: catalogSearch({ ...productSearch, page: lastPage }, location.search) });
    }).catch(() => { if (active) { setError("The catalog could not be loaded. Please retry."); setLoading(false); } });
    return () => { active = false; };
  }, [productSearch, retry]);
  const changeFilter = (patch: Partial<ProductInquiry>) => history.push({ ...location, search: catalogSearch({ ...productSearch, ...patch }, location.search) });
  const searchCollectionHandler = (category: ProductCategory | "ALL") => changeFilter({ productCategory: category === "ALL" ? undefined : category, page: 1 });
  const searchOrderHandler = (order: string) => changeFilter({ order, page: 1 });
  const searchProductHandler = () => changeFilter({ search: searchText.trim().slice(0, 100), brand: brandText.trim().slice(0, 80), page: 1 });
  const paginationHandler = (_event: ChangeEvent<unknown>, page: number) => changeFilter({ page });

  const sorts = [["createdAt", "New"], ["productViews", "Views"], ["productPrice", "Price"], ["priceDesc", "Price: high first"]];

  return (
    <div className="page catalog">
      <section className="page__inner">
        <div className="catalog__head">
          <div>
            <h1 className="page__title">{t("All products")}</h1>
            <p className="page__lede">{t("Browse products and check their available specifications.")}</p>
          </div>
          <form className="catalog__search" role="search" onSubmit={event => { event.preventDefault(); searchProductHandler(); }}>
            <input type="search" aria-label={t("Search products")} placeholder={t("Search products")} maxLength={100} value={searchText} onChange={event => setSearchText(event.target.value)} />
            <input aria-label={t("Filter by brand")} placeholder={t("Brand (exact name)")} maxLength={80} value={brandText} onChange={event => setBrandText(event.target.value)} />
            <button type="submit" className="btn">{t("Search")}</button>
          </form>
        </div>

        <div className="room-strip" role="group" aria-label={t("Choose a room")}>
          <button type="button" className="room-strip__all" aria-pressed={!productSearch.productCategory} onClick={() => searchCollectionHandler("ALL")}>{t("All")}</button>
          {rooms.map(room => {
            const chosen = productSearch.productCategory === room.category;
            return <button key={room.category} type="button" className="room-strip__item" aria-pressed={chosen} onClick={() => searchCollectionHandler(room.category)}>
              <RoomPhoto room={room} lit={chosen || !productSearch.productCategory} />
              <span className="room-strip__label">{t(room.category)}</span>
            </button>;
          })}
        </div>

        <div className="catalog__bar">
          <p role="status">{loading ? t("Loading catalog…") : !error && `${total} ${t("products found")}`}</p>
          <div className="catalog__sorts">
            {sorts.map(([order, label]) => <button key={order} type="button" className="chip" aria-pressed={productSearch.order === order} onClick={() => searchOrderHandler(order)}>{t(label)}</button>)}
            <button type="button" className="chip chip--deal" aria-pressed={!!productSearch.onSale} onClick={() => changeFilter({ onSale: !productSearch.onSale, page: 1 })}>{t("Deals only")}</button>
          </div>
        </div>

        {error && <Alert severity="error">{t(error)}<Button onClick={() => setRetry(value => value + 1)}>{t("Retry catalog")}</Button></Alert>}
        {!loading && !error && products.length === 0 && <div className="empty">{t("No products match these filters.")}</div>}
        {!loading && !error && products.length > 0 && <div className="catalog__grid">
          {products.map(product => (
            <article className="product-card" key={product._id}>
              <Link className="product-card__link" to={`/products/${product._id}`}>
                <span className="product-card__stage">
                  <ProductPhoto path={product.productImages?.[0]} alt="" />
                  {hasDiscount(product) && <span className="product-card__deal">−{Math.round((1 - product.productPrice / product.productOldPrice!) * 100)}%</span>}
                </span>
                <span className="product-card__name">{product.productName.trim()}</span>
              </Link>
              <p className="product-card__meta">
                {[t(product.productCategory), product.energyClass, typeof product.warrantyYears === "number" && (product.warrantyYears === 0 ? t("No warranty") : t("{{count}}yr warranty", { count: product.warrantyYears }))].filter(Boolean).join(", ")}
              </p>
              <p className="product-card__price">${product.productPrice.toFixed(2)}{hasDiscount(product) && <s>${product.productOldPrice!.toFixed(2)}</s>}</p>
              <p className="product-card__meta">{!!product.installmentMonths && !!product.installmentMonthly && <>{product.installmentMonths}{t("mo · $")}{product.installmentMonthly.toFixed(2)}</>}</p>
              <p className="product-card__facts">
                <span className={product.productLeftCount > 5 ? "" : "is-low"}>{product.productLeftCount > 5 ? t("In stock") : t("{{count}} left", { count: product.productLeftCount })}</span>
                <span><RemoveRedEyeIcon fontSize="inherit" titleAccess={t("Views")} /> {product.productViews}</span>
              </p>
              <button type="button" className="btn" aria-label={t("Add {{name}} to basket", { name: product.productName })} disabled={product.productLeftCount <= 0}
                onClick={() => onAdd({ _id: product._id, quantity: 1, name: product.productName, price: product.productPrice, stock: product.productLeftCount, image: product.productImages[0] ?? "" })}>{t("To basket")}</button>
            </article>
          ))}
        </div>}

        {!loading && !error && total > productSearch.limit && <div className="catalog__pages">
          <Pagination
            getItemAriaLabel={(type, page, selected) => type === "page" ? t(selected ? "Current page {{page}}" : "Go to page {{page}}", { page: page ?? 1 }) : t(type === "next" ? "Next page" : "Previous page")}
            count={Math.ceil(total / productSearch.limit)}
            page={productSearch.page}
            onChange={paginationHandler}
            shape="rounded"
            size="large"
          />
        </div>}
      </section>

      <section className="brands"><div className="page__inner">
        <h2 className="section-title">{t("Our Famous Brands")}</h2>
        <ul>{brandLogos.map(brand => <li key={brand.id}><img src={brand.img} alt={brand.alt} loading="lazy" /></li>)}</ul>
      </div></section>

      <section className="page__inner address">
        <div>
          <h2 className="section-title">{t("Our address")}</h2>
          <p>{t("Tashkent City, Tashkent")}</p>
          <p>{t("Mon–Sun · 9:00–20:00")}</p>
          <a href="tel:+998337070029">+998 33 707 00 29</a>
        </div>
        <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d24556900.879609067!2d30.212402343749986!3d41.2943172631526!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38ae8b0cc379e9c3%3A0xa5a9323b4aa5cb98!2sTashkent%2C%20Uzbekistan!5e0!3m2!1sen!2skr!4v1788008739833!5m2!1sen!2skr" loading="lazy" referrerPolicy="no-referrer-when-downgrade" title={t("address-map")} />
      </section>
    </div>
  );
}
