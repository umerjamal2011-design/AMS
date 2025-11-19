import { api } from './api';
export const teacherService = {
    async getDashboard() {
        const { data } = await api.get('/teacher/dashboard');
        return data;
    },
    async saveDraft(classId, submissions) {
        await api.post('/teacher/attendance/draft', {
            classId,
            submissions,
        });
    },
    async listStudents(classId, params) {
        const { data } = await api.get(`/teacher/classes/${classId}/students`, {
            params,
        });
        return data;
    },
    async submitAttendance(classId, submissions) {
        await api.post('/teacher/attendance/submit', {
            classId,
            submissions,
        });
    },
    async getHistory(params) {
        const { data } = await api.get('/teacher/attendance/history', {
            params,
        });
        return data;
    },
    async getNotifications() {
        const { data } = await api.get('/teacher/notifications');
        return data;
    },
    async getProfile() {
        const { data } = await api.get('/teacher/profile');
        return data;
    },
    async getStudentMonthlyAttendance(studentId, params) {
        const { data } = await api.get(`/teacher/students/${studentId}/monthly`, {
            params,
        });
        return data;
    },
    async getAttendanceDetails(date) {
        const { data } = await api.get('/teacher/attendance/details', {
            params: { date },
        });
        return data;
    },
};
