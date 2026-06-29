import React from 'react';
import { Eye, Users, BookOpen, HelpCircle, DollarSign, TrendingUp, ArrowUpRight, ArrowDownRight, ChevronDown } from "lucide-react";

import { useEffect, useState } from "react";

const getUniqueCourses = (courses?: any[], fallbackCourse?: string): string[] => {
  const seen = new Set<string>();
  const uniqueCourses: string[] = [];

  const processCourse = (c: any) => {
    if (typeof c === 'string') {
      const trimmed = c.trim();
      if (trimmed) {
        // Capitalize words
        const formatted = trimmed
          .split(/\s+/)
          .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(' ');

        const lower = formatted.toLowerCase();
        if (!seen.has(lower)) {
          seen.add(lower);
          uniqueCourses.push(formatted);
        }
      }
    }
  };

  if (courses && Array.isArray(courses)) {
    courses.forEach(processCourse);
  }

  if (uniqueCourses.length === 0 && fallbackCourse) {
    processCourse(fallbackCourse);
  }

  return uniqueCourses;
};

const CoursesList = ({ allCourses }: { allCourses: string[] }) => {
  const [expanded, setExpanded] = useState(false);

  if (allCourses.length === 0) return <span className="text-gray-400 text-xs italic">N/A</span>;

  const visibleCourses = expanded ? allCourses : allCourses.slice(0, 3);
  const extraCount = allCourses.length - 3;

  return (
    <>
      {visibleCourses.map((course, idx) => (
        <span
          key={idx}
          className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100/50 text-sm font-semibold whitespace-nowrap"
        >
          {course}
        </span>
      ))}
      {!expanded && extraCount > 0 && (
        <button
          onClick={(e) => { e.stopPropagation(); setExpanded(true); }}
          className="px-3 py-1.5 rounded-xl bg-slate-50 text-slate-600 border border-slate-200 text-sm font-semibold whitespace-nowrap hover:bg-slate-100 transition-colors focus:outline-none"
        >
          +{extraCount} more
        </button>
      )}
      {expanded && extraCount > 0 && (
        <button
          onClick={(e) => { e.stopPropagation(); setExpanded(false); }}
          className="px-3 py-1.5 rounded-xl bg-slate-50 text-slate-600 border border-slate-200 text-sm font-semibold whitespace-nowrap hover:bg-slate-100 transition-colors focus:outline-none"
        >
          Show less
        </button>
      )}
    </>
  );
};

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://lauratek.in:8000';

