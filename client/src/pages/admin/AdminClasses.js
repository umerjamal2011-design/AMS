import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { adminService } from '@/services/admin';
const GRADE_LEVELS = [
    'Play Group',
    'Nursery',
    'Katchi',
    'KG',
    'Prep',
    'Grade 1',
    'Grade 2',
    'Grade 3',
    'Grade 4',
    'Grade 5',
    'Grade 6',
    'Grade 7',
    'Grade 8',
    'Grade 9',
    'Grade 10',
];
export default function AdminClassesPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingClass, setEditingClass] = useState(null);
    const [formData, setFormData] = useState({ name: '', gradeLevel: '', teacherId: '' });
    const queryClient = useQueryClient();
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
    const { data: classes = [] } = useQuery({
        queryKey: ['admin-classes'],
        queryFn: adminService.listClasses,
    });
    const { data: teachers = [] } = useQuery({
        queryKey: ['admin-teachers'],
        queryFn: adminService.listTeachers,
    });
    const createMutation = useMutation({
        mutationFn: adminService.createClass,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-classes'] });
            queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
            closeModal();
        },
        onError: (error) => {
            alert(resolveErrorMessage(error, 'Unable to create class.'));
        },
    });
    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => adminService.updateClass(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-classes'] });
            queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
            closeModal();
        },
        onError: (error) => {
            alert(resolveErrorMessage(error, 'Unable to update class.'));
        },
    });
    const deleteMutation = useMutation({
        mutationFn: adminService.deleteClass,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-classes'] });
            queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
            queryClient.invalidateQueries({ queryKey: ['admin-students'] });
        },
    });
    const closeModal = () => {
        setIsModalOpen(false);
        setEditingClass(null);
        setFormData({ name: '', gradeLevel: '', teacherId: '' });
    };
    const computeAvailableGrades = (excludeClassId) => {
        const usedGrades = new Set(classes
            .filter((classItem) => classItem.id !== excludeClassId)
            .map((classItem) => classItem.gradeLevel));
        return GRADE_LEVELS.filter((grade) => !usedGrades.has(grade));
    };
    const gradeOptions = useMemo(() => computeAvailableGrades(editingClass?.id), [classes, editingClass]);
    const openCreateModal = () => {
        setEditingClass(null);
        const availableGrades = computeAvailableGrades();
        if (!availableGrades.length) {
            alert('All grade levels already have a class assigned.');
            return;
        }
        const defaultGrade = availableGrades[0];
        setFormData({ name: defaultGrade, gradeLevel: defaultGrade, teacherId: '' });
        setIsModalOpen(true);
    };
    const openEditModal = (classItem) => {
        setEditingClass(classItem);
        setFormData({
            name: classItem.gradeLevel,
            gradeLevel: classItem.gradeLevel,
            teacherId: teachers.find(t => `${t.firstName} ${t.lastName}` === classItem.teacherName)?.id || '',
        });
        setIsModalOpen(true);
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        if (formData.gradeLevel) {
            const payload = {
                name: formData.name,
                gradeLevel: formData.gradeLevel,
                teacherId: formData.teacherId || undefined,
            };
            if (editingClass) {
                updateMutation.mutate({ id: editingClass.id, data: payload });
            }
            else {
                createMutation.mutate(payload);
            }
        }
    };
    const handleDelete = (classId, className) => {
        if (confirm(`Are you sure you want to delete "${className}"? This will also delete all students and attendance records in this class.`)) {
            deleteMutation.mutate(classId);
        }
    };
    const handleGradeChange = (gradeLevel) => {
        setFormData((prev) => ({ ...prev, gradeLevel, name: gradeLevel }));
    };
    return (_jsxs(DashboardShell, { title: "Class Management", role: "admin", children: [_jsx(Card, { title: "Classes", actions: _jsx(Button, { variant: "primary", onClick: openCreateModal, children: "Add Class" }), children: _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-slate-200", children: [_jsx("thead", { className: "bg-slate-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Name" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Grade" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Teacher" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Students" }), _jsx("th", { className: "px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Attendance" }), _jsx("th", { className: "px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Actions" })] }) }), _jsxs("tbody", { className: "divide-y divide-slate-200", children: [classes.map((classItem) => (_jsxs("tr", { className: "bg-white", children: [_jsx("td", { className: "px-3 py-3 text-sm font-medium text-slate-900", children: classItem.name }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-600", children: classItem.gradeLevel }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-600", children: classItem.teacherName ?? 'Unassigned' }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-600", children: classItem.studentCount }), _jsxs("td", { className: "px-3 py-3 text-right text-sm text-slate-600", children: [Math.round(classItem.attendanceRate * 100), "%"] }), _jsxs("td", { className: "px-3 py-3 text-right text-sm", children: [_jsx("button", { onClick: () => openEditModal(classItem), className: "text-blue-600 hover:text-blue-800 mr-3", children: "Edit" }), _jsx("button", { onClick: () => handleDelete(classItem.id, classItem.name), className: "text-rose-600 hover:text-rose-800", children: "Delete" })] })] }, classItem.id))), !classes?.length && (_jsx("tr", { children: _jsx("td", { colSpan: 6, className: "px-3 py-6 text-center text-sm text-slate-500", children: "No classes have been created yet." }) }))] })] }) }) }), _jsx(Modal, { isOpen: isModalOpen, onClose: closeModal, title: editingClass ? 'Edit Class' : 'Add New Class', footer: _jsxs(_Fragment, { children: [_jsx(Button, { variant: "secondary", onClick: closeModal, children: "Cancel" }), _jsx(Button, { variant: "primary", onClick: handleSubmit, disabled: createMutation.isPending || updateMutation.isPending, children: createMutation.isPending || updateMutation.isPending
                                ? 'Saving...'
                                : editingClass ? 'Update Class' : 'Create Class' })] }), children: _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Class Name" }), _jsx("input", { type: "text", required: true, readOnly: true, className: "w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm text-slate-600 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: formData.name })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Grade Level" }), _jsx("select", { required: true, className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: formData.gradeLevel, onChange: (e) => handleGradeChange(e.target.value), children: gradeOptions.map((grade) => (_jsx("option", { value: grade, children: grade }, grade))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-slate-700 mb-1", children: "Teacher" }), _jsxs("select", { className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: formData.teacherId, onChange: (e) => setFormData({ ...formData, teacherId: e.target.value }), children: [_jsx("option", { value: "", children: "Unassigned" }), teachers.map((teacher) => (_jsxs("option", { value: teacher.id, children: [teacher.firstName, " ", teacher.lastName] }, teacher.id)))] })] })] }) })] }));
}
