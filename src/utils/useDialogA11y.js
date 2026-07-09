import { useEffect, useRef } from "react";

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

/**
 * Comportement clavier attendu d'une boîte de dialogue modale (RGAA 7.x / WCAG
 * 2.4.3) : fermeture par Échap, focus déplacé dans le dialogue à l'ouverture,
 * focus piégé à l'intérieur tant qu'il est ouvert, puis rendu à l'élément qui
 * l'avait déclenché.
 *
 * Renvoie la ref à poser sur le conteneur du dialogue.
 *
 * @param {boolean} isOpen
 * @param {() => void} onClose
 */
export function useDialogA11y(isOpen, onClose) {
  const dialogRef = useRef(null);
  const previouslyFocusedRef = useRef(null);
  // Évite de recréer l'écouteur clavier à chaque rendu du parent.
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const dialog = dialogRef.current;
    const opener = document.activeElement;
    previouslyFocusedRef.current = opener instanceof HTMLElement ? opener : null;

    const focusable = () => Array.from(dialog?.querySelectorAll(FOCUSABLE) || []);

    // Le dialogue lui-même reçoit le focus s'il ne contient aucun contrôle.
    const [firstControl] = focusable();
    (firstControl || dialog)?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current?.();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const items = focusable();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      // Boucle le focus aux deux extrémités du dialogue.
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocusedRef.current?.focus?.();
    };
  }, [isOpen]);

  return dialogRef;
}
