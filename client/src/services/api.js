import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Attach JWT automatically to every protected call
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("riseops_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Unwrap data & normalize all errors into one shape
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const normalizedError = {
      status: error.response?.status || 0,
      message:
        error.response?.data?.message ||
        (error.code === "ECONNABORTED"
          ? "Request timed out. Check if the server is running."
          : "Network error. Unable to reach RiseOps API."),
      errors: error.response?.data?.errors || [],
    };

    // Global 401 handling: clear stale token
    if (normalizedError.status === 401) {
      localStorage.removeItem("riseops_token");
    }

    return Promise.reject(normalizedError);
  }
);

export default api;