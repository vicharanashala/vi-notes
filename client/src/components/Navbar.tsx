import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../styles/navbar.css";

interface NavbarProps {
  isAuthenticated: boolean;
  username?: string;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({
  isAuthenticated,
  username,
  onLogout,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand" onClick={() => navigate("/")}>
        📝 ViNotes
      </div>
      <div className="navbar-menu">
        {isAuthenticated && (
          <>
            <div className="nav-links">
              <button
                className={`nav-link ${location.pathname === "/notes" ? "active" : ""}`}
                onClick={() => navigate("/notes")}
              >
                Notes
              </button>
            </div>
            <span className="user-info">Welcome, {username}!</span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
