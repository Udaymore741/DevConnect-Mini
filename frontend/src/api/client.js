import axios from 'axios';
import toast from 'react-hot-toast';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Request interceptor: attach Bearer token from localStorage if present
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: show error toast immediately, then re-throw so pages
// can do state cleanup (setLoading, navigation, etc.) without a second toast.
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Network error';
    toast.error(message);
    error.message = message;
    return Promise.reject(error);
  }
);

export default client;
