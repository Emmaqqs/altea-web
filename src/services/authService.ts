import { LoginRequest, RegisterRequest, PhoneVerificationRequest, AuthResponse, User } from '@/types';

const API_BASE = '/api/auth';

class AuthService {
  private token: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('altea_token');
    }
  }

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();
    
    if (data.success && data.token) {
      this.setToken(data.token);
    }

    return data;
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();
    
    if (data.success && data.token) {
      this.setToken(data.token);
    }

    return data;
  }

  async sendVerificationCode(phoneNumber: string): Promise<{ success: boolean; message: string; code?: string }> {
    const response = await fetch(`${API_BASE}/send-verification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ phoneNumber }),
    });

    return response.json();
  }

  async verifyPhone(verification: PhoneVerificationRequest): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE}/verify-phone`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(verification),
    });

    return response.json();
  }

  async validateToken(): Promise<{ success: boolean; user?: User }> {
    if (!this.token) {
      return { success: false };
    }

    const response = await fetch(`${API_BASE}/validate`, {
      headers: {
        'Authorization': `Bearer ${this.token}`,
      },
    });

    const data = await response.json();
    
    if (!data.success) {
      this.clearToken();
    }

    return data;
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('altea_token', token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('altea_token');
    }
  }

  getToken(): string | null {
    return this.token;
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  logout() {
    this.clearToken();
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  }
}

export const authService = new AuthService();
export default authService;