import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Award, Users, List, Clock, CalendarCheck, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Target } from "lucide-react";
import { Trophy } from "lucide-react";

const API_BASE_URL = "https://lauratek.in:8000";

// ── Interface for quiz results ──
interface QuizResult {
  id: number;
  guest_id: number;
  title: string;
  total_questions: number;
  score: number;
  time_taken: number;
  submitted_at: string;
  badge: string;
  name: string;
}

// ── Interface for quiz listing ──
interface QuizItem {
  quiz_title: string;
  no_of_questions: number;
  created_at: string;
}

// ── Interface for attendance records ──
interface AttendanceRecord {
  id?: number;
  guest_id: number;
  date: string;
  status: string;
  check_in_time: string | null;
  check_out_time: string | null;
  name: string;
  duration_hours: number;
}

export default function Guest() {
  // ── Active tab state ──
  const [activeTab, setActiveTab] = useState<"attendance" | "results" | "quizzes">("attendance");

  // ── Date Filters for Attendance ──
  const today = new Date().toISOString().split("T")[0];
  const [fromDate, setFromDate] = useState<string>(today);
  const [toDate, setToDate] = useState<string>(today);

  // ── Attendance states ──
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [attendanceLoading, setAttendanceLoading] = useState(true);
  const [attendanceError, setAttendanceError] = useState<string | null>(null);

  // ── Quiz Results states ──
  const [results, setResults] = useState<QuizResult[]>([]);
  const [resultsLoading, setResultsLoading] = useState(true);
  const [resultsError, setResultsError] = useState<string | null>(null);

  // ── Quiz Listing states ──
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [quizzesLoading, setQuizzesLoading] = useState(true);
  const [quizzesError, setQuizzesError] = useState<string | null>(null);

  // ── Pagination & Search states ──
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [searchTerm, setSearchTerm] = useState("");

  // Reset page on tab or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm]);

  const token = localStorage.getItem("access_token") || localStorage.getItem("token");

  // ── Fetch Attendance Records ──
  const fetchAttendance = async () => {
    if (!token) {
      setAttendanceError("No authentication token found. Please log in again.");
      setAttendanceLoading(false);
      return;
    }

    setAttendanceLoading(true);
    setAttendanceError(null);

    try {
      const response = await axios.get<AttendanceRecord[]>(
        `${API_BASE_URL}/guest/attendance/sub_admin/view-attendance`,
        {
          params: {
            from_date: fromDate,
            to_date: toDate
          },
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setAttendance(response.data);
    } catch (err: any) {
      console.error(err);
      setAttendanceError(
        err.response?.data?.detail ||
        err.message ||
        "Failed to load attendance records"
      );
    } finally {
      setAttendanceLoading(false);
    }
  };

  // ── Fetch Guest Quiz Results ──
  const fetchResults = async () => {
    if (!token) {
      setResultsError("No authentication token found. Please log in again.");
      setResultsLoading(false);
      return;
    }

    setResultsLoading(true);
    setResultsError(null);

    try {
      const response = await axios.get<QuizResult[]>(
        `${API_BASE_URL}/guest/sub_admin-view-quiz/results`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setResults(response.data);
    } catch (err: any) {
      console.error(err);
      setResultsError(
        err.response?.data?.detail ||
        err.message ||
        "Failed to load quiz results"
      );
    } finally {
      setResultsLoading(false);
    }
  };

  // ── Fetch Available Quizzes ──
  const fetchQuizzes = async () => {
    if (!token) {
      setQuizzesError("No authentication token found. Please log in again.");
      setQuizzesLoading(false);
      return;
    }

    setQuizzesLoading(true);
    setQuizzesError(null);

    try {
      const response = await axios.get<QuizItem[]>(
        `${API_BASE_URL}/guest/sub_admin-view/quiz_listing`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setQuizzes(response.data);
    } catch (err: any) {
      console.error(err);
      setQuizzesError(
        err.response?.data?.detail ||
        err.message ||
        "Failed to load quiz listing"
      );
    } finally {
      setQuizzesLoading(false);
    }
  };

  // Auto-fetch ALL data on mount (so switching tabs is instant)
  useEffect(() => {
    fetchResults();
    fetchQuizzes();
  }, []);

  // Auto-fetch attendance when dates change
  useEffect(() => {
    if (fromDate && toDate) {
      fetchAttendance();
    }
  }, [fromDate, toDate]);

  const getBadgeVariant = (badge: string) => {
    switch (badge.toLowerCase()) {
      case "no badge":
        return "secondary";
      case "beginner":
      case "bronze":
        return "default";
      case "intermediate":
      case "silver":
        return "outline";
      case "expert":
      case "gold":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getScoreColor = (score: number, total: number) => {
    const percentage = (score / total) * 100;
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 50) return "text-amber-600";
    return "text-red-600";
  };

  const renderSkeleton = () => (
    <div className="space-y-4 mt-6">
      {[...Array(4)].map((_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-lg" />
      ))}
    </div>
  );

  const formatDateTime = (isoString: string | null) => {
    if (!isoString) return "—";
    return new Date(isoString).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const filteredAttendance = attendance.filter((r) =>
    r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.date?.includes(searchTerm)
  );

  const filteredResults = results.filter((r) =>
    r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.badge?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredQuizzes = quizzes.filter((q) =>
    q.quiz_title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full space-y-6">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-gray-900">Guest Management</h1>
          <p className="text-md text-gray-600 mt-1">Manage guest attendance, quizzes, and results</p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search current tab..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#7c3aed] text-sm"
          />
        </div>
      </div>

      {/* 🔹 Tabs */}
      <div className="w-full mb-6">
        <div className="flex items-center gap-8 text-sm border-b border-gray-200 px-4 md:px-6 pt-4">

          {[
            { key: "attendance", label: "Attendance", icon: CalendarCheck },
            { key: "results", label: "Results", icon: Trophy },
            { key: "quizzes", label: "Quiz Listing", icon: Target },
          ].map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`relative flex items-center gap-2 pb-3 transition ${activeTab === tab.key
                  ? "text-[#7c3aed] font-semibold"
                  : "text-gray-500 hover:text-gray-700"
                  }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}

                {activeTab === tab.key && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#7c3aed] rounded-full"></span>
                )}
              </button>
            );
          })}

        </div>
      </div>

      {/* 🔹 CONTENT */}
      <div className="w-full">

        {/* ================= Attendance ================= */}
        {activeTab === "attendance" && (
          <div className="mt-4">
            
            {/* Date Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6 items-end bg-white p-4 rounded-[14px] border border-gray-100 shadow-sm">
              <div className="flex flex-col gap-1.5 w-full sm:w-auto">
                <label className="text-sm font-semibold text-gray-700">From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  max={today}
                  onChange={(e) => {
                    if (e.target.value <= today) setFromDate(e.target.value);
                  }}
                  className="px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] text-sm text-gray-700 w-full sm:w-[160px]"
                />
              </div>
              <div className="flex flex-col gap-1.5 w-full sm:w-auto">
                <label className="text-sm font-semibold text-gray-700">To Date</label>
                <input
                  type="date"
                  value={toDate}
                  max={today}
                  onChange={(e) => {
                    if (e.target.value <= today) setToDate(e.target.value);
                  }}
                  className="px-3 py-2 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#7c3aed] focus:border-[#7c3aed] text-sm text-gray-700 w-full sm:w-[160px]"
                />
              </div>
            </div>

            {attendanceError && (
              <div className="mb-4 p-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl font-medium">
                {attendanceError}
              </div>
            )}

            <div className="overflow-x-auto rounded-[14px] border shadow-md">

              <table className="w-full bg-white">

                <thead className="bg-gradient-to-r from-[#7616AC] to-[#1907AD]">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm text-white">Date</th>
                    <th className="px-4 py-3 text-left text-sm text-white">Guest</th>
                    <th className="px-4 py-3 text-left text-sm text-white">Check-in</th>
                    <th className="px-4 py-3 text-left text-sm text-white">Check-out</th>
                    <th className="px-4 py-3 text-left text-sm text-white">Status</th>
                    <th className="px-4 py-3 text-left text-sm text-white">Duration</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAttendance.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((record, index) => {
                    const initials = record.name
                      ?.split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase();

                    return (
                      <tr key={record.id ?? index} className="border-b hover:bg-gray-50 transition">

                        <td className="px-4 py-4 font-medium text-gray-700">
                          {record.date}
                        </td>

                        <td className="px-4 py-4 flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow">
                            <div
                              className="h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                              style={{
                                background: "linear-gradient(135deg, #615FFF 0%, #AD46FF 100%)",
                              }}
                            >
                              {initials}
                            </div>
                          </div>
                          {record.name}
                        </td>

                        <td className="px-4 py-4">
                          {formatDateTime(record.check_in_time)}
                        </td>

                        <td className="px-4 py-4">
                          {record.check_out_time ? formatDateTime(record.check_out_time) : "—"}
                        </td>

                        <td className="px-4 py-4">
                          <Badge
                            className={
                              record.status?.toLowerCase() === "absent"
                                ? "bg-red-100 text-red-700 hover:bg-red-100"
                                : "bg-green-100 text-green-700 hover:bg-green-100"
                            }
                          >
                            {record.status?.toUpperCase() || "UNKNOWN"}
                          </Badge>
                        </td>

                        <td className="px-4 py-4 font-medium text-gray-700">
                          {record.duration_hours?.toFixed(2)} hrs
                        </td>

                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>

            {/* Pagination Controls */}
            {filteredAttendance.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-start py-4 gap-6 mt-4">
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
                    <span className="text-[14px] font-medium text-gray-500">/ {Math.ceil(filteredAttendance.length / itemsPerPage) || 1}</span>
                  </div>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredAttendance.length / itemsPerPage)))}
                    disabled={currentPage === Math.ceil(filteredAttendance.length / itemsPerPage) || filteredAttendance.length === 0}
                    className="px-4 py-2 border border-gray-200 rounded-xl text-[14px] font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
                <div className="text-[14px] text-gray-500 font-medium hidden sm:block">
                  Showing <span className="font-bold text-gray-900">{Math.min((currentPage - 1) * itemsPerPage + 1, filteredAttendance.length)}</span> to <span className="font-bold text-gray-900">{Math.min(currentPage * itemsPerPage, filteredAttendance.length)}</span> of <span className="font-bold text-gray-900">{filteredAttendance.length}</span> records
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= Results ================= */}
        {activeTab === "results" && (
          <div className="mt-4">
            <div className="overflow-x-auto rounded-[14px] border shadow-md">

              <table className="w-full bg-white">

                <thead className="bg-gradient-to-r from-[#7616AC] to-[#1907AD]">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm text-white">Guest</th>
                    <th className="px-4 py-3 text-left text-sm text-white">Quiz</th>
                    <th className="px-4 py-3 text-left text-sm text-white">Score</th>
                    <th className="px-4 py-3 text-left text-sm text-white">Questions</th>
                    <th className="px-4 py-3 text-left text-sm text-white">Time</th>
                    <th className="px-4 py-3 text-left text-sm text-white">Badge</th>
                    <th className="px-4 py-3 text-left text-sm text-white">Submitted</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredResults.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((result, index) => (
                    <tr key={result.id ?? index} className="border-b hover:bg-gray-50 transition">

                      <td className="px-4 py-4">{result.name}</td>

                      <td className="px-4 py-4">{result.title}</td>

                      <td className="px-4 py-4 font-semibold text-purple-700">{result.score}</td>

                      <td className="px-4 py-4">{result.total_questions}</td>

                      <td className="px-4 py-4">{result.time_taken}s</td>

                      <td className="px-4 py-4">
                        <Badge variant={getBadgeVariant(result.badge)} className="capitalize">
                          {result.badge}
                        </Badge>
                      </td>

                      <td className="px-4 py-4 text-gray-500 text-xs">
                        {new Date(result.submitted_at).toLocaleString()}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

            {/* Pagination Controls */}
            {filteredResults.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-start py-4 gap-6 mt-4">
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
                    <span className="text-[14px] font-medium text-gray-500">/ {Math.ceil(filteredResults.length / itemsPerPage) || 1}</span>
                  </div>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredResults.length / itemsPerPage)))}
                    disabled={currentPage === Math.ceil(filteredResults.length / itemsPerPage) || filteredResults.length === 0}
                    className="px-4 py-2 border border-gray-200 rounded-xl text-[14px] font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
                <div className="text-[14px] text-gray-500 font-medium hidden sm:block">
                  Showing <span className="font-bold text-gray-900">{Math.min((currentPage - 1) * itemsPerPage + 1, filteredResults.length)}</span> to <span className="font-bold text-gray-900">{Math.min(currentPage * itemsPerPage, filteredResults.length)}</span> of <span className="font-bold text-gray-900">{filteredResults.length}</span> results
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= Quizzes ================= */}
        {activeTab === "quizzes" && (
          <div className="mt-4">
            <div className="overflow-x-auto rounded-[14px] border shadow-md">

              <table className="w-full bg-white">

                <thead className="bg-gradient-to-r from-[#7616AC] to-[#1907AD]">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm text-white">Title</th>
                    <th className="px-4 py-3 text-left text-sm text-white">Questions</th>
                    <th className="px-4 py-3 text-left text-sm text-white">Created</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredQuizzes.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((quiz, index) => (
                    <tr key={quiz.id ?? index} className="border-b hover:bg-gray-50 transition">

                      <td className="px-4 py-4">{quiz.quiz_title}</td>

                      <td className="px-4 py-4">{quiz.no_of_questions}</td>

                      <td className="px-4 py-4">
                        {new Date(quiz.created_at).toLocaleString()}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

            {/* Pagination Controls */}
            {filteredQuizzes.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-start py-4 gap-6 mt-4">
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
                    <span className="text-[14px] font-medium text-gray-500">/ {Math.ceil(filteredQuizzes.length / itemsPerPage) || 1}</span>
                  </div>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredQuizzes.length / itemsPerPage)))}
                    disabled={currentPage === Math.ceil(filteredQuizzes.length / itemsPerPage) || filteredQuizzes.length === 0}
                    className="px-4 py-2 border border-gray-200 rounded-xl text-[14px] font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
                <div className="text-[14px] text-gray-500 font-medium hidden sm:block">
                  Showing <span className="font-bold text-gray-900">{Math.min((currentPage - 1) * itemsPerPage + 1, filteredQuizzes.length)}</span> to <span className="font-bold text-gray-900">{Math.min(currentPage * itemsPerPage, filteredQuizzes.length)}</span> of <span className="font-bold text-gray-900">{filteredQuizzes.length}</span> quizzes
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}