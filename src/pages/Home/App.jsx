import { Link } from "react-router";

export default function Home() {
  return (
    <main>
      <h1>Accueil</h1>
      <Link to="/experience">Lancer le jeu</Link>
      <Link to="/billetterie">Voir les billets</Link>
    </main>
  );
}