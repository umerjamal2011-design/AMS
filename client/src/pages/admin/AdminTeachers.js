import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { adminService } from '@/services/admin';
const resolveErrorMessage = (error, fallback) => {
    if (error && typeof error === 'object' && 'response' in error) {
        const response = error.response;
        return response?.data?.message ?? response?.data?.error ?? fallback;
    }
    if (error instanceof Error) {
        return error.message;
    }
    return fallback;
};
export default function AdminTeachersPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const [editingTeacher, setEditingTeacher] = useState(null);
    const [period, setPeriod] = useState('monthly');
    const [showCreatePassword, setShowCreatePassword] = useState(false);
    const [showEditPassword, setShowEditPassword] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        classId: '',
    });
    const [editFormData, setEditFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        classId: '',
    });
    const queryClient = useQueryClient();
    const { data: teachers = [] } = useQuery({
        queryKey: ['admin-teachers'],
        queryFn: adminService.listTeachers,
    });
    const { data: classes = [] } = useQuery({
        queryKey: ['admin-classes'],
        queryFn: adminService.listClasses,
    });
    const { data: teacherDetail } = useQuery({
        queryKey: ['teacher-detail', selectedTeacher, period],
        queryFn: () => selectedTeacher ? adminService.getTeacherDetail(selectedTeacher, { period }) : null,
        enabled: !!selectedTeacher,
    });
    const closeCreateModal = () => {
        setIsModalOpen(false);
        setFormData({ firstName: '', lastName: '', email: '', password: '', classId: '' });
        setShowCreatePassword(false);
    };
    const openCreateModal = () => {
        setFormData({ firstName: '', lastName: '', email: '', password: '', classId: '' });
        setIsModalOpen(true);
    };
    const closeEditModal = () => {
        setIsEditModalOpen(false);
        setEditingTeacher(null);
        setEditFormData({ firstName: '', lastName: '', email: '', password: '', classId: '' });
        setShowEditPassword(false);
    };
    const openEditModal = (teacher) => {
        setEditingTeacher(teacher);
        setEditFormData({
            firstName: teacher.firstName,
            lastName: teacher.lastName,
            email: teacher.email,
            password: '',
            classId: teacher.assignedClasses[0]?.id ?? '',
        });
        setIsEditModalOpen(true);
    };
    const createMutation = useMutation({
        mutationFn: adminService.createTeacher,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-teachers'] });
            queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
            queryClient.invalidateQueries({ queryKey: ['admin-classes'] });
            closeCreateModal();
        },
        onError: (error) => {
            alert(resolveErrorMessage(error, 'Unable to create teacher.'));
        },
    });
    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => adminService.updateTeacher(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-teachers'] });
            queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
            queryClient.invalidateQueries({ queryKey: ['admin-classes'] });
            queryClient.invalidateQueries({ queryKey: ['teacher-detail'] });
            closeEditModal();
        },
        onError: (error) => {
            alert(resolveErrorMessage(error, 'Unable to update teacher.'));
        },
    });
    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.firstName && formData.lastName && formData.email && formData.password) {
            createMutation.mutate({
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                password: formData.password,
                classId: formData.classId ? formData.classId : null,
            });
        }
    };
    const handleEditSubmit = (e) => {
        e.preventDefault();
        if (!editingTeacher) {
            return;
        }
        if (editFormData.firstName && editFormData.lastName && editFormData.email) {
            const payload = {
                firstName: editFormData.firstName,
                lastName: editFormData.lastName,
                email: editFormData.email,
                classId: editFormData.classId ? editFormData.classId : null,
            };
            if (editFormData.password.trim()) {
                payload.password = editFormData.password;
            }
            updateMutation.mutate({ id: editingTeacher.id, data: payload });
        }
    };
    const getPercentage = (value, total) => {
        return total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
    };
    return (_jsxs(DashboardShell, { title: "Teacher Management", role: "admin", children: [_jsx(Card, { title: "Teachers", actions: _jsx(Button, { variant: "primary", onClick: openCreateModal, children: "Add Teacher" }), children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-slate-200", children: [_jsx("thead", { className: "bg-slate-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Name" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Email" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Classes" }), _jsx("th", { className: "px-3 py-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Actions" })] }) }), _jsxs("tbody", { className: "divide-y divide-slate-200", children: [teachers.map((teacher) => (_jsxs("tr", { className: "bg-white hover:bg-slate-50 transition-colors", children: [_jsxs("td", { className: "px-3 py-3 text-sm font-medium text-slate-900", children: [teacher.firstName, " ", teacher.lastName] }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-600", children: teacher.email }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-600", children: teacher.assignedClasses.map((klass) => klass.name).join(', ') || '—' }), _jsx("td", { className: "px-3 py-3 text-sm text-center", children: _jsxs("div", { className: "flex justify-center gap-2", children: [_jsx(Button, { variant: "secondary", onClick: () => openEditModal(teacher), className: "text-xs", children: "Edit" }), _jsx(Button, { variant: "secondary", onClick: () => setSelectedTeacher(teacher.id), className: "text-xs", children: "View Summary" })] }) })] }, teacher.id))), !teachers.length && (_jsx("tr", { children: _jsx("td", { colSpan: 4, className: "px-3 py-6 text-center text-sm text-slate-500", children: "No teachers found." }) }))] })] }) }) }), _jsx(Modal, { isOpen: isModalOpen, onClose: closeCreateModal, title: "Add New Teacher", footer: _jsxs(_Fragment, { children: [_jsx(Button, { variant: "secondary", onClick: closeCreateModal, children: "Cancel" }), _jsx(Button, { variant: "primary", type: "button", onClick: handleSubmit, disabled: createMutation.isPending, children: createMutation.isPending ? 'Creating...' : 'Create Teacher' })] }), children: _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "First Name" }), _jsx("input", { type: "text", required: true, className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: formData.firstName, onChange: (e) => setFormData({ ...formData, firstName: e.target.value }) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Last Name" }), _jsx("input", { type: "text", required: true, className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: formData.lastName, onChange: (e) => setFormData({ ...formData, lastName: e.target.value }) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Email" }), _jsx("input", { type: "email", required: true, className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: formData.email, onChange: (e) => setFormData({ ...formData, email: e.target.value }) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Password" }), _jsxs("div", { className: "relative", children: [_jsx("input", { type: showCreatePassword ? 'text' : 'password', required: true, minLength: 6, placeholder: "Minimum 6 characters", className: "w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: formData.password, onChange: (e) => setFormData({ ...formData, password: e.target.value }) }), _jsx("button", { type: "button", onClick: () => setShowCreatePassword((prev) => !prev), className: "absolute inset-y-0 right-2 flex items-center rounded px-1 text-slate-500 transition hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand", "aria-label": showCreatePassword ? 'Hide password' : 'Show password', children: showCreatePassword ? (_jsxs("svg", { className: "h-5 w-5", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: "1.5", children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M3.53 3.53l16.94 16.94" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M9.88 9.88a3 3 0 104.24 4.24" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M6.23 6.23C3.8 7.85 2.25 10.09 2.25 12c0 0 3.75 7.5 9.75 7.5 1.12 0 2.18-.2 3.17-.56" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M17.77 17.77C20.2 16.15 21.75 13.91 21.75 12c0 0-3.75-7.5-9.75-7.5-1.12 0-2.18.2-3.17.56" })] })) : (_jsxs("svg", { className: "h-5 w-5", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: "1.5", children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M2.25 12c2.25-3.75 5.25-6 9.75-6s7.5 2.25 9.75 6c-2.25 3.75-5.25 6-9.75 6s-7.5-2.25-9.75-6z" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z" })] })) })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Assign Class (optional)" }), _jsxs("select", { className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: formData.classId, onChange: (e) => setFormData({ ...formData, classId: e.target.value }), children: [_jsx("option", { value: "", children: "Unassigned" }), classes.map((klass) => {
                                            const teacherLabel = klass.teacherName ? ` – Assigned to ${klass.teacherName}` : ' – Unassigned';
                                            const gradeLabel = klass.gradeLevel && klass.gradeLevel !== klass.name ? ` (${klass.gradeLevel})` : '';
                                            return (_jsxs("option", { value: klass.id, children: [klass.name, gradeLabel, teacherLabel] }, klass.id));
                                        })] }), _jsx("p", { className: "mt-1 text-xs text-slate-500", children: "Selecting a class here will assign it to the new teacher." })] })] }) }), _jsx(Modal, { isOpen: isEditModalOpen, onClose: closeEditModal, title: editingTeacher ? `Edit Teacher • ${editingTeacher.firstName} ${editingTeacher.lastName}` : 'Edit Teacher', footer: _jsxs(_Fragment, { children: [_jsx(Button, { variant: "secondary", onClick: closeEditModal, children: "Cancel" }), _jsx(Button, { variant: "primary", type: "button", onClick: handleEditSubmit, disabled: updateMutation.isPending, children: updateMutation.isPending ? 'Saving...' : 'Save Changes' })] }), children: _jsxs("form", { onSubmit: handleEditSubmit, className: "space-y-4", children: [_jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "First Name" }), _jsx("input", { type: "text", required: true, className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: editFormData.firstName, onChange: (e) => setEditFormData({ ...editFormData, firstName: e.target.value }) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Last Name" }), _jsx("input", { type: "text", required: true, className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: editFormData.lastName, onChange: (e) => setEditFormData({ ...editFormData, lastName: e.target.value }) })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Email" }), _jsx("input", { type: "email", required: true, className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: editFormData.email, onChange: (e) => setEditFormData({ ...editFormData, email: e.target.value }) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Password" }), _jsxs("div", { className: "relative", children: [_jsx("input", { type: showEditPassword ? 'text' : 'password', minLength: 6, placeholder: "Leave blank to keep current password", className: "w-full rounded-lg border border-slate-300 px-3 py-2 pr-10 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: editFormData.password, onChange: (e) => setEditFormData({ ...editFormData, password: e.target.value }) }), _jsx("button", { type: "button", onClick: () => setShowEditPassword((prev) => !prev), className: "absolute inset-y-0 right-2 flex items-center rounded px-1 text-slate-500 transition hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand", "aria-label": showEditPassword ? 'Hide password' : 'Show password', children: showEditPassword ? (_jsxs("svg", { className: "h-5 w-5", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: "1.5", children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M3.53 3.53l16.94 16.94" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M9.88 9.88a3 3 0 104.24 4.24" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M6.23 6.23C3.8 7.85 2.25 10.09 2.25 12c0 0 3.75 7.5 9.75 7.5 1.12 0 2.18-.2 3.17-.56" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M17.77 17.77C20.2 16.15 21.75 13.91 21.75 12c0 0-3.75-7.5-9.75-7.5-1.12 0-2.18.2-3.17.56" })] })) : (_jsxs("svg", { className: "h-5 w-5", fill: "none", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: "1.5", children: [_jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M2.25 12c2.25-3.75 5.25-6 9.75-6s7.5 2.25 9.75 6c-2.25 3.75-5.25 6-9.75 6s-7.5-2.25-9.75-6z" }), _jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z" })] })) })] }), _jsx("p", { className: "mt-1 text-xs text-slate-500", children: "Passwords are stored securely and cannot be viewed. Enter a new password to reset." })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Assign Class" }), _jsxs("select", { className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: editFormData.classId, onChange: (e) => setEditFormData({ ...editFormData, classId: e.target.value }), children: [_jsx("option", { value: "", children: "Unassigned" }), classes.map((klass) => {
                                            const isAssignedToCurrent = editingTeacher?.assignedClasses?.some((assigned) => assigned.id === klass.id) ?? false;
                                            let assignmentLabel = ' – Unassigned';
                                            if (klass.teacherName) {
                                                assignmentLabel = isAssignedToCurrent ? ' – Assigned to this teacher' : ` – Assigned to ${klass.teacherName}`;
                                            }
                                            const gradeLabel = klass.gradeLevel && klass.gradeLevel !== klass.name ? ` (${klass.gradeLevel})` : '';
                                            return (_jsxs("option", { value: klass.id, children: [klass.name, gradeLabel, assignmentLabel] }, klass.id));
                                        })] }), _jsx("p", { className: "mt-1 text-xs text-slate-500", children: "Changing this selection will immediately reassign the class." }), editingTeacher && (_jsxs("p", { className: "mt-1 text-xs text-slate-500", children: ["Current classes: ", editingTeacher.assignedClasses.length ? editingTeacher.assignedClasses.map((klass) => klass.name).join(', ') : 'None'] }))] })] }) }), _jsx(Modal, { isOpen: !!selectedTeacher, onClose: () => setSelectedTeacher(null), title: teacherDetail ? `${teacherDetail.teacher.firstName} ${teacherDetail.teacher.lastName} - Summary` : 'Teacher Summary', children: teacherDetail && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-2", children: "Time Period" }), _jsx("div", { className: "grid grid-cols-4 gap-2", children: ['daily', 'weekly', 'monthly', 'yearly'].map((p) => {
                                        const periodLabels = {
                                            daily: 'Today',
                                            weekly: 'Last Week',
                                            monthly: 'Last Month',
                                            yearly: 'Last Year'
                                        };
                                        const periodDescriptions = {
                                            daily: 'Present day',
                                            weekly: 'Last 6 weekdays',
                                            monthly: 'Last 30 weekdays',
                                            yearly: 'Last 365 weekdays'
                                        };
                                        return (_jsx("button", { onClick: () => setPeriod(p), className: `px-3 py-2 text-sm font-medium rounded-lg border transition-colors ${period === p
                                                ? 'bg-brand text-white border-brand'
                                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}`, title: periodDescriptions[p], children: periodLabels[p] }, p));
                                    }) }), _jsxs("p", { className: "text-xs text-slate-500 mt-2", children: [period === 'daily' && '📅 Showing present day only', period === 'weekly' && '📅 Showing last 6 weekdays (Mon-Fri)', period === 'monthly' && '📅 Showing last 30 weekdays (Mon-Fri)', period === 'yearly' && '📅 Showing last 365 weekdays (Mon-Fri)'] })] }), _jsx("div", { className: "bg-slate-50 rounded-lg p-4 space-y-2", children: _jsxs("div", { className: "grid grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium text-slate-500 uppercase", children: "Email" }), _jsx("p", { className: "text-sm text-slate-900", children: teacherDetail.teacher.email })] }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-medium text-slate-500 uppercase", children: "Period" }), _jsxs("p", { className: "text-sm text-slate-900", children: [teacherDetail.startDate, " to ", teacherDetail.endDate] })] })] }) }), _jsxs("div", { children: [_jsx("h4", { className: "text-sm font-semibold text-slate-900 mb-3", children: "Attendance Summary" }), _jsxs("div", { className: "grid grid-cols-5 gap-3", children: [_jsxs("div", { className: "bg-slate-50 border border-slate-200 rounded-lg p-3", children: [_jsx("p", { className: "text-xs font-medium text-slate-500 uppercase mb-1", children: "Total" }), _jsx("p", { className: "text-2xl font-bold text-slate-900", children: teacherDetail.attendance.total })] }), _jsxs("div", { className: "bg-emerald-50 border-2 border-emerald-200 rounded-lg p-3", children: [_jsx("p", { className: "text-xs font-medium text-emerald-700 uppercase mb-1", children: "Present" }), _jsx("p", { className: "text-2xl font-bold text-emerald-700", children: teacherDetail.attendance.present }), _jsxs("p", { className: "text-xs text-emerald-600 mt-1", children: [getPercentage(teacherDetail.attendance.present, teacherDetail.attendance.total), "%"] })] }), _jsxs("div", { className: "bg-rose-50 border-2 border-rose-200 rounded-lg p-3", children: [_jsx("p", { className: "text-xs font-medium text-rose-700 uppercase mb-1", children: "Absent" }), _jsx("p", { className: "text-2xl font-bold text-rose-700", children: teacherDetail.attendance.absent }), _jsxs("p", { className: "text-xs text-rose-600 mt-1", children: [getPercentage(teacherDetail.attendance.absent, teacherDetail.attendance.total), "%"] })] }), _jsxs("div", { className: "bg-amber-50 border-2 border-amber-200 rounded-lg p-3", children: [_jsx("p", { className: "text-xs font-medium text-amber-700 uppercase mb-1", children: "Late" }), _jsx("p", { className: "text-2xl font-bold text-amber-700", children: teacherDetail.attendance.late }), _jsxs("p", { className: "text-xs text-amber-600 mt-1", children: [getPercentage(teacherDetail.attendance.late, teacherDetail.attendance.total), "%"] })] }), _jsxs("div", { className: "bg-blue-50 border-2 border-blue-200 rounded-lg p-3", children: [_jsx("p", { className: "text-xs font-medium text-blue-700 uppercase mb-1", children: "Leave" }), _jsx("p", { className: "text-2xl font-bold text-blue-700", children: teacherDetail.attendance.leave }), _jsxs("p", { className: "text-xs text-blue-600 mt-1", children: [getPercentage(teacherDetail.attendance.leave, teacherDetail.attendance.total), "%"] })] })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "text-sm font-semibold text-slate-900 mb-3", children: "Assigned Classes" }), teacherDetail.classes.length > 0 ? (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-slate-200", children: [_jsx("thead", { className: "bg-slate-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Class Name" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Grade" }), _jsx("th", { className: "px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Students" })] }) }), _jsx("tbody", { className: "divide-y divide-slate-200 bg-white", children: teacherDetail.classes.map((klass) => (_jsxs("tr", { children: [_jsx("td", { className: "px-3 py-2 text-sm font-medium text-slate-900", children: klass.name }), _jsx("td", { className: "px-3 py-2 text-sm text-slate-600", children: klass.gradeLevel }), _jsx("td", { className: "px-3 py-2 text-sm text-slate-600 text-right", children: klass.studentCount })] }, klass.id))) })] }) })) : (_jsx("p", { className: "text-sm text-slate-500 italic", children: "No classes assigned" }))] })] })) })] }));
}
