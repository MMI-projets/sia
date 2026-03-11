import { Link, useNavigate } from "react-router";

function Authnavbar(props) {
  const navigate = useNavigate();
  const isAuthenticated = Boolean(localStorage.getItem("token"));

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/auth/login", { replace: true });
  }

  return (
    <nav className="auth-nav">
      <h3 className="auth-nav-title">Connexion</h3>
      {isAuthenticated ? (
        <div className="auth-nav-links">
          <Link to="/experience" className="link">
            Experience
          </Link>
          <button type="button" onClick={handleLogout}>
            Se déconnecter
          </button>
        </div>
      ) : null}
      {props.type === "signup" ? (
        <div className="auth-nav-links">
          Vous avez déjà un compte ?
          <Link to="/auth/login" className="link">
            Se connecter
          </Link>
        </div>
      ) : props.type === "login" ? (
        <div className="auth-nav-links">
          Vous n'avez pas de compte ? 
          <Link to="/auth/register" className="link">
            S'inscrire
          </Link>
        </div>
      ) : null}
    </nav>
  );
}

export default Authnavbar;