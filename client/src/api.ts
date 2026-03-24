// API base URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export interface ApiResponse {
  success: boolean;
  message?: string;
  error?: string;
  token?: string;
  user?: any;
  userId?: string;
  data?: any;
  [key: string]: any;
}

class ApiClient {


  async saveSession(sessionData: any): Promise<ApiResponse & { sessionId?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sessionData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save session');
      }

      return {
        success: true,
        sessionId: data.sessionId,
        data,
      };

    } catch (error) {
      console.error('Error saving session:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to save session'
      };
    }
  }

  async getSessions(): Promise<ApiResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/sessions`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch sessions');
      }

      return {
        success: true,
        data: data.sessions,
      };

    } catch (error) {
      console.error('Error fetching sessions:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch sessions'
      };
    }
  }

  async getSession(sessionId: string): Promise<ApiResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/sessions/${sessionId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch session');
      }

      return {
        success: true,
        data: data.session,
      };

    } catch (error) {
      console.error('Error fetching session:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch session'
      };
    }
  }

  // =========================
  // 🔐 AUTH APIs (FIXED)
  // =========================

  async loginUser(credentials: { username: string; password: string }): Promise<ApiResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {   // ✅ FIXED
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      return {
        success: true,
        ...data,
      };

    } catch (error) {
      console.error('Error logging in:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Login failed'
      };
    }
  }

  async registerUser(credentials: { username: string; password: string }): Promise<ApiResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/register`, {  // ✅ FIXED
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      return {
        success: true,
        ...data,
      };

    } catch (error) {
      console.error('Error registering:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Registration failed'
      };
    }
  }
}


// =========================
// 📦 EXPORTS (OUTSIDE CLASS)
// =========================

export const apiClient = new ApiClient();

export const loginUser = apiClient.loginUser.bind(apiClient);
export const registerUser = apiClient.registerUser.bind(apiClient);