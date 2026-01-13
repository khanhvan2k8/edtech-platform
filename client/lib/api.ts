import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to attach the token
api.interceptors.request.use(
    (config) => {
        if (typeof window !== 'undefined') {
            const token = localStorage.getItem('token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Add a response interceptor to handle token expiration
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Handle token expiration (403 with "Invalid token" message)
        if (error.response?.status === 403 && typeof window !== 'undefined') {
            const message = error.response?.data?.message;
            if (message === 'Invalid token' || message === 'Authentication required') {
                // Clear expired token
                localStorage.removeItem('token');
                localStorage.removeItem('user');

                // Redirect to login with message
                const currentPath = window.location.pathname;
                window.location.href = `/login?expired=true&callbackUrl=${encodeURIComponent(currentPath)}`;
            }
        }
        return Promise.reject(error);
    }
);

export default api;
