import { loginUser, registerUser } from "../api";


// =========================
// 🔐 REGISTER
// =========================

export const register = async (username: string, password: string) => {
  try {
    const res = await registerUser({ username, password });

    if (!res.success) {
      throw new Error(res.error || "Register failed");
    }

    return res;

  } catch (err: any) {
    throw err.message || "Register failed";
  }
};


// =========================
// 🔐 LOGIN
// =========================

export const login = async (username: string, password: string) => {
  try {
    const res = await loginUser({ username, password });

    if (!res.success) {
      throw new Error(res.error || "Login failed");
    }

    // Store token safely
    if (res.token) {
      localStorage.setItem("token", res.token);
    }

    return res;

  } catch (err: any) {
    throw err.message || "Login failed";
  }
};