const StudentRowItem = ({ s }: { s: any }) => {
  const [progressData, setProgressData] = useState({ progress: 0, score: 0 });

  useEffect(() => {
    const fetchStudentProgress = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const res = await fetch(`${BASE_URL}/student/admin-view/progress?student_id=${s.id}`, {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
            Accept: "application/json",
          },
        });
        if (res.ok) {
          const data = await res.json();
          // Map backend fields dynamically based on common formats
          const progress = data?.progress ?? data?.completion_percentage ?? data?.data?.progress ?? data?.data?.completion_percentage ?? 0;
          const score = data?.score ?? data?.total_score ?? data?.data?.score ?? data?.data?.total_score ?? 0;
          setProgressData({ progress: Math.round(progress), score: Math.round(score) });
        }
      } catch (err) {
        console.error("Failed to fetch student progress", err);
      }
    };
    if (s.id) {
      fetchStudentProgress();
    }
  }, [s.id]);

  const displayProgress = s.progress ?? progressData.progress;
  const displayScore = s.score ?? progressData.score;

  let scoreBg = "bg-blue-50 text-blue-600";
  if (displayScore >= 90) {
    scoreBg = "bg-green-50 text-green-600";
  }

  const initials = s.name ? s.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() : "NA";

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 py-5 px-4 sm:px-6 md:px-8 hover:bg-slate-50/50 transition-colors">
      {/* Left: Avatar + Details */}
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-12 h-12 rounded-full bg-[#4F46E5] shadow-lg shadow-indigo-500/20 text-white flex items-center justify-center font-semibold text-lg shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="font-bold text-gray-900 truncate">{s.name}</p>
          <p className="text-sm text-gray-500 truncate">{s.email}</p>
        </div>
      </div>

      {/* Right: Courses, Score, Progress & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-4 sm:gap-6 md:gap-8 lg:gap-10 w-full lg:w-auto">
        {/* Courses Tag List */}
        <div className="flex flex-wrap gap-1.5 max-w-full sm:max-w-[280px]">
          <CoursesList allCourses={getUniqueCourses(s.courses, s.course_name)} />
        </div>

        {/* Score, Progress and Eye Icon */}
        <div className="flex items-center justify-between sm:justify-end gap-6 md:gap-8 shrink-0">
          {/* Score */}
          <div className="text-left sm:text-right shrink-0">
            <span className={`px-3 py-1.5 rounded-xl font-bold text-sm ${scoreBg}`}>
              {displayScore}%
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-32 md:w-40 shrink-0">
            <div className="flex justify-between items-center text-[14px] font-medium text-gray-500 mb-1.5">
              <span className="tracking-wide">Progress</span>
              <span className="font-bold text-gray-900">{displayProgress}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden w-full">
              <div
                className="h-full bg-[#4F46E5] rounded-full transition-all duration-500"
                style={{ width: `${displayProgress}%` }}
              />
            </div>
          </div>


        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {

  const [studentCount, setStudentCount] = useState<number>(0);
  const [courseCount, setCourseCount] = useState<number>(0);
  const [quizCount, setQuizCount] = useState<number>(0);
  const [students, setStudents] = useState<any[]>([]);
  const [trendData, setTrendData] = useState<any[]>([]);

  useEffect(() => {
    const fetchStudentCount = async () => {
      try {
        const token = localStorage.getItem("access_token");

        const res = await fetch(
          `${BASE_URL}/student/students/count`,
          {
            headers: {
              Authorization: token ? `Bearer ${token}` : "",
              Accept: "application/json",
            },
          }
        );

        if (res.ok) {
          const data = await res.json();
          setStudentCount(data.total_students);
        }
      } catch (error) {
        console.error("Failed to fetch student count", error);
      }
    };

    fetchStudentCount();
  }, []);

  const fetchQuizCount = async () => {
    try {
      const token = localStorage.getItem("access_token");

      const res = await fetch(
        `${BASE_URL}/subadmin/quizzes/count`,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
            Accept: "application/json",
          },
        }
      );

      if (res.ok) {
        const data = await res.json();

        // handle string or number response
        if (typeof data === "number") {
          setQuizCount(data);
        } else if (typeof data === "string") {
          setQuizCount(Number(data));
        } else {
          setQuizCount(data.total_quizzes || 0);
        }
      }
    } catch (error) {
      console.error("Failed to fetch quiz count", error);
    }
  };


  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem("access_token");

      const res = await fetch(
        `${BASE_URL}/student/students/list`, // 👈 your student list API
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
            Accept: "application/json",
          },
        }
      );

      if (res.ok) {
        const data = await res.json();
        setStudents(data); // assuming array
      }
    } catch (error) {
      console.error("Failed to fetch students", error);
    }
  };

  const fetchCourseCount = async () => {
    try {
      const token = localStorage.getItem("access_token");

      const res = await fetch(
        `${BASE_URL}/admin/courses/count`,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
            Accept: "application/json",
          },
        }
      );

      if (res.ok) {
        const data = await res.json();

        // 👇 handle both cases (string or object)
        if (typeof data === "number") {
          setCourseCount(data);
        } else {
          setCourseCount(data.total_courses || 0);
        }
      }
    } catch (error) {
      console.error("Failed to fetch course count", error);
    }
  };

  const fetchTrendData = async () => {
    try {
      const token = localStorage.getItem("access_token");

      const extractCount = (data: any): number => {
        if (typeof data === 'number') return data;
        if (typeof data === 'string' && !isNaN(Number(data))) return Number(data);
        if (Array.isArray(data)) return data.length > 0 ? extractCount(data[0]) : 0;
        if (data && typeof data === 'object') {
          const possibleKeys = ['total_students', 'totalStudents', 'student_count', 'studentCount', 'count', 'total', 'enrollments', 'enrollment_count', 'data'];
          for (const key of possibleKeys) {
            if (data[key] !== undefined && data[key] !== null) {
              const val = extractCount(data[key]);
              if (val > 0) return val;
            }
          }
          for (const key in data) {
            if (key !== 'month' && key !== 'year' && typeof data[key] === 'number') {
              if (data[key] > 0) return data[key];
            }
          }
        }
        return 0;
      };

      try {
        const resAll = await fetch(`${BASE_URL}/admin/enrollments/count`, {
          headers: { Authorization: token ? `Bearer ${token}` : "", Accept: "application/json" }
        });
        if (resAll.ok) {
          const dataAll = await resAll.json();
          const arr = Array.isArray(dataAll) ? dataAll : (Array.isArray(dataAll?.data) ? dataAll.data : null);
          if (arr && arr.length > 0) {
            const formatted = arr.map((item: any) => {
              let m = item.month || item.name || 'Unknown';
              if (typeof m === 'number') {
                const d = new Date(); d.setMonth(m - 1);
                m = d.toLocaleString('default', { month: 'short' });
              }
              const count = extractCount(item);
              return { month: m, students: count };
            });
            const maxStudents = Math.max(...formatted.map(r => r.students), 100);
            setTrendData(formatted.map(r => ({ ...r, score: Math.round((r.students / maxStudents) * 100) || 0 })));
            return;
          }
        }
      } catch (e) {
        console.warn("Array fetch failed, falling back to individual months", e);
      }

      // Calculate the last 6 months based on the current date
      const currentDate = new Date();
      const last6Months = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        last6Months.push({
          monthName: d.toLocaleString('default', { month: 'short' }),
          monthNum: d.getMonth() + 1,
          yearNum: d.getFullYear()
        });
      }

      const promises = last6Months.map(async (m) => {
        try {
          const res = await fetch(`${BASE_URL}/admin/enrollments/count?year=${m.yearNum}&month=${m.monthNum}`, {
            headers: {
              Authorization: token ? `Bearer ${token}` : "",
              Accept: "application/json",
            },
          });

          let count = 0;
          if (res.ok) {
            const data = await res.json();
            count = extractCount(data);
          }
          return { month: m.monthName, students: count };
        } catch (e) {
          console.error(`Error fetching data for month ${m.monthName}:`, e);
          return { month: m.monthName, students: 0 };
        }
      });

      const results = await Promise.all(promises);

      const maxStudents = Math.max(...results.map(r => r.students), 100);

      const formattedData = results.map(r => ({
        ...r,
        score: Math.round((r.students / maxStudents) * 100) || 0 // Used for bar width percentage
      }));

      setTrendData(formattedData);
    } catch (error) {
      console.error("Failed to fetch trend data", error);
    }
  };

  useEffect(() => {
    fetchCourseCount();
    fetchQuizCount();
    fetchStudents();
    fetchTrendData();
  }, []);


  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [studentCourseFilter, setStudentCourseFilter] = useState('All Courses');

  const allUniqueCourses = ['All Courses', ...Array.from(new Set(students.flatMap(s => getUniqueCourses(s.courses, s.course_name))))];

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name?.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
      s.email?.toLowerCase().includes(studentSearchTerm.toLowerCase());

    const sCourses = getUniqueCourses(s.courses, s.course_name);
    const matchesCourse = studentCourseFilter === 'All Courses' || sCourses.includes(studentCourseFilter);

    return matchesSearch && matchesCourse;
  });

  return (
    <div className="w-full space-y-6">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-gray-900">Dashboard</h1>
          <p className="text-md text-gray-600 mt-1">Overview of platform performance</p>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">

        {[
          {
            icon: <Users className="text-blue-600" />,
            bg: "bg-blue-100",
            trend: "↑ +12.5%",
            trendStyle: "bg-[#e0f8eb] text-[#059669]",
            value: studentCount ? studentCount.toLocaleString() : "0",
            label: "Total Students",
            stroke: "#2563eb",
            gradient: "from-blue-50"
          },
          {
            icon: <BookOpen className="text-purple-600" />,
            bg: "bg-purple-100",
            trend: "↑ +8.2%",
            trendStyle: "bg-[#e0f8eb] text-[#059669]",
            value: courseCount ? courseCount.toLocaleString() : "0",
            label: "Total Courses",
            stroke: "#7c3aed",
            gradient: "from-purple-50"
          },
          {
            icon: <HelpCircle className="text-emerald-600" />,
            bg: "bg-emerald-100",
            trend: "↑ +3",
            trendStyle: "bg-[#e0f8eb] text-[#059669]",
            value: quizCount ? quizCount.toLocaleString() : "0",
            label: "Total quizzes",
            stroke: "#059669",
            gradient: "from-emerald-50"
          }
        ].map((card, i) => (
          <div key={i} className="bg-white rounded-3xl p-5 sm:p-6 border shadow-sm hover:shadow-md transition-shadow">

            {/* TOP */}
            <div className="flex justify-between items-center mb-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${card.bg}`}>
                {card.icon}
              </div>
            </div>

            {/* VALUE */}
            <h2 className="text-2xl sm:text-3xl font-bold">{card.value}</h2>
            <p className="text-gray-500 text-sm">{card.label}</p>

            {/* GRAPH */}
            <div className="mt-4 h-12 relative overflow-hidden">

              {/* Soft Glow Shadow */}
              <div
                className="absolute bottom-0 left-0 right-0 h-12 rounded-b-3xl blur-xl opacity-60"
                style={{
                  background: `linear-gradient(to top, ${card.stroke}20, transparent)`
                }}
              />

              {/* Extra smooth fade layer */}
              <div
                className={`absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t ${card.gradient} to-transparent rounded-b-3xl`}
              />

              {/* Line Graph */}
              <svg viewBox="0 0 280 60" className="w-full h-full relative z-10">

                {/* AREA FILL (soft shadow like image) */}
                <path
                  d="M0 45 
       Q40 35 70 40 
       T140 35 
       T210 28 
       T280 24 
       L280 60 
       L0 60 Z"
                  fill={`${card.stroke}20`}
                />

                {/* WAVE LINE */}
                <path
                  d="M0 45 
       Q40 35 70 40 
       T140 35 
       T210 28 
       T280 24"
                  stroke={card.stroke}
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        ))}

      </div>

      {/* PERFORMANCE TREND */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border shadow-sm">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Student Enrollments Trend</h2>
            <p className="text-sm text-slate-500 mt-1">Monthly student enrollments (Last 6 Months)</p>
          </div>
         
        </div>

        <div className="space-y-4">
          {trendData.map((item: any, idx: number) => (
            <div key={idx} className="flex items-center gap-4">
              <div className="w-8 text-slate-500 text-sm font-medium">{item.month}</div>

              <div className="flex-1 flex items-center gap-3">
                <div className="flex-1 bg-slate-50/50 h-6 rounded-full overflow-hidden shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#8B5CF6] shadow-[0_4px_15px_rgba(139,92,246,0.3)] transition-all duration-1000"
                    style={{ width: `${item.score}%` }}
                  />
                </div>
                <div className="w-24 text-slate-700 font-semibold text-sm whitespace-nowrap">
                  {item.students} Students
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-6 mt-8 pt-6 border-t border-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-md bg-[#6366F1]"></div>
            <span className="text-sm text-slate-500 font-medium">Students</span>
          </div>
        </div>
      </div>

      {/* STUDENT RECORDS */}
      <div className="bg-white rounded-3xl pt-4 sm:pt-6 md:pt-8 pb-4 sm:pb-6 md:pb-8 border shadow-sm">

        <div className="px-4 sm:px-6 md:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">Student Records</h2>
              <p className="text-sm text-slate-500 mt-1">Recent student activity and performance</p>
            </div>
          </div>

          {/* FILTERS */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search students..."
                value={studentSearchTerm}
                onChange={(e) => setStudentSearchTerm(e.target.value)}
                className="pl-10 w-full h-10 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
            <div className="flex gap-4">
              <select
                value={studentCourseFilter}
                onChange={(e) => setStudentCourseFilter(e.target.value)}
                className="h-10 border border-slate-200 rounded-xl bg-white px-4 text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 appearance-none pr-10 relative cursor-pointer"
                style={{ backgroundImage: 'url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '10px' }}
              >
                {allUniqueCourses.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* LIST */}
        <div className="divide-y divide-slate-200 max-h-[400px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {filteredStudents.length > 0 ? (
            filteredStudents.map((s, i) => (
              <StudentRowItem key={i} s={s} />
            ))
          ) : (
            <p className="text-gray-500 py-4">No students found</p>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;