import axios from 'axios';
import { getToken, removeToken, removeRefreshToken } from '../utils/token';

// 1. Determine the backend API base URL from environment variables (.env file)
const rawBaseUrl = import.meta.env.VITE_BASE_URL;
let baseUrl = '';

if (rawBaseUrl) {
  baseUrl = rawBaseUrl.trim();
}

// Log an error if the base URL environment variable is missing
if (!baseUrl) {
  console.error(
    'Error: VITE_BASE_URL is not defined in the environment variables (.env file).'
  );
}

// Create an instance of Axios with the configured base URL
const axiosInstance = axios.create({
  baseURL: baseUrl,
});

/**
 * Request Interceptor: Runs before every HTTP request is sent out.
 * This function cleans up duplicate '/api' prefixes and attaches the bearer token if it exists.
 */
axiosInstance.interceptors.request.use(
  (config) => {
    // If the base URL already ends with '/api' and config has a URL defined
    const hasApiSuffix = baseUrl.endsWith('/api');
    const requestUrl = config.url;

    if (hasApiSuffix && requestUrl) {
      // If the request URL starts with '/api/', remove the duplicate prefix (since it's already in the base URL)
      if (requestUrl.startsWith('/api/')) {
        config.url = requestUrl.substring(4); // removes '/api'
      } else if (requestUrl === '/api') {
        config.url = '';
      }
    }

    // Attach Authorization header if token is stored in the browser
    const savedAccessToken = getToken();
    if (savedAccessToken && config.headers) {
      config.headers['Authorization'] = `Bearer ${savedAccessToken}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Callback function to trigger logout in the state store when an authentication error occurs
let handleUnauthorizedLogout: (() => void) | null = null;

/**
 * Registers a logout callback function to be invoked when 401 errors occur.
 * @param {() => void} callback - The logout function from the auth store.
 */
export const injectLogout = (callback: () => void) => {
  handleUnauthorizedLogout = callback;
};

/**
 * Response Interceptor: Runs after receiving a response or encountering an error.
 * If the server returns a 401 Unauthorized status, we force logout the user.
 */
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const errorResponse = error.response;
    
    // Check if errorResponse exists and has status 401 (Unauthorized)
    if (errorResponse && errorResponse.status === 401) {
      // Clear invalid credentials from browser storage
      removeToken();
      removeRefreshToken();
      
      // Trigger the application logout callback to update UI state
      if (handleUnauthorizedLogout) {
        handleUnauthorizedLogout();
      }
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;

