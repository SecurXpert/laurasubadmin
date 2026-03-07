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
import { AlertCircle, Award, Users, List, Clock, CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const API_BASE_URL = "http://192.168.0.143:10000";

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
  id: number;
  guest_id: number;
  check_in_time: string | null;
  check_out_time: string | null;
  name: string;
  duration_hours: number;
}

export default function Guest() {
  // ── Active tab state ──
  const [activeTab, setActiveTab] = useState<"attendance" | "results" | "quizzes">("attendance");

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
    fetchAttendance();
    fetchResults();
    fetchQuizzes();
  }, []);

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

  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-8">
      {/* Top Navigation Buttons */}
      <div className="max-w-5xl mx-auto flex flex-wrap gap-4 justify-center md:justify-start">
        <Button
          variant={activeTab === "attendance" ? "default" : "outline"}
          className={activeTab === "attendance" ? "bg-emerald-600 hover:bg-emerald-700" : ""}
          onClick={() => setActiveTab("attendance")}
        >
          <CalendarCheck className="mr-2 h-5 w-5" />
          View Attendance
        </Button>

        <Button
          variant={activeTab === "results" ? "default" : "outline"}
          className={activeTab === "results" ? "bg-blue-600 hover:bg-blue-700" : ""}
          onClick={() => setActiveTab("results")}
        >
          <Users className="mr-2 h-5 w-5" />
          Guest Results
        </Button>

        <Button
          variant={activeTab === "quizzes" ? "default" : "outline"}
          className={activeTab === "quizzes" ? "bg-indigo-600 hover:bg-indigo-700" : ""}
          onClick={() => setActiveTab("quizzes")}
        >
          <List className="mr-2 h-5 w-5" />
          Quiz Listing
        </Button>
      </div>

      {/* Main Content - only one section visible at a time */}
      <Card className="max-w-5xl mx-auto shadow-lg">
        {/* ── ATTENDANCE SECTION ── */}
        {activeTab === "attendance" && (
          <>
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <CalendarCheck className="h-7 w-7 text-emerald-600" />
                Guest Attendance Records
              </CardTitle>
              <CardDescription>
                Check-in / check-out times and stay duration
              </CardDescription>
            </CardHeader>
            <CardContent>
              {attendanceLoading ? (
                renderSkeleton()
              ) : attendanceError ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                  <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-3" />
                  <p className="text-red-700 font-medium">{attendanceError}</p>
                </div>
              ) : attendance.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  No attendance records found.
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Guest</TableHead>
                        <TableHead>Check-in Time</TableHead>
                        <TableHead>Check-out Time</TableHead>
                        <TableHead className="text-center">Duration (hours)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {attendance.map((record) => (
                        <TableRow key={record.id} className="hover:bg-gray-50">
                          <TableCell className="font-medium">{record.name}</TableCell>
                          <TableCell>{formatDateTime(record.check_in_time)}</TableCell>
                          <TableCell>{formatDateTime(record.check_out_time)}</TableCell>
                          <TableCell className="text-center font-medium">
                            {record.duration_hours.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </>
        )}

        {/* ── QUIZ LISTING SECTION ── */}
        {activeTab === "quizzes" && (
          <>
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <List className="h-7 w-7 text-indigo-600" />
                Available Quizzes
              </CardTitle>
              <CardDescription>
                List of all quizzes created in the platform
              </CardDescription>
            </CardHeader>
            <CardContent>
              {quizzesLoading ? (
                renderSkeleton()
              ) : quizzesError ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                  <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-3" />
                  <p className="text-red-700 font-medium">{quizzesError}</p>
                </div>
              ) : quizzes.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  No quizzes found in the system.
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Quiz Title</TableHead>
                        <TableHead className="text-center">Questions</TableHead>
                        <TableHead>Created At</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {quizzes.map((quiz, index) => (
                        <TableRow key={index} className="hover:bg-gray-50">
                          <TableCell className="font-medium capitalize">
                            {quiz.quiz_title}
                          </TableCell>
                          <TableCell className="text-center">
                            {quiz.no_of_questions}
                          </TableCell>
                          <TableCell>
                            {new Date(quiz.created_at).toLocaleString("en-IN", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </>
        )}

        {/* ── GUEST RESULTS SECTION ── */}
        {activeTab === "results" && (
          <>
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Users className="h-7 w-7 text-blue-600" />
                Guest Quiz Results
              </CardTitle>
              <CardDescription>
                View performance of all guests who attempted quizzes
              </CardDescription>
            </CardHeader>
            <CardContent>
              {resultsLoading ? (
                renderSkeleton()
              ) : resultsError ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                  <AlertCircle className="h-10 w-10 text-red-500 mx-auto mb-3" />
                  <p className="text-red-700 font-medium">{resultsError}</p>
                </div>
              ) : results.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  No quiz results found yet.
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Guest</TableHead>
                        <TableHead>Quiz</TableHead>
                        <TableHead className="text-center">Score</TableHead>
                        <TableHead className="text-center">Questions</TableHead>
                        <TableHead className="text-center">Time</TableHead>
                        <TableHead className="text-center">Badge</TableHead>
                        <TableHead>Submitted</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {results.map((result) => (
                        <TableRow key={result.id} className="hover:bg-gray-50">
                          <TableCell className="font-medium">{result.name}</TableCell>
                          <TableCell className="capitalize">{result.title}</TableCell>
                          <TableCell className="text-center">
                            <span className={`font-bold ${getScoreColor(result.score, result.total_questions)}`}>
                              {result.score} / {result.total_questions}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">{result.total_questions}</TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center gap-1">
                              <Clock size={14} />
                              {result.time_taken === 0 ? "—" : `${result.time_taken}s`}
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant={getBadgeVariant(result.badge) as any}>
                              {result.badge}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {new Date(result.submitted_at).toLocaleString("en-IN", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
}
