const API_URL = 'http://172.21.195.171:3001';

interface User {
  id: number;
  email: string;
  username: string;
  createdAt?: string;
}

interface AuthResponse {
  message: string;
  user: User;
}

const authService = {
  // Register
  async register(email: string, username: string, password: string): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, username, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Registration failed');
      }

      const data = await response.json();
      localStorage.setItem('isAuthenticated', 'true');
      return data;
    } catch (error) {
      console.error('Register error details:', error);
      throw error;
    }
  },

  // Login with email or username
  async login(emailOrUsername: string, password: string): Promise<AuthResponse> {
    try {
      const isEmail = emailOrUsername.includes('@');
      const body = isEmail
        ? { email: emailOrUsername, password }
        : { username: emailOrUsername, password };

      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Login failed');
      }

      const data = await response.json();
      localStorage.setItem('isAuthenticated', 'true');
      return data;
    } catch (error) {
      console.error('Login error details:', error);
      throw error;
    }
  },

  // Get current user
  async getCurrentUser(): Promise<{ user: User }> {
    const response = await fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Not authenticated');
    }

    return response.json();
  },

  // Logout
  async logout(): Promise<void> {
    try {
      const response = await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Logout failed');
      }
    } finally {
      localStorage.removeItem('isAuthenticated');
    }
  },

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    try {
      await this.getCurrentUser();
      return true;
    } catch {
      return false;
    }
  }
};

export default authService;
