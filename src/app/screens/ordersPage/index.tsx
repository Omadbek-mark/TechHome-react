import { errorMessage, useI18n } from '../../../lib/i18n';
import { useLocation } from "react-router-dom";
import { useState, SyntheticEvent, useEffect } from "react";
import { Alert } from "@mui/material";
import { Button } from "@mui/material";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import TabContext from "@mui/lab/TabContext";
import MemberCard from "../../components/MemberCard";
import PausedOrders from "./PausedOrders";
import ProcessOrders from "./ProcessOrders";
import FinishedOrders from "./FinishedOrders";
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { Order } from "../../../lib/types/order";
import { setFinishedOrders, setPausedOrders, setProcessOrders } from "./slice";
import { OrderStatus } from "../../../lib/enums/order.enum";
import OrderService from "../../services/OrderService";
import { useGlobals } from "../../hooks/useGlobals";
import "../../../css/order.css";

/** REDUX SLICE & SELECTOR **/
const actionDispatch = (dispatch: Dispatch) => ({
  setPausedOrders: (data: Order[]) => dispatch(setPausedOrders(data)),
  setProcessOrders: (data: Order[]) => dispatch(setProcessOrders(data)),
  setFinishedOrders: (data: Order[]) => dispatch(setFinishedOrders(data)),
});

export default function OrdersPage() {
  const { t } = useI18n();
  const { setPausedOrders, setProcessOrders, setFinishedOrders } = actionDispatch(useDispatch());
  const { orderBuilder, authMember } = useGlobals();
  const location = useLocation<{ checkoutTotal?: number }>();
  const [value, setValue] = useState("1");

  const [loading, setLoading] = useState(true), [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<unknown>(null), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!authMember) return;
    let active = true; setLoading(true); setError(null);
    const service = new OrderService();
    Promise.all([OrderStatus.PAUSE, OrderStatus.PROCESS, OrderStatus.FINISH].map(orderStatus => service.getMyOrders({ page: 1, limit: 5, orderStatus }))).then(([paused, process, finished]) => {
      if (!active) return;
      setPausedOrders(paused); setProcessOrders(process); setFinishedOrders(finished); setLoaded(true);
    }).catch(err => { if (active) setError(err); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [orderBuilder, authMember?._id, attempt]);

  /** HANDLERS **/

  const handleChange = (_event: SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  if (!authMember) return null;
  return (
    <div className="page"><div className="page__inner orders">
      <div className="orders__main">
        <h1 className="page__title">{t("Orders")}</h1>
        <Alert severity="info">{t("Demo payment: no money is charged. Do not enter card details.")}</Alert>
        {typeof location.state?.checkoutTotal === "number" && <Alert severity="success">{t("Order placed. Server total: $")}{location.state.checkoutTotal.toFixed(2)}</Alert>}
        {loading && <p role="status">{t("Loading orders…")}</p>}
        {error !== null && <Alert severity="error">{errorMessage(error)}<Button onClick={() => setAttempt(value => value + 1)}>{t("Retry orders")}</Button></Alert>}
        <TabContext value={value}>
          <Tabs value={value} onChange={handleChange} aria-label={t("Order sections")} className="page-tabs" variant="scrollable" scrollButtons="auto">
            <Tab label={t("PAUSED ORDERS")} value={"1"} />
            <Tab label={t("PROCESS ORDERS")} value={"2"} />
            <Tab label={t("FINISHED ORDERS")} value={"3"} />
          </Tabs>
          {loaded && <>
            <PausedOrders setValue={setValue} />
            <ProcessOrders setValue={setValue} />
            <FinishedOrders />
          </>}
        </TabContext>
      </div>
      <MemberCard member={authMember} />
    </div></div>
  );
}
