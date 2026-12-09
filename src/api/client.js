import axios from "axios";

const baseURL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ||
  "VITE_API_BASE_URL=https://typhoid-backend-server.onrender.com";

export const api = axios.create({
  baseURL,
  timeout: 100000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("typhoid_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const isAuthAttempt =
      url.includes("/api/auth/login") || url.includes("/api/auth/register");
    if (status === 401 && !isAuthAttempt) {
      localStorage.removeItem("typhoid_token");
      window.dispatchEvent(new CustomEvent("typhoid:unauthorized"));
    }
    return Promise.reject(error);
  },
);

export const getApiError = (error) => {
  if (error?.response?.data?.error) return error.response.data.error;
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.message) return error.message;
  return "Unexpected error. Please try again.";
};

export default api;
