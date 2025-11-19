import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card } from '@/components/ui/Card';
import { teacherService, } from '@/services/teacher';
export default function TeacherHistoryPage() {
    const [selectedDate, setSelectedDate] = useState(null);
    const { data: history, isLoading } = useQuery({
        queryKey: ['teacher-history'],
        queryFn: () => teacherService.getHistory({}),
    });
    useEffect(() => {
        if (history?.summaries.length && !selectedDate) {
            setSelectedDate(history.summaries[0]?.date ?? null);
        }
    }, [history, selectedDate]);
    const { data: details, isLoading: isDetailsLoading } = useQuery({
        queryKey: ['teacher-history-details', selectedDate],
        queryFn: () => teacherService.getAttendanceDetails(selectedDate ?? ''),
        enabled: Boolean(selectedDate),
    });
    const aggregate = useMemo(() => {
        if (!details?.length) {
            return null;
        }
        return details.reduce((acc, klass) => {
            for (const submission of klass.submissions) {
                acc[submission.status] += 1;
            }
            acc.total += klass.submissions.length;
            return acc;
        }, {
            present: 0,
            absent: 0,
            late: 0,
            leave: 0,
            total: 0,
        });
    }, [details]);
    const formatStatus = (status) => {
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
                return status;
        }
    };
    return (_jsxs(DashboardShell, { title: "Attendance History", role: "teacher", children: [_jsxs(Card, { title: "Recent Attendance", children: [isLoading && _jsx("p", { className: "mb-4 text-sm text-slate-500", children: "Loading history\u2026" }), history && (_jsxs("div", { className: "mb-4 flex flex-wrap gap-4 text-sm", children: [_jsxs("div", { className: "rounded-lg bg-slate-50 p-3", children: [_jsx("p", { className: "text-xs uppercase tracking-wide text-slate-500", children: "Period" }), _jsxs("p", { className: "text-slate-700", children: [history.range.startDate, " \u2013 ", history.range.endDate] })] }), _jsxs("div", { className: "rounded-lg bg-slate-50 p-3", children: [_jsx("p", { className: "text-xs uppercase tracking-wide text-slate-500", children: "Total Present" }), _jsx("p", { className: "text-lg font-semibold text-slate-900", children: history.totals.present })] }), _jsxs("div", { className: "rounded-lg bg-slate-50 p-3", children: [_jsx("p", { className: "text-xs uppercase tracking-wide text-slate-500", children: "Total Absent" }), _jsx("p", { className: "text-lg font-semibold text-slate-900", children: history.totals.absent })] })] })), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-slate-200", children: [_jsx("thead", { className: "bg-slate-50", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Date" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Present" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Absent" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Late" }), _jsx("th", { className: "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500", children: "Leave" })] }) }), _jsxs("tbody", { className: "divide-y divide-slate-200", children: [history?.summaries.map((entry) => (_jsxs("tr", { onClick: () => setSelectedDate(entry.date), className: `cursor-pointer bg-white transition hover:bg-slate-50 ${selectedDate === entry.date ? 'bg-brand/10' : ''}`, children: [_jsx("td", { className: "px-3 py-3 text-sm font-medium text-slate-900", children: entry.date }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-600", children: entry.present }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-600", children: entry.absent }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-600", children: entry.late }), _jsx("td", { className: "px-3 py-3 text-sm text-slate-600", children: entry.leave })] }, entry.date))), !history?.summaries.length && !isLoading && (_jsx("tr", { children: _jsx("td", { colSpan: 5, className: "px-3 py-6 text-center text-sm text-slate-500", children: "No attendance records yet." }) }))] })] }) })] }), _jsxs(Card, { title: "Daily Attendance Overview", children: [!selectedDate && _jsx("p", { className: "text-sm text-slate-500", children: "Select a date to view details." }), selectedDate && (_jsxs("div", { className: "space-y-6", children: [_jsxs("header", { className: "flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs uppercase tracking-wide text-slate-500", children: "Selected Date" }), _jsx("h3", { className: "text-lg font-semibold text-slate-900", children: format(parseISO(selectedDate), 'PPPP') })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-sm text-slate-700 sm:grid-cols-5", children: [_jsxs("div", { className: "rounded-lg bg-slate-50 px-3 py-2", children: [_jsx("p", { className: "text-xs uppercase text-slate-500", children: "Present" }), _jsx("p", { className: "text-lg font-semibold", children: aggregate?.present ?? 0 })] }), _jsxs("div", { className: "rounded-lg bg-slate-50 px-3 py-2", children: [_jsx("p", { className: "text-xs uppercase text-slate-500", children: "Absent" }), _jsx("p", { className: "text-lg font-semibold", children: aggregate?.absent ?? 0 })] }), _jsxs("div", { className: "rounded-lg bg-slate-50 px-3 py-2", children: [_jsx("p", { className: "text-xs uppercase text-slate-500", children: "Late" }), _jsx("p", { className: "text-lg font-semibold", children: aggregate?.late ?? 0 })] }), _jsxs("div", { className: "rounded-lg bg-slate-50 px-3 py-2", children: [_jsx("p", { className: "text-xs uppercase text-slate-500", children: "Leave" }), _jsx("p", { className: "text-lg font-semibold", children: aggregate?.leave ?? 0 })] }), _jsxs("div", { className: "rounded-lg bg-slate-50 px-3 py-2", children: [_jsx("p", { className: "text-xs uppercase text-slate-500", children: "Total" }), _jsx("p", { className: "text-lg font-semibold", children: aggregate?.total ?? 0 })] })] })] }), isDetailsLoading && _jsx("p", { className: "text-sm text-slate-500", children: "Loading attendance details\u2026" }), !isDetailsLoading && (!details || details.length === 0) && (_jsx("p", { className: "text-sm text-slate-500", children: "No attendance records found for this date." })), details?.map((klass) => (_jsxs("div", { className: "rounded-lg border border-slate-200", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-semibold text-slate-900", children: klass.className }), _jsxs("p", { className: "text-xs uppercase tracking-wide text-slate-500", children: [klass.submissions.length, " students"] })] }), _jsx("span", { className: `rounded-full px-3 py-1 text-xs font-medium ${klass.editable ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`, children: klass.editable ? 'Editable' : 'Locked' })] }), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "min-w-full divide-y divide-slate-200 text-sm", children: [_jsx("thead", { className: "bg-white", children: _jsxs("tr", { children: [_jsx("th", { className: "px-3 py-2 text-left font-semibold text-slate-600", children: "Roll #" }), _jsx("th", { className: "px-3 py-2 text-left font-semibold text-slate-600", children: "Student" }), _jsx("th", { className: "px-3 py-2 text-left font-semibold text-slate-600", children: "Status" })] }) }), _jsx("tbody", { className: "divide-y divide-slate-200", children: klass.submissions.map((submission) => (_jsxs("tr", { className: "bg-white", children: [_jsx("td", { className: "px-3 py-2 font-medium text-slate-900", children: submission.rollNumber }), _jsx("td", { className: "px-3 py-2 text-slate-700", children: submission.studentName }), _jsx("td", { className: "px-3 py-2 font-medium text-slate-900", children: formatStatus(submission.status) })] }, submission.studentId))) })] }) })] }, klass.classId)))] }))] })] }));
}
