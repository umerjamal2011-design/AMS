import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { adminService } from '@/services/admin';
export default function AdminStudentsPage() {
    const [search, setSearch] = useState('');
    const [classFilter, setClassFilter] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [formData, setFormData] = useState({ firstName: '', lastName: '', classId: '', rollNumber: '' });
    const queryClient = useQueryClient();
    const { data: students = [] } = useQuery({
        queryKey: ['admin-students'],
        queryFn: adminService.listStudents,
    });
    const { data: classes = [] } = useQuery({
        queryKey: ['admin-classes'],
        queryFn: adminService.listClasses,
    });
    const createMutation = useMutation({
        mutationFn: adminService.createStudent,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-students'] });
            queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
            closeModal();
        },
    });
    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => adminService.updateStudent(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-students'] });
            queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
            closeModal();
        },
    });
    const deleteMutation = useMutation({
        mutationFn: adminService.deleteStudent,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-students'] });
            queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
        },
    });
    const filtered = useMemo(() => {
        const term = search.toLowerCase();
        return students.filter((student) => {
            const matchesSearch = `${student.firstName} ${student.lastName}`.toLowerCase().includes(term)
                || student.rollNumber.toLowerCase().includes(term);
            const matchesClass = !classFilter || student.classId === classFilter;
            return matchesSearch && matchesClass;
        });
    }, [students, search, classFilter]);
    const closeModal = () => {
        setIsModalOpen(false);
        setEditingStudent(null);
        setFormData({ firstName: '', lastName: '', classId: '', rollNumber: '' });
    };
    const openCreateModal = () => {
        setEditingStudent(null);
        setFormData({ firstName: '', lastName: '', classId: '', rollNumber: '' });
        setIsModalOpen(true);
    };
    const openEditModal = (student) => {
        setEditingStudent(student);
        setFormData({
            firstName: student.firstName,
            lastName: student.lastName,
            classId: student.classId,
            rollNumber: student.rollNumber,
        });
        setIsModalOpen(true);
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.firstName && formData.lastName && formData.classId && formData.rollNumber) {
            if (editingStudent) {
                updateMutation.mutate({ id: editingStudent.id, data: formData });
            }
            else {
                createMutation.mutate(formData);
            }
        }
    };
    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this student?')) {
            deleteMutation.mutate(id);
        }
    };
    const getClassName = (classId) => {
        const classItem = classes.find(c => c.id === classId);
        return classItem?.name || classId;
    };
    return (_jsxs(DashboardShell, { title: "Student Directory", role: "admin", children: [_jsxs(Card, { title: "Students", actions: _jsx(Button, { variant: "primary", onClick: openCreateModal, children: "Add Student" }), children: [_jsxs("div", { className: "mb-4 grid gap-3 md:grid-cols-2", children: [_jsx("input", { type: "search", placeholder: "Search students by name...", className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: search, onChange: (event) => setSearch(event.target.value) }), _jsxs("select", { className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: classFilter, onChange: (e) => setClassFilter(e.target.value), children: [_jsx("option", { value: "", children: "All Classes" }), classes.map((classItem) => (_jsxs("option", { value: classItem.id, children: [classItem.name, " (", classItem.gradeLevel, ")"] }, classItem.id)))] })] }), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-slate-200", children: [_jsx("thead", { className: "bg-slate-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Roll #" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Student" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Class" }), _jsx("th", { className: "px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Actions" })] }) }), _jsxs("tbody", { className: "divide-y divide-slate-200", children: [filtered.map((student) => (_jsxs("tr", { className: "bg-white", children: [_jsx("td", { className: "px-3 py-3 text-sm font-semibold text-slate-900", children: student.rollNumber }), _jsxs("td", { className: "px-3 py-3 text-sm font-medium text-slate-900", children: [student.firstName, " ", student.lastName] }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-600", children: getClassName(student.classId) }), _jsxs("td", { className: "px-3 py-3 text-right text-sm", children: [_jsx("button", { onClick: () => openEditModal(student), className: "text-blue-600 hover:text-blue-800 mr-3", children: "Edit" }), _jsx("button", { onClick: () => handleDelete(student.id), className: "text-rose-600 hover:text-rose-800", children: "Delete" })] })] }, student.id))), !filtered.length && (_jsx("tr", { children: _jsx("td", { colSpan: 4, className: "px-3 py-6 text-center text-sm text-slate-500", children: "No students found." }) }))] })] }) })] }), _jsx(Modal, { isOpen: isModalOpen, onClose: closeModal, title: editingStudent ? 'Edit Student' : 'Add New Student', footer: _jsxs(_Fragment, { children: [_jsx(Button, { variant: "secondary", onClick: closeModal, children: "Cancel" }), _jsx(Button, { variant: "primary", onClick: handleSubmit, disabled: createMutation.isPending || updateMutation.isPending, children: createMutation.isPending || updateMutation.isPending
                                ? 'Saving...'
                                : editingStudent ? 'Update Student' : 'Create Student' })] }), children: _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "First Name" }), _jsx("input", { type: "text", required: true, className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: formData.firstName, onChange: (e) => setFormData({ ...formData, firstName: e.target.value }) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Last Name" }), _jsx("input", { type: "text", required: true, className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: formData.lastName, onChange: (e) => setFormData({ ...formData, lastName: e.target.value }) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Class" }), _jsxs("select", { required: true, className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: formData.classId, onChange: (e) => setFormData({ ...formData, classId: e.target.value }), children: [_jsx("option", { value: "", children: "Select a class" }), classes.map((classItem) => (_jsxs("option", { value: classItem.id, children: [classItem.name, " (", classItem.gradeLevel, ")"] }, classItem.id)))] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Roll Number" }), _jsx("input", { type: "text", required: true, className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: formData.rollNumber, onChange: (e) => setFormData({ ...formData, rollNumber: e.target.value }) })] })] }) })] }));
}
