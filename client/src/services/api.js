import axios from 'axios';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';
export const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
});
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('ams:accessToken');
    if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
api.interceptors.response.use((response) => response, async (error) => {
    const status = error.response?.status;
    if (status === 401) {
        localStorage.removeItem('ams:accessToken');
        localStorage.removeItem('ams:user');
        window.location.href = '/login';
    }
    return Promise.reject(error);
});
