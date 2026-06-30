// API Service for BioLink Backend

const API_BASE_URL = 'http://localhost:5000/api';

class ApiService {
  // Helper method for making requests
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Health Check
  async healthCheck() {
    return this.request('/health');
  }

  // Register New User
  async registerUser(userData) {
    return this.request('/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // Get All Users
  async getUsers(page = 1, limit = 10, search = '') {
    const params = new URLSearchParams({ page, limit, search });
    return this.request(`/users?${params}`);
  }

  // Get User by ID
  async getUserById(id) {
    return this.request(`/users/${id}`);
  }

  // Get User by Bio ID
  async getUserByBioId(bioId) {
    return this.request(`/users/bio/${bioId}`);
  }

  // Get User by Aadhaar Number
  async getUserByAadhaar(aadhaarNumber) {
    const cleanAadhaar = aadhaarNumber.replace(/\s/g, '');
    return this.request(`/users/aadhaar/${cleanAadhaar}`);
  }

  // Update User
  async updateUser(id, updates) {
    return this.request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // Delete User
  async deleteUser(id) {
    return this.request(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  // Get Statistics
  async getStats() {
    return this.request('/stats');
  }

  // Verify Fingerprint
  async verifyFingerprint(fingerprintTemplate) {
    return this.request('/verify-fingerprint', {
      method: 'POST',
      body: JSON.stringify({ fingerprint_template: fingerprintTemplate }),
    });
  }
}

// Export singleton instance
const apiService = new ApiService();
export default apiService;
