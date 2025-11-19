import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
export function DashboardShell({ title, children, role }) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const handleCloseSidebar = () => setIsSidebarOpen(false);
    return (_jsxs("div", { className: "flex min-h-screen bg-slate-100", children: [_jsx(Sidebar, { role: role, isOpen: isSidebarOpen, onClose: handleCloseSidebar }), _jsxs("div", { className: "flex flex-1 flex-col", children: [_jsx(TopBar, { title: title, onToggleSidebar: () => setIsSidebarOpen(true) }), _jsx("main", { className: "flex-1 px-4 py-6 sm:px-6", children: _jsx("div", { className: "mx-auto w-full max-w-7xl", children: children }) })] })] }));
}
