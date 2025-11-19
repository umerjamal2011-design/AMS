import { jwtDecode } from 'jwt-decode';
import { api } from './api';
const ACCESS_TOKEN_KEY = 'ams:accessToken';
const USER_KEY = 'ams:user';
function persistSession({ accessToken, user }) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}
function readCachedUser() {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
        return null;
    }
    try {
        return JSON.parse(raw);
    }
    catch (error) {
        console.warn('Unable to parse cached user, clearing session', error);
        localStorage.removeItem(USER_KEY);
        return null;
    }
}
function isTokenValid(token) {
    if (!token) {
        return false;
    }
    try {
        const decoded = jwtDecode(token);
        const nowSeconds = Date.now() / 1000;
        return decoded.exp > nowSeconds;
    }
    catch (error) {
        console.warn('Failed to decode JWT', error);
        return false;
    }
}
async function refreshAccessToken() {
    const { data } = await api.post('/auth/refresh');
    localStorage.setItem(ACCESS_TOKEN_KEY, data.accessToken);
    return data.accessToken;
}
export const authService = {
    async login(email, password) {
        const { data } = await api.post('/auth/login', { email, password });
        persistSession(data);
        return data.user;
    },
    logout() {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
    },
    async getCurrentUser() {
        const cachedUser = readCachedUser();
        const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
        if (cachedUser && isTokenValid(accessToken)) {
            return cachedUser;
        }
        if (!accessToken) {
            return null;
        }
        try {
            const { data } = await api.get('/auth/me');
            if (accessToken) {
                localStorage.setItem(USER_KEY, JSON.stringify(data));
            }
            return data;
        }
        catch (error) {
            if (accessToken && !isTokenValid(accessToken)) {
                try {
                    await refreshAccessToken();
                    const { data } = await api.get('/auth/me');
                    localStorage.setItem(USER_KEY, JSON.stringify(data));
                    return data;
                }
                catch (refreshError) {
                    console.warn('Session refresh failed', refreshError);
                    authService.logout();
                }
            }
            return null;
        }
    },
};
