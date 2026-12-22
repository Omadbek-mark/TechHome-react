import { useI18n } from '../../../lib/i18n';
import React from "react";
import { Tabs } from "@mui/material";
import Tab from "@mui/material/Tab";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import TabContext from "@mui/lab/TabContext";
import TabPanel from "@mui/lab/TabPanel";
import "../../../css/help.css";
import { terms } from "../../../lib/data/terms";
import { faq } from "../../../lib/data/faq";

export default function HelpPage() {
  const { t } = useI18n();
  const [value, setValue] = React.useState("1");

  /** HANDLERS **/
  
  const handleChange = (_event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  return (
    <div className="page"><div className="page__inner help">
      <h1 className="page__title">{t("Help")}</h1>
      <TabContext value={value}>
        <Tabs value={value} onChange={handleChange} aria-label={t("Help sections")} className="page-tabs" variant="scrollable" scrollButtons="auto">
          <Tab label={t("TERMS")} value={"1"} />
          <Tab label={t("FAQ")} value={"2"} />
          <Tab label={t("CONTACT")} value={"3"} />
        </Tabs>
        <TabPanel value={"1"} className="page-tab">
          <div className="terms">{terms.map(value => <div key={value.title}><h2>{t(value.title)}</h2><p>{t(value.body)}</p></div>)}</div>
        </TabPanel>
        <TabPanel value={"2"} className="page-tab">
          {faq.map((value, number) => (
            <Accordion key={number} className="faq" disableGutters elevation={0} square>
              <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls={`faq-panel-${number}`} id={`faq-heading-${number}`}>{t(value.question)}</AccordionSummary>
              <AccordionDetails id={`faq-panel-${number}`} aria-labelledby={`faq-heading-${number}`}>{t(value.answer)}</AccordionDetails>
            </Accordion>
          ))}
        </TabPanel>
        <TabPanel value={"3"} className="page-tab">
          <div className="contact">
            <div><h2>{t("Contact")}</h2><p>{t("Contact the seller for confirmed product and purchase information.")}</p></div>
            <div className="contact__lines">
              <a href="tel:+998337070029">+998 33 707 00 29</a>
              <a href="mailto:techHomeuz@gmail.com">{t("techHomeuz@gmail.com")}</a>
              <span>{t("Tashkent City, Tashkent")}</span>
              <span>{t("Mon–Sun · 9:00–20:00")}</span>
            </div>
          </div>
        </TabPanel>
      </TabContext>
    </div></div>
  );
}
