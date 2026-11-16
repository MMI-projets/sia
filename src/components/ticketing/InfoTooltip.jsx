import {useId, useState} from "react";
import {Info} from "@phosphor-icons/react";
import "./infoTooltip.css";

// Icône (i) autonome : au survol/focus elle affiche le texte complet en
// tooltip accessible (rôle "tooltip", relié par aria-describedby), sans
// passer par useDialogA11y qui est réservé aux vraies modales avec piège de focus.
export default function InfoTooltip({label, text, className = ""}) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  function show() {
    setOpen(true);
  }

  function hide() {
    setOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      hide();
    }
  }

  return (
    <span className={["info-tooltip", className].filter(Boolean).join(" ")}>
      <button
        type="button"
        className="info-tooltip-trigger"
        aria-describedby={open ? tooltipId : undefined}
        aria-label={label}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onKeyDown={handleKeyDown}
      >
        <Info aria-hidden="true" weight="bold"/>
      </button>
      {open && (
        <span role="tooltip" id={tooltipId} className="info-tooltip-bubble">
          {text}
        </span>
      )}
    </span>
  );
}
