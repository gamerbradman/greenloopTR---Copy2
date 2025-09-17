const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Network error' }));
        return { success: false, error: error.error || 'Request failed' };
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async postFormData<T>(endpoint: string, formData: FormData): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: formData,
      headers: {}, // Don't set Content-Type for FormData
    });
  }

  // Specific API methods
  async getActions() {
    return this.get('/api/actions');
  }

  async getUser(walletAddress: string) {
    return this.get(`/api/user/${walletAddress}`);
  }

  async submitProof(formData: FormData) {
    return this.postFormData('/api/submit-proof', formData);
  }

  async getVerificationStatus(requestId: string) {
    return this.get(`/api/verification-status/${requestId}`);
  }

  async getTokenInfo() {
    return this.get('/api/token-info');
  }

  async createOptIn(walletAddress: string) {
    return this.post('/api/create-optin', { walletAddress });
  }

  async submitTransaction(signedTransaction: string) {
    return this.post('/api/submit-transaction', { signedTransaction });
  }
}

export const apiClient = new ApiClient();
export default apiClient;