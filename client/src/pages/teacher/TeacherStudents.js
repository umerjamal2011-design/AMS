import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card } from '@/components/ui/Card';
import { teacherService } from '@/services/teacher';
import { useAuth } from '@/hooks/useAuth';
export default function TeacherStudentsPage() {
    const { user } = useAuth();
    const [search, setSearch] = useState('');
    const assignedClassId = user?.assignedClassIds?.[0];
    const [selectedStudentId, setSelectedStudentId] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(() => format(new Date(), 'yyyy-MM'));
    const monthParts = selectedMonth.split('-');
    const monthValue = Number.parseInt(monthParts[1] ?? '', 10);
    const yearValue = Number.parseInt(monthParts[0] ?? '', 10);
    const { data: students = [] } = useQuery({
        queryKey: ['teacher-students', assignedClassId, monthValue, yearValue],
        queryFn: () => teacherService.listStudents(assignedClassId ?? '', {
            month: Number.isFinite(monthValue) ? monthValue : undefined,
            year: Number.isFinite(yearValue) ? yearValue : undefined,
        }),
        enabled: Boolean(assignedClassId),
    });
    useEffect(() => {
        if (!students.length) {
            setSelectedStudentId(null);
            return;
        }
        if (!selectedStudentId || !students.some((student) => student.id === selectedStudentId)) {
            setSelectedStudentId(students[0]?.id ?? null);
        }
    }, [students, selectedStudentId]);
    const { data: monthlyAttendance } = useQuery({
        queryKey: ['teacher-student-monthly', selectedStudentId, monthValue, yearValue],
        queryFn: () => selectedStudentId
            ? teacherService.getStudentMonthlyAttendance(selectedStudentId, {
                month: Number.isFinite(monthValue) ? monthValue : undefined,
                year: Number.isFinite(yearValue) ? yearValue : undefined,
            })
            : Promise.resolve(undefined),
        enabled: Boolean(selectedStudentId),
    });
    const filtered = useMemo(() => {
        const term = search.toLowerCase();
        return students.filter((student) => `${student.firstName} ${student.lastName}`.toLowerCase().includes(term)
            || student.rollNumber.toLowerCase().includes(term));
    }, [students, search]);
    const getStatusLabel = (status) => {
        switch (status) {
            case 'present':
                return 'Present';
            case 'absent':
                return 'Absent';
            case 'late':
                return 'Late';
            case 'leave':
                return 'Leave';
            default:
                return '—';
        }
    };
    return (_jsxs(DashboardShell, { title: "Students", role: "teacher", children: [_jsxs(Card, { title: "Class Roster", children: [_jsxs("div", { className: "mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between", children: [_jsx("input", { type: "search", placeholder: "Search students", className: "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: search, onChange: (event) => setSearch(event.target.value) }), _jsxs("label", { className: "flex w-full flex-col text-sm text-slate-600 sm:w-auto", children: [_jsx("span", { className: "mb-1 font-medium text-slate-700", children: "Month" }), _jsx("input", { type: "month", className: "rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30", value: selectedMonth, onChange: (event) => setSelectedMonth(event.target.value || format(new Date(), 'yyyy-MM')) })] })] }), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-slate-200", children: [_jsx("thead", { className: "bg-slate-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Roll #" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Name" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Present" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Absent" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Late" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Leave" })] }) }), _jsxs("tbody", { className: "divide-y divide-slate-200", children: [filtered.map((student) => (_jsxs("tr", { className: `cursor-pointer bg-white transition hover:bg-slate-50 ${selectedStudentId === student.id ? 'bg-brand/10' : ''}`, onClick: () => setSelectedStudentId(student.id), children: [_jsx("td", { className: "px-3 py-3 text-sm font-semibold text-slate-900", children: student.rollNumber }), _jsxs("td", { className: "px-3 py-3 text-sm font-medium text-slate-900", children: [student.firstName, " ", student.lastName] }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-700", children: student.monthlySummary?.present ?? 0 }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-700", children: student.monthlySummary?.absent ?? 0 }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-700", children: student.monthlySummary?.late ?? 0 }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-700", children: student.monthlySummary?.leave ?? 0 })] }, student.id))), !filtered.length && (_jsx("tr", { children: _jsx("td", { colSpan: 6, className: "px-3 py-6 text-center text-sm text-slate-500", children: "No students found." }) }))] })] }) })] }), _jsx(Card, { title: "Attendance Details", children: monthlyAttendance ? (_jsxs("div", { className: "space-y-6", children: [_jsxs("header", { className: "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-medium text-slate-500", children: format(parseISO(monthlyAttendance.range.startDate), 'LLLL yyyy') }), _jsxs("h3", { className: "text-lg font-semibold text-slate-900", children: [monthlyAttendance.student.firstName, " ", monthlyAttendance.student.lastName] }), _jsxs("p", { className: "text-xs text-slate-500", children: ["Roll #", monthlyAttendance.student.rollNumber] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-sm text-slate-700 sm:grid-cols-4", children: [_jsxs("div", { className: "rounded-lg bg-slate-50 px-3 py-2", children: [_jsx("p", { className: "text-xs uppercase text-slate-500", children: "Present" }), _jsx("p", { className: "text-lg font-semibold", children: monthlyAttendance.summary.present })] }), _jsxs("div", { className: "rounded-lg bg-slate-50 px-3 py-2", children: [_jsx("p", { className: "text-xs uppercase text-slate-500", children: "Absent" }), _jsx("p", { className: "text-lg font-semibold", children: monthlyAttendance.summary.absent })] }), _jsxs("div", { className: "rounded-lg bg-slate-50 px-3 py-2", children: [_jsx("p", { className: "text-xs uppercase text-slate-500", children: "Late" }), _jsx("p", { className: "text-lg font-semibold", children: monthlyAttendance.summary.late })] }), _jsxs("div", { className: "rounded-lg bg-slate-50 px-3 py-2", children: [_jsx("p", { className: "text-xs uppercase text-slate-500", children: "Leave" }), _jsx("p", { className: "text-lg font-semibold", children: monthlyAttendance.summary.leave })] })] })] }), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-slate-200", children: [_jsx("thead", { className: "bg-slate-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Date" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Status" })] }) }), _jsx("tbody", { className: "divide-y divide-slate-200", children: monthlyAttendance.days.map((day) => (_jsxs("tr", { className: "bg-white", children: [_jsx("td", { className: "px-3 py-2 text-sm text-slate-700", children: format(parseISO(day.date), 'LLL d, yyyy') }), _jsx("td", { className: "px-3 py-2 text-sm font-medium text-slate-900", children: getStatusLabel(day.status) })] }, day.date))) })] }) })] })) : (_jsx("p", { className: "text-sm text-slate-500", children: "Select a student above to see their attendance history for the selected month." })) })] }));
}
