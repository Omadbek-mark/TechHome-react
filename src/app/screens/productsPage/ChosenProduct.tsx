import { useI18n } from '../../../lib/i18n';
import { useEffect, useRef, useState } from "react";
import { Alert } from "@mui/material";
import Button from "@mui/material/Button";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";
import type { Swiper as SwiperClass } from "swiper/types";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { Link, useParams } from "react-router-dom";
import { useGlobals } from "../../hooks/useGlobals";
import ProductPhoto from "../../components/ProductPhoto";
import { catalogSearch } from "../../../lib/catalog/query";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { setChosenProduct } from "./slice";
import { createSelector } from "reselect";
import { Product } from "../../../lib/types/product";
import { retrieveChosenProduct } from "./selector";
import ProductService from "../../services/ProductService";
import RelatedProducts from "./RelatedProducts";
import { hasDiscount, visibleSpecRows, specValue } from "../../../lib/catalog/specs";
import { CartItem } from "../../../lib/types/search";
import "../../../css/products.css";

/** REDUX SLICE & SELECTOR **/
const actionDispatch = (dispatch: Dispatch) => ({
  setChosenProduct: (data: Product) => dispatch(setChosenProduct(data)),
});
const chosenProductRetriever = createSelector(
retrieveChosenProduct, (chosenProduct) => ({ chosenProduct })
);

interface ChosenProductProps {
  onAdd: (item: CartItem) => void;
}

export default function ChosenProduct(props: ChosenProductProps) {
  const { t } = useI18n();
  const { onAdd } = props;
  const { authState, authMember } = useGlobals();
  const { productId } = useParams<{ productId: string }>();
  const { setChosenProduct } = actionDispatch(useDispatch());
  const { chosenProduct } = useSelector(chosenProductRetriever);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [loadedId, setLoadedId] = useState("");
  useEffect(() => {
    if (authState === "loading") return;
    let active = true; setLoading(true); setError("");
    new ProductService().getProduct(productId).then(data => {
      if (active) { setChosenProduct(data); setLoadedId(productId); setLoading(false); }
    }).catch(() => { if (active) { setError("Product could not be loaded or is no longer available."); setLoading(false); } });
    return () => { active = false; };
  }, [productId, authState, authMember?._id, retry]);
  const gallery = useRef<SwiperClass | null>(null);
  const [slide, setSlide] = useState(0);
  useEffect(() => setSlide(0), [productId]);

  if (error) return <div className="page"><div className="page__inner"><Alert severity="error">{t(error)}<Button onClick={() => setRetry(value => value + 1)}>{t("Retry product")}</Button></Alert></div></div>;
  if (loading || loadedId !== productId || !chosenProduct) return <div className="page"><p className="page__inner" role="status">{t("Loading product…")}</p></div>;

  const images = chosenProduct.productImages.length ? chosenProduct.productImages : [""];
  const inStock = chosenProduct.productLeftCount > 5;
  const known = (row: { key: keyof Product }) => ![undefined, null, ""].includes(chosenProduct[row.key] as undefined);
  const specs = visibleSpecRows([chosenProduct]).filter(row => row.key !== "productCategory" && known(row));

  return (
    <div className="page">
      <div className="page__inner">
        <Link className="back-link" to={`/products${catalogSearch({ page: 1, limit: 8, productCategory: chosenProduct.productCategory })}`}>← {t(chosenProduct.productCategory)}</Link>
        <div className="detail">
          <div className="detail__gallery">
            <Swiper key={productId} modules={[Navigation]} navigation={images.length > 1} spaceBetween={24} onSwiper={value => { gallery.current = value; }} onSlideChange={value => setSlide(value.activeIndex)} className="detail__stage">
              {images.map((path, index) => <SwiperSlide key={index}><span className="detail__floor"><ProductPhoto path={path} alt={chosenProduct.productName} /></span></SwiperSlide>)}
            </Swiper>
            {images.length > 1 && <div className="detail__thumbs">
              {images.map((path, index) => <button key={index} type="button" aria-label={t("Photo {{number}}", { number: index + 1 })} aria-pressed={index === slide} onClick={() => gallery.current?.slideTo(index)}><ProductPhoto path={path} alt="" /></button>)}
            </div>}
          </div>

          <div className="detail__info">
            <h1 className="page__title detail__name">{chosenProduct.productName.trim()}</h1>
            <p className="detail__desc">{chosenProduct.productDesc || t("Not provided")}</p>
            <div className="detail__buy">
              <p className="detail__price">${chosenProduct.productPrice}{hasDiscount(chosenProduct) && <s>${chosenProduct.productOldPrice}</s>}</p>
              {!!chosenProduct.installmentMonths && !!chosenProduct.installmentMonthly && (
                <p>{chosenProduct.installmentMonths}{t("months · $")}{chosenProduct.installmentMonthly.toFixed(2)}{t("/month")}{typeof chosenProduct.installmentLastMonth === "number" && <><br />{t("Final month: ${{amount}}", { amount: chosenProduct.installmentLastMonth.toFixed(2) })}</>}</p>
              )}
              <dl className="detail__specs">
                {specs.map(row => <div key={row.key}><dt>{t(row.label)}</dt><dd>{specValue(chosenProduct, row.key, row.unit)}</dd></div>)}
                <div><dt>{t("Available stock")}</dt><dd className={inStock ? "" : "is-low"}>{inStock ? t("In stock") : t("{{count}} left", { count: chosenProduct.productLeftCount })}</dd></div>
              </dl>
              <button type="button" className="btn btn--big" disabled={chosenProduct.productLeftCount <= 0}
                onClick={() => onAdd({ _id: chosenProduct._id, quantity: 1, name: chosenProduct.productName, price: chosenProduct.productPrice, stock: chosenProduct.productLeftCount, image: chosenProduct.productImages[0] ?? "" })}>{t("Add To Basket")}</button>
            </div>
            <p className="detail__views"><RemoveRedEyeIcon fontSize="inherit" titleAccess={t("Views")} /> {chosenProduct.productViews}</p>
          </div>
        </div>

        <RelatedProducts product={chosenProduct} />
      </div>
    </div>
  );
}
