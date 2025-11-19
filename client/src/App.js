import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import LoginPage from '@/pages/Login';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminClassesPage from '@/pages/admin/AdminClasses';
import AdminStudentsPage from '@/pages/admin/AdminStudents';
import AdminTeachersPage from '@/pages/admin/AdminTeachers';
import AdminAttendancePage from '@/pages/admin/AdminAttendance';
import TeacherDashboardPage from '@/pages/teacher/TeacherDashboard';
import TeacherHistoryPage from '@/pages/teacher/TeacherHistory';
import TeacherStudentsPage from '@/pages/teacher/TeacherStudents';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
export default function App() {
    return (_jsx(AuthProvider, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(LoginPage, {}) }), _jsxs(Route, { element: _jsx(ProtectedRoute, { allow: ['admin'] }), children: [_jsx(Route, { path: "/admin", element: _jsx(AdminDashboard, {}) }), _jsx(Route, { path: "/admin/classes", element: _jsx(AdminClassesPage, {}) }), _jsx(Route, { path: "/admin/students", element: _jsx(AdminStudentsPage, {}) }), _jsx(Route, { path: "/admin/teachers", element: _jsx(AdminTeachersPage, {}) }), _jsx(Route, { path: "/admin/attendance", element: _jsx(AdminAttendancePage, {}) })] }), _jsxs(Route, { element: _jsx(ProtectedRoute, { allow: ['teacher'] }), children: [_jsx(Route, { path: "/teacher", element: _jsx(TeacherDashboardPage, {}) }), _jsx(Route, { path: "/teacher/history", element: _jsx(TeacherHistoryPage, {}) }), _jsx(Route, { path: "/teacher/students", element: _jsx(TeacherStudentsPage, {}) })] }), _jsx(Route, { path: "/", element: _jsx(Navigate, { to: "/login", replace: true }) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: "/login", replace: true }) })] }) }));
}
