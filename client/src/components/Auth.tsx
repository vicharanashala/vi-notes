import { useState } from "react";
import { login, register } from "../features/auth";

interface AuthProps {
  onLoginSuccess: (userData: any) => void;
}

const Auth = ({ onLoginSuccess }: AuthProps) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!username || !password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (isLogin) {
        const res = await login(username, password);
        if (res.success) {
          onLoginSuccess(res);
        } else {
          setError(res.error || "Login failed");
        }
      } else {
        const res = await register(username, password);
        if (res.success) {
          alert("Registration successful! Please login.");
          setIsLogin(true);
          setPassword("");
        } else {
          setError(res.error || "Registration failed");
        }
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
      backgroundColor: "#1a1a1a"
    }}>
      <div style={{
        backgroundColor: "#2d2d2d",
        padding: "40px",
        borderRadius: "12px",
        maxWidth: "400px",
        width: "100%",
        boxShadow: "0 8px 32px rgba(0,0,0,0.3)"
      }}>
        <h1 style={{
          textAlign: "center",
          color: "#fff",
          marginBottom: "30px",
          fontSize: "28px"
        }}>Vi-Notes</h1>

        <h2 style={{
          textAlign: "center",
          color: "#007bff",
          marginBottom: "20px"
        }}>{isLogin ? "Login" : "Register"}</h2>

        {error && (
          <div style={{
            backgroundColor: "#ff4444",
            color: "white",
            padding: "10px",
            borderRadius: "6px",
            marginBottom: "15px",
            fontSize: "14px"
          }}>
            {error}
          </div>
        )}

        {/* Username */}
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyPress={handleKeyPress}
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "15px",
            border: "1px solid #444",
            borderRadius: "6px",
            backgroundColor: "#3d3d3d",
            color: "#fff",
            fontSize: "14px",
            boxSizing: "border-box"
          }}
        />

        <div style={{ position: "relative", marginBottom: "20px" }}>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={handleKeyPress}
            style={{
              width: "100%",
              padding: "12px",
              paddingRight: "40px", // space for button
              border: "1px solid #444",
              borderRadius: "6px",
              backgroundColor: "#3d3d3d",
              color: "#fff",
              fontSize: "14px",
              boxSizing: "border-box"
            }}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: "absolute",
              right: "10px",
              top: "50%",
              transform: "translateY(-50%)",
              border: "none",
              background: "none",
              cursor: "pointer",
              color: "#aaa",
              fontSize: "16px"
            }}
          >
            {showPassword ? "🙈" : "👁️"}
          </button>
        </div>

        {/* Submit */}
        <button 
          onClick={handleSubmit}
          disabled={loading}
          style={{
            width: "100%",
            padding: "12px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "6px",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? "Processing..." : (isLogin ? "Login" : "Register")}
        </button>

        <p
          style={{
            textAlign: "center",
            color: "#888",
            marginTop: "20px",
            cursor: "pointer"
          }}
          onClick={() => {
            setIsLogin(!isLogin);
            setError("");
            setPassword("");
          }}
        >
          {isLogin ? "Need to register? Click here" : "Already have account? Click here"}
        </p>
      </div>
    </div>
  );
};

export default Auth;