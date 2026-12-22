import { useI18n } from '../../../lib/i18n';
import { Settings } from "./Settings";
import MemberCard from "../../components/MemberCard";
import { useGlobals } from "../../hooks/useGlobals";
import "../../../css/userPage.css";

export default function UserPage() {
  const { t } = useI18n();
  const { authMember } = useGlobals();
  if (!authMember) return null;
  return (
    <div className="page"><div className="page__inner profile">
      <div>
        <h1 className="page__title">{t("Modify Member Details")}</h1>
        <Settings />
      </div>
      <MemberCard member={authMember} />
    </div></div>
  );
}
