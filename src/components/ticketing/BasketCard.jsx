import "./basketCard.css";

export default function BasketCard({
  title = "VOTRE PANIER",
  className = "",
  children,
  actionLabel,
  onAction,
  actionType = "button",
  actionDisabled = false,
}) {
  const cardClassName = ["basket-card", "ticketing-basket-card", className].filter(Boolean).join(" ");

  return (
    <article className={cardClassName}>
      <h4>{title}</h4>
      {children}
      {actionLabel ? (
        <button type={actionType} onClick={onAction} disabled={actionDisabled}>
          {actionLabel}
        </button>
      ) : null}
    </article>
  );
}
