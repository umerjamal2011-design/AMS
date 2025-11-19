import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useEffect, useMemo, useState } from 'react';
import { authService } from '@/services/auth';
const AuthContext = createContext(undefined);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    useEffect(() => {
        const bootstrap = async () => {
            try {
                const currentUser = await authService.getCurrentUser();
                setUser(currentUser);
            }
            catch (error) {
                console.warn('Unable to load current user', error);
            }
            finally {
                setIsLoading(false);
            }
        };
        void bootstrap();
    }, []);
    const login = async (email, password) => {
        const authenticatedUser = await authService.login(email, password);
        setUser(authenticatedUser);
    };
    const logout = () => {
        authService.logout();
        setUser(null);
    };
    const value = useMemo(() => ({
        user,
        isLoading,
        login,
        logout,
    }), [user, isLoading]);
    return _jsx(AuthContext.Provider, { value: value, children: children });
}
export { AuthContext };
