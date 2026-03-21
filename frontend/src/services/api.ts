import axios, { AxiosInstance } from 'axios';
import { 
  SessionData, 
  KeystrokeSubmitRequest,
  AuthResponse
} from '../../../shared/types';

/**
 * API Service - Centralized API communication
 */
class APIService {
  private api: AxiosInstance;

  constructor(baseURL: string = 'http://localhost:5000/api') {
    this.api = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add token to requests
    this.api.interceptors.request.use((config: any) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  /**
   * Authentication endpoints
   */
  async login(
    email: string,
    password: string
  ): Promise<AuthResponse> {
    const endpoint = '/auth/login';
    const fullUrl = 'http://localhost:5000/api' + endpoint;
    console.log('[API] Login request:', { fullUrl, email, password: '***' });
    
    try {
      const response = await this.api.post(endpoint, { email, password });
      console.log('[API] Login response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Login error:', {
        status: error.response?.status,
        message: error.message,
        url: error.config?.url,
        data: error.response?.data
      });
      throw error;
    }
  }

  async register(
    name: string,
    email: string,
    password: string,
    role: 'student' | 'teacher' = 'student'
  ): Promise<AuthResponse> {
    const response = await this.api.post('/auth/register', { name, email, password, role });
    return response.data;
  }

  async getCurrentUser() {
    const response = await this.api.get('/auth/user');
    return response.data;
  }

  async updateUserRole(role: 'student' | 'teacher') {
    const response = await this.api.put('/auth/role', { role });
    return response.data;
  }

  /**
   * Session endpoints
   */
  async startSession(): Promise<SessionData> {
    const response = await this.api.post('/session/start', {});
    return response.data;
  }

  async submitKeystrokes(request: KeystrokeSubmitRequest): Promise<SessionData> {
    const response = await this.api.post('/session/keystroke', request);
    return response.data;
  }

  async endSession(sessionId: string, finalContent: string): Promise<any> {
    const response = await this.api.post('/session/end', {
      sessionId,
      finalContent,
    });
    return response.data;
  }

  async getSession(sessionId: string): Promise<SessionData> {
    const response = await this.api.get(`/session/${sessionId}`);
    return response.data;
  }

  async getUserSessions(): Promise<SessionData[]> {
    const response = await this.api.get('/session');
    return response.data;
  }

  async deleteSession(sessionId: string): Promise<{ message: string }> {
    const response = await this.api.delete(`/session/${sessionId}`);
    return response.data;
  }

  /**
   * Report endpoints
   */
  async getSessionReport(sessionId: string) {
    const response = await this.api.get(`/reports/${sessionId}`);
    return response.data;
  }

  async getUserReports() {
    const response = await this.api.get('/reports');
    return response.data;
  }

  /**
   * Set/Clear authentication token
   */
  setAuthToken(token: string): void {
    localStorage.setItem('authToken', token);
  }

  clearAuthToken(): void {
    localStorage.removeItem('authToken');
  }

  getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }
  
}

// Export singleton instance
export default new APIService();
