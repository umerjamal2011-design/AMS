import { jsx as _jsx } from "react/jsx-runtime";
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
const roleHome = {
    admin: '/admin',
    ADMIN: '/admin',
    teacher: '/teacher',
    TEACHER: '/teacher',
};
export function ProtectedRoute({ allow }) {
    const location = useLocation();
    const { user, isLoading } = useAuth();
    if (isLoading) {
        return (_jsx("div", { className: "flex h-screen items-center justify-center bg-slate-50", children: _jsx("span", { className: "text-sm text-slate-500", children: "Loading session\u2026" }) }));
    }
    if (!user) {
        return _jsx(Navigate, { to: "/login", replace: true, state: { from: location } });
    }
    // Normalize role comparison to be case-insensitive
    const userRoleLower = user.role.toLowerCase();
    const allowedRolesLower = allow?.map(r => r.toLowerCase());
    if (allowedRolesLower && !allowedRolesLower.includes(userRoleLower)) {
        const redirectTarget = roleHome[user.role] || roleHome[userRoleLower];
        return _jsx(Navigate, { to: redirectTarget, replace: true });
    }
    return _jsx(Outlet, {});
}
