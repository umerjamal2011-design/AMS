import { api } from './api';
export const adminService = {
    async fetchOverview() {
        console.log('Fetching admin overview...');
        try {
            const { data } = await api.get('/admin/overview');
            console.log('Admin overview received:', data);
            return data;
        }
        catch (error) {
            console.error('Error fetching admin overview:', error);
            throw error;
        }
    },
    async listClasses() {
        const { data } = await api.get('/admin/classes');
        return data;
    },
    async listStudents() {
        const { data } = await api.get('/admin/students');
        return data;
    },
    async listTeachers() {
        const { data } = await api.get('/admin/teachers');
        return data;
    },
    async createClass(payload) {
        const { data } = await api.post('/admin/classes', payload);
        return data;
    },
    async updateClass(classId, payload) {
        const { data } = await api.put(`/admin/classes/${classId}`, payload);
        return data;
    },
    async deleteClass(classId) {
        await api.delete(`/admin/classes/${classId}`);
    },
    async createStudent(payload) {
        const { data } = await api.post('/admin/students', payload);
        return data;
    },
    async updateStudent(studentId, payload) {
        const { data } = await api.put(`/admin/students/${studentId}`, payload);
        return data;
    },
    async createTeacher(payload) {
        const { data } = await api.post('/admin/teachers', payload);
        return data;
    },
    async updateTeacher(teacherId, payload) {
        const { data } = await api.put(`/admin/teachers/${teacherId}`, payload);
        return data;
    },
    async deleteStudent(id) {
        await api.delete(`/admin/students/${id}`);
    },
    async upsertStudent(payload) {
        const { data } = await api.post('/admin/students', payload);
        return data;
    },
    async removeStudent(id) {
        await api.delete(`/admin/students/${id}`);
    },
    async getAttendanceForClass(classId, params) {
        const { data } = await api.get(`/admin/classes/${classId}/attendance`, {
            params,
        });
        return data;
    },
    async getAttendanceSummary(classId, params) {
        const { data } = await api.get(`/admin/classes/${classId}/attendance-summary`, { params });
        return data;
    },
    async getTeacherDetail(teacherId, params) {
        const { data } = await api.get(`/admin/teachers/${teacherId}/detail`, { params });
        return data;
    },
    async getSchoolAttendanceSummary(params) {
        const { data } = await api.get('/admin/school/attendance-summary', { params });
        return data;
    },
    async getStudentDailyAttendance(params) {
        const { data } = await api.get('/admin/students/daily-attendance', { params });
        return data;
    },
};
