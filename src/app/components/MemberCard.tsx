import { useI18n } from "../../lib/i18n";
import { serverApi } from "../../lib/config";
import { MemberType } from "../../lib/enums/member.enum";
import { Member } from "../../lib/types/member";

/** Profile summary shared by the orders and profile pages. */
export default function MemberCard({ member }: { member: Member }) {
  const { t } = useI18n();
  return <aside className="panel member-card">
    <img className="member-card__avatar" src={member.memberImage ? `${serverApi}/${member.memberImage}` : "/icons/default-user.png"} alt={t("Profile image")} onError={event => { event.currentTarget.onerror = null; event.currentTarget.src = "/icons/default-user.png"; }} />
    <strong className="member-card__name">{member.memberNick}</strong>
    <span>{t(member.memberType === MemberType.STORE ? "Store" : "Customer")}</span>
    <dl>
      <dt>{t("Phone")}</dt><dd>{member.memberPhone || t("Not provided")}</dd>
      <dt>{t("Address")}</dt><dd>{member.memberAddress || t("Not provided")}</dd>
      {member.memberDesc && <><dt>{t("Description")}</dt><dd>{member.memberDesc}</dd></>}
    </dl>
  </aside>;
}
