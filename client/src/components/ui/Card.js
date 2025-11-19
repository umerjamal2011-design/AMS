import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import clsx from 'clsx';
export function Card({ title, className, children, actions, onClick }) {
    return (_jsxs("div", { className: clsx('rounded-xl border border-slate-200 bg-white p-6 shadow-sm', className), onClick: onClick, children: [(title || actions) && (_jsxs("header", { className: "mb-4 flex items-center justify-between gap-4", children: [title && _jsx("h3", { className: "text-lg font-semibold text-slate-800", children: title }), actions] })), children] }));
}
