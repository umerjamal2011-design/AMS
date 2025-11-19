import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from 'react';
export function Modal({ isOpen, onClose, title, children, footer }) {
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape')
                onClose();
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }
        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);
    if (!isOpen)
        return null;
    return (_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center", children: [_jsx("div", { className: "absolute inset-0 bg-black/50 backdrop-blur-sm", onClick: onClose }), _jsxs("div", { className: "relative z-10 w-full max-w-lg rounded-lg bg-white shadow-xl mx-4", children: [_jsxs("div", { className: "flex items-center justify-between border-b border-slate-200 px-6 py-4", children: [_jsx("h2", { className: "text-lg font-semibold text-slate-900", children: title }), _jsx("button", { onClick: onClose, className: "text-slate-400 hover:text-slate-600 transition-colors", children: _jsx("svg", { className: "h-5 w-5", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", children: _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2, d: "M6 18L18 6M6 6l12 12" }) }) })] }), _jsx("div", { className: "px-6 py-4", children: children }), footer && (_jsx("div", { className: "flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4", children: footer }))] })] }));
}
