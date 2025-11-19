import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { teacherService } from '@/services/teacher';
const attendanceOptions = [
    { label: 'Present', value: 'present' },
    { label: 'Absent', value: 'absent' },
    { label: 'Late', value: 'late' },
    { label: 'On Leave', value: 'leave' },
];
const statusColors = {
    present: 'bg-emerald-100 text-emerald-700',
    absent: 'bg-rose-100 text-rose-700',
    late: 'bg-amber-100 text-amber-700',
    leave: 'bg-slate-200 text-slate-700',
};
const getInitialDraft = (submissions) => {
    return submissions.reduce((acc, submission) => {
        acc[submission.studentId] = submission.status;
        return acc;
    }, {});
};
const buildPayload = (submissions, draft) => submissions.map((submission) => ({
    studentId: submission.studentId,
    status: draft[submission.studentId] ?? submission.status,
}));
export default function TeacherDashboardPage() {
    const queryClient = useQueryClient();
    const [draft, setDraft] = useState({});
    const [statusMessage, setStatusMessage] = useState(null);
    const { data: dashboard, isLoading, isError, error, } = useQuery({
        queryKey: ['teacher-dashboard'],
        queryFn: teacherService.getDashboard,
    });
    const submissions = dashboard?.submissions ?? [];
    useEffect(() => {
        if (dashboard) {
            setDraft(getInitialDraft(dashboard.submissions));
        }
    }, [dashboard]);
    const saveDraftMutation = useMutation({
        mutationFn: async (payload) => {
            if (!dashboard?.classId)
                return;
            await teacherService.saveDraft(dashboard.classId, payload);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['teacher-dashboard'] });
            setStatusMessage('Draft saved');
        },
    });
    const submitMutation = useMutation({
        mutationFn: async (payload) => {
            if (!dashboard?.classId)
                return;
            await teacherService.submitAttendance(dashboard.classId, payload);
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ['teacher-dashboard'] });
            setStatusMessage('Attendance submitted');
        },
    });
    const hasChanges = useMemo(() => {
        if (!dashboard)
            return false;
        return dashboard.submissions.some((submission) => {
            const selected = draft[submission.studentId];
            return selected && selected !== submission.status;
        });
    }, [dashboard, draft]);
    const totalSelections = useMemo(() => {
        if (!dashboard) {
            return { present: 0, absent: 0, late: 0, leave: 0 };
        }
        return dashboard.submissions.reduce((acc, submission) => {
            const value = draft[submission.studentId] ?? submission.status;
            acc[value] += 1;
            return acc;
        }, { present: 0, absent: 0, late: 0, leave: 0 });
    }, [dashboard, draft]);
    const handleSetStatus = (studentId, status) => {
        setDraft((prev) => ({ ...prev, [studentId]: status }));
    };
    const handleMarkAll = (status) => {
        if (!dashboard)
            return;
        setDraft(dashboard.submissions.reduce((acc, submission) => {
            acc[submission.studentId] = status;
            return acc;
        }, {}));
    };
    const handleReset = () => {
        if (!dashboard)
            return;
        setDraft(getInitialDraft(dashboard.submissions));
    };
    const handleSaveDraft = async () => {
        if (!dashboard?.classId)
            return;
        const payload = buildPayload(submissions, draft);
        await saveDraftMutation.mutateAsync(payload);
    };
    const handleSubmit = async () => {
        if (!dashboard?.classId)
            return;
        const payload = buildPayload(submissions, draft);
        await submitMutation.mutateAsync(payload);
    };
    useEffect(() => {
        if (!statusMessage)
            return undefined;
        const timer = window.setTimeout(() => setStatusMessage(null), 4000);
        return () => {
            window.clearTimeout(timer);
        };
    }, [statusMessage]);
    if (isLoading) {
        return (_jsx(DashboardShell, { title: "Daily Attendance", role: "teacher", children: _jsx(Card, { children: _jsx("p", { className: "text-sm text-slate-500", children: "Loading dashboard\u2026" }) }) }));
    }
    if (isError) {
        return (_jsx(DashboardShell, { title: "Daily Attendance", role: "teacher", children: _jsx(Card, { children: _jsxs("p", { className: "text-sm text-rose-500", children: ["Failed to load dashboard: ", error.message] }) }) }));
    }
    return (_jsx(DashboardShell, { title: "Daily Attendance", role: "teacher", children: _jsxs("div", { className: "grid gap-6 lg:grid-cols-3", children: [_jsx(Card, { title: "Class Snapshot", className: "lg:col-span-1", children: _jsxs("div", { className: "space-y-4 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-slate-500", children: "Class" }), _jsx("p", { className: "text-lg font-semibold text-slate-900", children: dashboard?.className ?? '—' })] }), _jsxs("div", { children: [_jsx("p", { className: "text-slate-500", children: "Date" }), _jsx("p", { className: "text-lg font-semibold text-slate-900", children: dashboard?.date ?? '—' })] }), dashboard?.quickActions.lastSubmittedAt && (_jsxs("div", { children: [_jsx("p", { className: "text-slate-500", children: "Last submitted" }), _jsx("p", { className: "text-sm text-slate-800", children: new Date(dashboard.quickActions.lastSubmittedAt).toLocaleString() })] })), _jsx("div", { className: "grid grid-cols-2 gap-3", children: attendanceOptions.map((option) => (_jsxs("div", { className: "rounded-lg bg-slate-50 p-3", children: [_jsx("p", { className: "text-xs uppercase tracking-wide text-slate-500", children: option.label }), _jsx("p", { className: "text-xl font-semibold text-slate-900", children: totalSelections[option.value] })] }, option.value))) })] }) }), _jsxs(Card, { title: "Mark Attendance", className: "lg:col-span-2", actions: _jsxs("div", { className: "flex flex-wrap gap-2", children: [_jsx(Button, { variant: "ghost", onClick: () => handleMarkAll('present'), disabled: !submissions.length, children: "Mark All Present" }), _jsx(Button, { variant: "ghost", onClick: handleReset, disabled: !submissions.length || !hasChanges, children: "Reset Changes" }), _jsx(Button, { variant: "secondary", onClick: handleSaveDraft, disabled: !dashboard?.classId || saveDraftMutation.isPending, children: saveDraftMutation.isPending ? 'Saving…' : 'Save Draft' }), _jsx(Button, { onClick: handleSubmit, disabled: !dashboard?.classId || submitMutation.isPending, children: submitMutation.isPending ? 'Submitting…' : 'Submit Attendance' })] }), children: [statusMessage && (_jsx("p", { className: "mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700", children: statusMessage })), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-slate-200", children: [_jsx("thead", { className: "bg-slate-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Roll #" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Student" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Current Status" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Last Update" }), _jsx("th", { className: "px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Actions" })] }) }), _jsxs("tbody", { className: "divide-y divide-slate-200", children: [submissions.map((submission) => {
                                                const selectedStatus = draft[submission.studentId] ?? submission.status;
                                                return (_jsxs("tr", { className: "bg-white", children: [_jsx("td", { className: "px-3 py-3 text-sm font-semibold text-slate-900", children: submission.rollNumber }), _jsx("td", { className: "px-3 py-3 text-sm font-semibold text-slate-900", children: _jsxs("div", { className: "flex flex-col", children: [_jsx("span", { children: submission.studentName }), _jsxs("span", { className: "text-xs font-normal text-slate-500", children: ["ID: ", submission.studentId] })] }) }), _jsxs("td", { className: "px-3 py-3 text-sm text-slate-600", children: [_jsx("span", { className: clsx('inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold', statusColors[selectedStatus]), children: selectedStatus.charAt(0).toUpperCase() + selectedStatus.slice(1) }), _jsx("div", { className: "mt-1 text-xs text-slate-500", children: submission.hasRecord ? 'Submitted' : submission.isDraft ? 'Draft saved' : 'Not yet marked' })] }), _jsx("td", { className: "px-3 py-3 text-xs text-slate-500", children: submission.lastUpdated ? new Date(submission.lastUpdated).toLocaleString() : '—' }), _jsx("td", { className: "px-3 py-3", children: _jsx("div", { className: "flex justify-end gap-2", children: attendanceOptions.map((option) => (_jsx(Button, { variant: selectedStatus === option.value ? 'primary' : 'ghost', onClick: () => handleSetStatus(submission.studentId, option.value), children: option.label }, option.value))) }) })] }, submission.studentId));
                                            }), !submissions.length && (_jsx("tr", { children: _jsx("td", { colSpan: 5, className: "px-3 py-6 text-center text-sm text-slate-500", children: "No students assigned to this class yet." }) }))] })] }) })] }), _jsxs("div", { className: "lg:col-span-3 grid gap-6 md:grid-cols-2", children: [_jsx(Card, { title: "Quick Actions", children: _jsxs("div", { className: "grid gap-4 text-sm", children: [_jsx("div", { className: "flex items-center justify-between rounded-lg bg-slate-50 p-3", children: _jsxs("div", { children: [_jsx("p", { className: "text-xs uppercase tracking-wide text-slate-500", children: "Pending Students" }), _jsx("p", { className: "text-lg font-semibold text-slate-900", children: dashboard?.quickActions.pendingStudents ?? 0 })] }) }), _jsx("div", { className: "flex items-center justify-between rounded-lg bg-slate-50 p-3", children: _jsxs("div", { children: [_jsx("p", { className: "text-xs uppercase tracking-wide text-slate-500", children: "Draft Entries" }), _jsx("p", { className: "text-lg font-semibold text-slate-900", children: dashboard?.quickActions.draftCount ?? 0 })] }) }), _jsx("div", { className: "flex items-center justify-between rounded-lg bg-slate-50 p-3", children: _jsxs("div", { children: [_jsx("p", { className: "text-xs uppercase tracking-wide text-slate-500", children: "Next Class" }), _jsx("p", { className: "text-sm text-slate-700", children: dashboard?.quickActions.nextClass ?? '—' })] }) })] }) }), _jsx(Card, { title: "Notifications", children: _jsx("div", { className: "space-y-3 text-sm", children: dashboard?.notifications.length ? (dashboard.notifications.map((notification) => (_jsxs("div", { className: "rounded-lg border border-slate-200 p-3", children: [_jsxs("div", { className: "flex items-center justify-between text-xs uppercase tracking-wide", children: [_jsx("span", { className: notification.type === 'warning' ? 'text-amber-600' : 'text-slate-500', children: notification.type === 'warning' ? 'Action Needed' : 'Reminder' }), _jsx("span", { className: "text-slate-400", children: notification.date })] }), _jsx("p", { className: "mt-2 text-slate-700", children: notification.message })] }, notification.id)))) : (_jsx("p", { className: "text-sm text-slate-500", children: "No notifications right now." })) }) })] })] }) }));
}
