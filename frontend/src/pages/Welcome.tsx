import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Welcome() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#0a0a1a] text-white flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-2xl font-bold mx-auto mb-6">
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <h1 className="text-3xl font-bold">
          Welcome, {user?.name || "User"}!
        </h1>

        <p className="mt-3 text-white/50">
          You are successfully logged into Vi-Notes.
        </p>

        <div className="mt-8 p-5 rounded-xl bg-white/5 border border-white/10 text-left">
          <p className="text-sm text-white/40 mb-1">Logged in as</p>
          <p className="font-medium">{user?.email || "—"}</p>
        </div>

        <button
          onClick={handleLogout}
          className="mt-8 px-6 py-3 rounded-lg bg-white/10 text-white/70 hover:bg-white/15 hover:text-white transition font-medium"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
