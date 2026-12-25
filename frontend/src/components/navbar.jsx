
import { useNavigate } from "react-router-dom";
import { logoutUser, getCurrentUser } from "../services/authService";
import ThemeToggle from "./ThemeToggle";

function Navbar() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  return (
    <header className="navbar">
      <div className="brand">
        <img
          src="/chatbot-logo.png"
          alt="AI Smart Chatbot"
          className="brand-icon"
        />
        <span>AI Smart Chatbot</span>
      </div>

      <div className="nav-right">
        <ThemeToggle />

        <div className="nav-user">
          <div className="nav-user-avatar">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
          </div>

          <div className="nav-user-info">
            <span className="nav-user-label">Welcome back</span>
            <span className="nav-user-name">
              {user?.name || "User"}
            </span>
          </div>
        </div>

        <button
          type="button"
          className="secondary-btn navbar-logout"
          onClick={handleLogout}
          title="Logout from your account"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
            <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
          </svg>
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
