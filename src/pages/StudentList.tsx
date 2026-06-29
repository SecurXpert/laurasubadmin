import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Pencil, Trash2, Filter, Search, RefreshCw, ChevronDown, Users, UserCheck, TrendingUp, Eye } from "lucide-react";
import { UserPlus } from 'lucide-react';
import { User, Mail, Lock } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

interface Student {
  id: number;
  email: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  rollNumber?: string;
  course_id?: number | null;
  is_admin: boolean;
  mfa_enabled: boolean;
  mfa_verified_at?: string | null;
  mfa_failed_attempts?: number;
  mfa_locked_until?: string | null;
  phone?: string | null;
  address?: string | null;
  bio?: string | null;
  about_me?: string | null;
  expertise?: string | null;
  profile_picture?: string | null;
  linked_picture?: string | null;
  linkedin?: string | null;
  resume_url?: string | null;
  resume_uri?: string | null;
  profile_image?: string | null;
  [key: string]: any;
}

const StudentList = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [studentCount, setStudentCount] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [courseFilter, setCourseFilter] = useState("All Courses");

  const [currentPage, setCurrentPage] = useState(1);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
  });
  const [selectedStudentCourses, setSelectedStudentCourses] = useState<{ studentName: string; courses: string[] } | null>(null);

  const TOKEN_STORAGE_KEY = 'access_token';
  const getToken = () => localStorage.getItem(TOKEN_STORAGE_KEY);

  const API_BASE = 'https://lauratek.in:8000';

  const axiosConfig = () => ({
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${getToken()}`,
      'Content-Type': 'application/json',
    },
  });

  const fetchStudents = async () => {
    const token = getToken();
    if (!token) {
      setError('No authentication token found.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await axios.get<Student[]>(`${API_BASE}/student/students/list`, axiosConfig());
      setStudents(res.data || []);
    } catch (err: any) {
      setError('Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentCount = async () => {
    try {
      const res = await axios.get(`${API_BASE}/student/students/count`, axiosConfig());
      setStudentCount(res.data?.total_students || 0);
    } catch (err) {
      console.error("Failed to load student count", err);
    }
  };

  const handleCreateStudent = async () => {
    try {
      await axios.post(`${API_BASE}/admin/student`, newStudent, axiosConfig());

      toast({
        title: "Created",
        description: "Student created successfully",
        className: "bg-emerald-600 text-white",
        duration: 2000,
      });

      setNewStudent({
        name: '',
        email: '',
        password: '',
        role: 'student',
      });

      setCreateModalOpen(false);
      fetchStudents();
    } catch (err: any) {
      toast({
        title: "Failed",
        description: err.response?.data?.message || "Failed to create student",
        className: "bg-red-600 text-white",
        duration: 2000,
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm(`Delete student #${id}?`)) return;

    try {
      await axios.delete(`${API_BASE}/admin/student/${id}`, axiosConfig());
      toast({
        title: "Deleted",
        description: "Student deleted successfully",
        className: "bg-red-600 text-white",
        duration: 2000,
      });
      fetchStudents();
    } catch (err: any) {
      toast({
        title: "Failed",
        description: err.response?.data?.message || "Failed to delete student",
        className: "bg-red-600 text-white",
        duration: 2000,
      });
    }
  };

  // Edit helper has been moved to a separate page component

  useEffect(() => {
    fetchStudents();
    fetchStudentCount();
  }, []);

  const activeStudentCount = students.filter(s => s.mfa_enabled).length || 0;

  const allUniqueCourses = useMemo(() => {
    const courses = new Set<string>();
    students.forEach(s => {
      if (s.courses && Array.isArray(s.courses)) {
        s.courses.forEach(c => courses.add(c));
      }
    });
    return ["All Courses", ...Array.from(courses)];
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchSearch = !searchTerm ||
        (s.name || s.first_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email?.toLowerCase().includes(searchTerm.toLowerCase());

      let matchStatus = true;
      if (statusFilter === "Active") matchStatus = s.mfa_enabled === true;
      if (statusFilter === "Inactive") matchStatus = s.mfa_enabled === false;

      let matchCourse = true;
      if (courseFilter !== "All Courses") {
        matchCourse = s.courses?.includes(courseFilter) || false;
      }

      return matchSearch && matchStatus && matchCourse;
    });
  }, [students, searchTerm, statusFilter, courseFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filteredStudents]);

  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const currentStudents = filteredStudents.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const renderStatusBadge = (status: boolean | string | null | undefined) => {
    const isEnabled = !!status;
    if (isEnabled) {
      return (
        <span className="inline-block px-3 py-1 bg-[#E6F8ED] text-[#1E854A] text-xs font-semibold rounded-full whitespace-nowrap">
          Enabled
        </span>
      );
    }
    return (
      <span className="inline-block px-3 py-1 bg-[#F1F5F9] text-[#64748B] text-xs font-semibold rounded-full whitespace-nowrap">
        Disabled
      </span>
    );
  };

  const renderLockedUntil = (lockedUntil: string | null | undefined) => {
    if (!lockedUntil) return <span className="text-gray-400 font-semibold">—</span>;
    try {
      const date = new Date(lockedUntil);
      if (!isNaN(date.getTime())) {
        const pad = (num: number) => String(num).padStart(2, '0');
        const formatted = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
        return <span className="text-[#EF4444] font-semibold text-xs whitespace-nowrap">{formatted}</span>;
      }
    } catch (e) {
      // ignore
    }
    return <span className="text-[#EF4444] font-semibold text-xs whitespace-nowrap">{lockedUntil}</span>;
  };

  if (loading) return <div className="p-10 text-center">Loading students...</div>;

  if (error) {
    return (
      <div className="p-10 text-center text-red-600">
        <h3>Error</h3>
        <p>{error}</p>
        <button onClick={fetchStudents} className="mt-3 bg-gray-600 text-white px-4 py-2 rounded">Try Again</button>
      </div>
    );
  }

  return (
    <div className="space-y-6 relative w-full max-w-full overflow-hidden pb-4">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

        {/* LEFT SIDE */}
        <div className="flex items-start gap-3">

          {/* ICON */}


          {/* TEXT */}
          <div>
            <h2 className="text-3xl font-bold text-[#1F2937]">
              Student Records
            </h2>
            <p className="text-md text-gray-500 mt-1">
              View and manage student profile and performance
            </p>
          </div>

        </div>

        {/* RIGHT BUTTON */}
        <button
          onClick={() => navigate('/dashboard/students/add')}
          className="
    flex items-center gap-2
    text-white
    px-5 py-2.5
    rounded-full
    text-sm font-medium
    shadow-sm
    bg-gradient-to-r from-[#615FFF] to-[#AD46FF]
    hover:from-[#514EF0] hover:to-[#9333EA]
    transition-all duration-200
  "
        >
          <Users className="w-[18px] h-[18px]" />
          Add Student
        </button>

      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-8">

        {/* Card 1: Total Students */}
        <div className="bg-gradient-to-tr from-white to-[#EEF2FF]/40 rounded-3xl p-6 shadow-sm border-2 border-slate-100 hover:border-slate-200 transition-colors duration-300 flex flex-col relative overflow-hidden">
          <div className="w-14 h-14 rounded-2xl bg-[#EEF2FF] flex items-center justify-center">
            <Users className="w-6 h-6 text-[#3B82F6] stroke-[2]" />
          </div>
          <div className="mt-5">
            <h3 className="text-[32px] font-bold text-slate-900 leading-none">
              {studentCount.toLocaleString()}
            </h3>
            <p className="text-[15px] font-medium text-slate-500 mt-1">
              Total Students
            </p>
          </div>
          <div className="flex items-center gap-1.5 mt-2">
            <TrendingUp className="w-4 h-4 text-[#3B82F6] stroke-[2.5]" />

          </div>
        </div>

        {/* Card 2: Active Students */}
        <div className="bg-gradient-to-tr from-white to-[#ECFDF5]/40 rounded-3xl p-6 shadow-sm border-2 border-slate-100 hover:border-slate-200 transition-colors duration-300 flex flex-col relative overflow-hidden">
          <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] flex items-center justify-center">
            <UserCheck className="w-6 h-6 text-[#10B981] stroke-[2]" />
          </div>
          <div className="mt-5">
            <h3 className="text-[32px] font-bold text-slate-900 leading-none">
              {activeStudentCount.toLocaleString()}
            </h3>
            <p className="text-[15px] font-medium text-slate-500 mt-1">
              Active Students
            </p>
          </div>
          <div className="flex items-center gap-1.5 mt-2">
            <TrendingUp className="w-4 h-4 text-[#10B981] stroke-[2.5]" />

          </div>
        </div>

      </div>

      {/* Filters & Search UI */}
      <div className="bg-white rounded-[24px] p-5 mb-8 flex flex-col gap-5 shadow-sm border border-slate-200">
        <div className="flex items-center gap-4 pl-1">
          <div className="w-[48px] h-[48px] rounded-[14px] bg-[#5B4AE0] text-white flex items-center justify-center shadow-sm">
            <Filter className="w-5 h-5 stroke-[2]" />
          </div>
          <div className="flex flex-col">
            <h3 className="font-[600] text-slate-800 text-[15px] leading-tight mb-0.5">Filters & Search</h3>
            <p className="text-[12px] text-[#94A3B8] font-medium">Find & filter student</p>
          </div>
        </div>

        <div className="flex-1 flex flex-col sm:flex-row items-center gap-3 md:gap-4 w-full">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8] stroke-[2]" />
            <input
              type="text"
              placeholder="Search quizzes by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl text-[14px] text-slate-700 placeholder-[#94A3B8] font-medium focus:outline-none focus:ring-2 focus:ring-[#5B4AE0] transition-colors"
            />
          </div>
          <div className="flex w-full sm:w-auto gap-3 md:gap-4">
            <div className="relative flex-1 sm:flex-none">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl text-[14px] text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-[#5B4AE0] transition-colors cursor-pointer appearance-none pr-10"
              >
                <option>All Status</option>
                <option>Active</option>
                <option>Inactive</option>
              </select>
              <ChevronDown className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-[#94A3B8] pointer-events-none" />
            </div>
            <div className="relative flex-1 sm:flex-none">
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl text-[14px] text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-[#5B4AE0] transition-colors cursor-pointer appearance-none pr-10"
              >
                {allUniqueCourses.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-[#94A3B8] pointer-events-none" />
            </div>
            <button
              onClick={() => { setSearchTerm(''); setStatusFilter('All Status'); setCourseFilter('All Courses'); }}
              className="px-5 py-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl text-[14px] text-[#64748B] font-medium hover:bg-[#F1F5F9] flex items-center justify-center gap-2 transition-colors shrink-0"
            >
              <RefreshCw className="w-[16px] h-[16px] text-[#94A3B8] stroke-[2]" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {createModalOpen && (
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 w-full">

          {/* Header */}
          <div>
            <h2 className="text-2xl font-bold text-[#1F2937]">
              Personal information
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Basic student details
            </p>
          </div>

          {/* Form */}
          <div className="grid grid-cols-2 gap-5 mt-6">

            {/* Name */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  placeholder="Enter your name"
                  value={newStudent.name}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, name: e.target.value })
                  }
                  className="w-full pl-10 pr-3 py-3 bg-gray-100 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={newStudent.email}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, email: e.target.value })
                  }
                  className="w-full pl-10 pr-3 py-3 bg-gray-100 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1 col-span-2">
              <label className="text-sm font-medium text-gray-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={newStudent.password}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, password: e.target.value })
                  }
                  className="w-full pl-10 pr-3 py-3 bg-gray-100 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 outline-none"
                />
              </div>
            </div>

          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => setCreateModalOpen(false)}
              className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              onClick={handleCreateStudent}
              className="px-6 py-2.5 rounded-lg text-white shadow-sm 
             bg-gradient-to-r from-[#615FFF] to-[#AD46FF]
             hover:from-[#514EF0] hover:to-[#9333EA]
             transition"
            >
              Create Student
            </button>
          </div>
        </div>
      )}
      {students.length === 0 ? (
        <p className="text-center text-gray-500">No students found.</p>
      ) : (
        <div className="mt-6 bg-white border border-gray-100 rounded-[24px] overflow-hidden shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05)] mb-10">
          <div className="px-6 py-5 border-b border-gray-100 bg-white">
            <h3 className="text-[18px] font-bold text-[#1F2937]">All Students</h3>
          </div>
          <div className="overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <table className="w-full text-sm border-collapse min-w-[1000px]">

              {/* Header */}
              <thead style={{ background: 'linear-gradient(90deg, #7B2FF7 0%, #752EF4 7.69%, #6F2EF1 15.38%, #692DEE 23.08%, #642CEB 30.77%, #5E2BE8 38.46%, #582AE5 46.15%, #5229E2 53.85%, #4C27E0 61.54%, #4626DD 69.23%, #3F25DA 76.92%, #3923D7 84.62%, #3221D4 92.31%, #2B1FD1 100%)' }}>
                <tr className="border-t-2 border-b-2 border-gray-100">
                  <th className="px-6 py-4 text-left align-middle text-[14px] font-bold text-white tracking-wider uppercase whitespace-nowrap">NAME</th>
                  <th className="px-6 py-4 text-left align-middle text-[14px] font-bold text-white tracking-wider uppercase whitespace-nowrap">EMAIL</th>
                  <th className="px-6 py-4 text-left align-middle text-[14px] font-bold text-white tracking-wider uppercase whitespace-nowrap">PHONE</th>
                  <th className="px-6 py-4 text-left align-middle text-[14px] font-bold text-white tracking-wider uppercase whitespace-nowrap">DOB</th>
                  <th className="px-6 py-4 text-left align-middle text-[14px] font-bold text-white tracking-wider uppercase whitespace-nowrap">GENDER</th>
                  <th className="px-6 py-4 text-left align-middle text-[14px] font-bold text-white tracking-wider uppercase whitespace-nowrap">COURSES</th>
                  <th className="px-6 py-4 text-left align-middle text-[14px] font-bold text-white tracking-wider uppercase whitespace-nowrap">MFA</th>
                  <th className="px-6 py-4 text-left align-middle text-[14px] font-bold text-white tracking-wider uppercase whitespace-nowrap">MFA VERIFIED</th>
                  <th className="px-6 py-4 text-left align-middle text-[14px] font-bold text-white tracking-wider uppercase whitespace-nowrap">FAILED ATTEMPTS</th>
                  <th className="px-6 py-4 text-left align-middle text-[14px] font-bold text-white tracking-wider uppercase whitespace-nowrap">LOCKED UNTIL</th>
                  <th className="px-6 py-4 text-center align-middle text-[14px] font-bold text-white tracking-wider uppercase whitespace-nowrap">ACTIONS</th>
                </tr>
              </thead>

              {/* Body */}
              <tbody className="divide-y-2 divide-gray-100">
                {currentStudents.map((s) => (
                  <tr key={s.id} className="odd:bg-white even:bg-slate-50 hover:bg-slate-100/50 transition-colors">

                    <td className="px-6 py-5 text-left align-middle text-[16px] text-[#1F2937] font-semibold whitespace-nowrap">
                      {s.name || [s.first_name, s.last_name].filter(Boolean).join(' ') || '-'}
                    </td>
                    <td className="px-6 py-5 text-left align-middle text-[16px] text-[#6B7280] font-medium">{s.email || '-'}</td>
                    <td className="px-6 py-5 text-left align-middle text-[16px] text-[#6B7280] font-medium whitespace-nowrap">{s.phone || '-'}</td>
                    <td className="px-6 py-5 text-left align-middle text-[16px] text-[#6B7280] font-medium whitespace-nowrap">{s.dob || '-'}</td>
                    <td className="px-6 py-5 text-left align-middle text-[16px] text-[#6B7280] font-medium">{s.gender || '-'}</td>

                    {/* Courses array */}
                    <td className="px-6 py-5 text-left align-middle">
                      {s.courses && s.courses.length > 0 ? (
                        <div className="flex flex-row gap-1.5 justify-start items-center whitespace-nowrap">
                          {s.courses.slice(0, 2).map((course: string, idx: number) => (
                            <span key={idx} className="inline-flex items-center px-[12px] py-[5px] bg-[#ede9fe] text-[#7c3aed] text-[16px] font-semibold rounded-full">
                              {course}
                            </span>
                          ))}
                          {s.courses.length > 2 && (
                            <button
                              onClick={() => setSelectedStudentCourses({
                                studentName: s.name || s.email,
                                courses: s.courses
                              })}
                              className="text-[16px] text-[#5D3EFC] hover:underline font-bold ml-2"
                            >
                              + {s.courses.length - 2} more
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400 text-[16px]">—</span>
                      )}
                    </td>

                    <td className="px-6 py-5 text-left align-middle">
                      {renderStatusBadge(s.mfa_enabled)}
                    </td>

                    <td className="px-6 py-5 text-left align-middle">
                      {renderStatusBadge(s.mfa_verified_at)}
                    </td>

                    <td className="px-6 py-5 text-left align-middle text-[16px] font-semibold text-[#1F2937]">
                      {s.mfa_failed_attempts ?? 0}
                    </td>

                    <td className="px-6 py-5 text-left align-middle">
                      {renderLockedUntil(s.mfa_locked_until)}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-5 text-center align-middle">
                      <div className="flex gap-2 justify-center items-center">
                        <button
                          onClick={() => navigate(`/dashboard/students/view-streak/${s.id}`, { state: { student: s } })}
                          className="flex items-center gap-1.5 bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 shadow-sm"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </button>

                        <button
                          onClick={() => navigate(`/dashboard/students/edit/${s.id}`)}
                          className="flex items-center gap-1.5 bg-[#3B82F6] hover:bg-[#2563EB] text-white px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 shadow-sm"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(s.id)}
                          className="flex items-center gap-1.5 bg-[#EF4444] hover:bg-[#DC2626] text-white px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 shadow-sm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>

          {/* Pagination Controls */}
          {filteredStudents.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-gray-100 bg-white gap-4">
              <div className="text-[14px] text-gray-500 font-medium">
                Showing <span className="font-bold text-gray-900">{Math.min((currentPage - 1) * itemsPerPage + 1, filteredStudents.length)}</span> to <span className="font-bold text-gray-900">{Math.min(currentPage * itemsPerPage, filteredStudents.length)}</span> of <span className="font-bold text-gray-900">{filteredStudents.length}</span> students
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-200 rounded-xl text-[14px] font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <div className="flex items-center gap-1 px-2">
                  <span className="text-[14px] font-bold text-gray-700">{currentPage}</span>
                  <span className="text-[14px] font-medium text-gray-500">/ {totalPages || 1}</span>
                </div>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages || totalPages === 0}
                  className="px-4 py-2 border border-gray-200 rounded-xl text-[14px] font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Edit modal replaced by dedicated edit route page */}

      {/* Popup modal for showing all assigned courses */}
      {selectedStudentCourses && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl relative animate-in fade-in zoom-in duration-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-2">
              Assigned Courses
            </h3>
            <p className="text-sm text-gray-500 mb-3 font-medium">
              Student: <span className="text-gray-800 font-semibold">{selectedStudentCourses.studentName}</span>
            </p>
            <div className="flex flex-wrap gap-2 max-h-[50vh] overflow-y-auto py-2">
              {selectedStudentCourses.courses.map((course, idx) => (
                <span
                  key={idx}
                  className="inline-block px-3.5 py-1.5 bg-[#EEF2FF] text-[#6366F1] text-xs font-semibold rounded-full"
                >
                  {course}
                </span>
              ))}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedStudentCourses(null)}
                className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-sm transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default StudentList;
