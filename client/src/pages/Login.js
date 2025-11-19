import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
const formSchema = z.object({
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});
export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const redirectTo = location.state?.from?.pathname ?? '/';
    const [error, setError] = useState('');
    const { register, handleSubmit, setValue, formState: { errors, isSubmitting }, } = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: { email: '', password: '' },
    });
    const roleDestinations = useMemo(() => ({
        ADMIN: '/admin',
        TEACHER: '/teacher',
        admin: '/admin',
        teacher: '/teacher'
    }), []);
    const fillAdminCredentials = () => {
        setValue('email', 'admin@school.com');
        setValue('password', 'admin123');
    };
    const fillTeacherCredentials = () => {
        setValue('email', 'john.doe@school.com');
        setValue('password', 'teacher123');
    };
    const onSubmit = handleSubmit(async (values) => {
        try {
            setError('');
            console.log('Attempting login with:', values.email);
            await login(values.email, values.password);
            console.log('Login successful, checking cached user...');
            const cached = localStorage.getItem('ams:user');
            if (cached) {
                try {
                    const parsed = JSON.parse(cached);
                    console.log('Navigating to:', roleDestinations[parsed.role]);
                    navigate(roleDestinations[parsed.role], { replace: true });
                    return;
                }
                catch (error) {
                    console.warn('Unable to parse cached user after login', error);
                }
            }
            console.log('Navigating to default redirect:', redirectTo);
            navigate(redirectTo, { replace: true });
        }
        catch (err) {
            console.error('Login error:', err);
            setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
        }
    });
    return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-slate-100 px-4", children: _jsxs("div", { className: "w-full max-w-md rounded-2xl bg-white p-8 shadow-lg", children: [_jsx("h1", { className: "mb-2 text-2xl font-semibold text-slate-900", children: "Welcome back" }), _jsx("p", { className: "mb-6 text-sm text-slate-500", children: "Sign in with the credentials provided by your school administrator." }), error && (_jsx("div", { className: "mb-4 rounded-lg bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700", children: error })), _jsxs("form", { className: "space-y-6", onSubmit: onSubmit, children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-slate-700", htmlFor: "email", children: "Email" }), _jsx("input", { id: "email", type: "email", autoComplete: "email", className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", ...register('email') }), errors.email && _jsx("p", { className: "text-xs text-rose-500", children: errors.email.message })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-medium text-slate-700", htmlFor: "password", children: "Password" }), _jsx("input", { id: "password", type: "password", autoComplete: "current-password", className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", ...register('password') }), errors.password && _jsx("p", { className: "text-xs text-rose-500", children: errors.password.message })] }), _jsx(Button, { type: "submit", className: "w-full", disabled: isSubmitting, children: isSubmitting ? 'Signing in…' : 'Sign In' }), _jsxs("div", { className: "space-y-2 border-t border-slate-200 pt-4", children: [_jsx("p", { className: "text-xs text-slate-500 text-center mb-2", children: "Quick login for testing:" }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { type: "button", variant: "secondary", className: "flex-1 text-sm", onClick: fillAdminCredentials, children: "Test Admin" }), _jsx(Button, { type: "button", variant: "secondary", className: "flex-1 text-sm", onClick: fillTeacherCredentials, children: "Test Teacher" })] })] })] })] }) }));
}
