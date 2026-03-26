import { NavLink } from "react-router";
import { SUMMARY_ITEMS } from "./summaryNavigation";

export default function SummaryNav({
  items = SUMMARY_ITEMS,
  ariaLabel = "Sommaire de la page d'accueil",
}) {
  return (
    <aside className="im-summary" aria-label={ariaLabel}>
      <ol className="im-summary-list">
        {items.map((item, index) => (
          <li key={item.id}>
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                `im-summary-dot im-summary-dot--link${isActive ? " is-active" : ""}`
              }
              aria-label={`Aller a la page ${item.label}`}
              data-label={item.label}
              title={item.label}
            >
              {index + 1}
            </NavLink>
          </li>
        ))}
      </ol>
      <span className="im-summary-line" aria-hidden="true" />
    </aside>
  );
}
