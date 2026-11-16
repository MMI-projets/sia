import {useEffect, useState} from "react";
import "./stepTransition.css";

// Fade séquentiel (sortie puis entrée) entre étapes du tunnel, plutôt qu'un
// crossfade à deux panneaux superposés : un seul nœud monté à la fois, donc
// aucun risque sur le calcul de hauteur de .ticketing-step--single (point 8).
export default function StepTransition({stageKey, children}) {
  const [phase, setPhase] = useState("enter");
  const [frozen, setFrozen] = useState({key: stageKey, node: children});

  // Étape détectée pendant le rendu (pattern React « adjusting state during
  // render ») : on fige le contenu ACTUELLEMENT affiché pour l'animer en
  // sortie, avant que le nouveau contenu ne le remplace au prochain rendu.
  if (stageKey !== frozen.key && phase !== "exit") {
    setPhase("exit");
  }

  useEffect(() => {
    if (phase !== "exit") {
      return undefined;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeoutId = window.setTimeout(() => {
      setFrozen({key: stageKey, node: children});
      setPhase("enter");
    }, reduced ? 0 : 160);

    return () => window.clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Hors de la fenêtre de sortie, on affiche toujours le contenu le plus
  // frais (children) : sinon les interactions internes à l'étape (calendrier,
  // +/-, saisie) semblent ne rien faire tant que l'étape ne change pas.
  const node = phase === "exit" ? frozen.node : children;

  return (
    <div className={`step-transition-pane step-transition-pane--${phase}`}>
      {node}
    </div>
  );
}
