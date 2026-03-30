import {useTranslation} from "react-i18next";
import "./basketCard.css";

export default function BasketCard({
  title,
  className = "",
  children,
  actionLabel,
  onAction,
  actionType = "button",
  actionDisabled = false,
}) {
  const {t} = useTranslation();
  const cardClassName = ["basket-card", "ticketing-basket-card", className].filter(Boolean).join(" ");
  const resolvedTitle = title ?? t("ticketing.cart.title");

  return (
    <article className={cardClassName}>
      <h4>{resolvedTitle}</h4>
      {children}
      {actionLabel ? (
        <button type={actionType} onClick={onAction} disabled={actionDisabled}>
          {actionLabel}
        </button>
      ) : null}
    </article>
  );
}
