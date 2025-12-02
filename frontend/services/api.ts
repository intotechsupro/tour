import axios from 'axios';
import { useAuthStore } from '../store/authStore';

// Use actual Chandana Enterprise backend - public_html/api
const API_URL = 'https://chandanaenterprise.com/api';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.params = { ...config.params, token };
  }
  return config;
});

// Handle unauthorized responses
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export interface Application {
  id: string;
  name: string;
  mobile_no: string;
  aadhaar_no: string;
  retailername: string;
  status: 'processing' | 'success' | 'rejected';
  otp_value?: string;
  qr_file?: string;
  qr_created_at?: string;
  reason?: string;
  created_at?: string;
  updated_at?: string;
}

export const authAPI = {
  login: async (userid: string, password: string) => {
    const response = await api.post('/login.php', { userid, password });
    return response.data;
  },
  
  loginWithOTP: async (mobile: string, otp: string) => {
    const response = await api.post('/login_with_otp.php', { mobile, otp });
    return response.data;
  },
};

export const applicationsAPI = {
  list: async () => {
    const response = await api.get('/list_processing.php');
    return response.data;
  },
  
  saveQR: async (id: string, qr_text_manual: string) => {
    const response = await api.post('/save_qr_from_app.php', { id, qr_text_manual });
    return response.data;
  },
  
  updateStatus: async (data: {
    id: string;
    name?: string;
    mobile_no?: string;
    aadhaar_no?: string;
    otp_value?: string;
    status?: string;
    reason?: string;
  }) => {
    const response = await api.post('/update_status.php', data);
    return response.data;
  },
  
  cleanQR: async (id: string) => {
    const response = await api.get('/clean_qr.php', { params: { id } });
    return response.data;
  },
  
  seedData: async () => {
    const response = await api.post('/seed_data');
    return response.data;
  },
};
