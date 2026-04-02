import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!isAuthenticated) return null;

  return (
    <nav style={{ padding: "10px 20px", background: "#1a1a2e", color: "white", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", gap: "20px" }}>
        <Link to="/">Ana Sayfa</Link>
        <Link to="/dashboard" style={{ color: "white", textDecoration: "none" }}>Dashboard</Link>
        <Link to="/ai" style={{ color: "white", textDecoration: "none" }}>AI Asistan</Link>
      </div>
      <button onClick={handleLogout} style={{ background: "#e94560", color: "white", border: "none", padding: "8px 16px", borderRadius: "4px", cursor: "pointer" }}>
        Çıkış Yap
      </button>
    </nav>
  );
};

export default Navbar;