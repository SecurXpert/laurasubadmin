import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Login from "./pages/Login";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Questions from "./pages/Questions";

import Quizzes from "./pages/Quizzes";
import GuestQuiz from "./pages/GuestQuiz";
import GuestExams from "./pages/GuestExams";
import ViewGuestExam from "./pages/ViewGuestExam";
import GuestCompilerQuestions from "./pages/GuestCompilerQuestions";
import GuestCompilerQuestion from "./pages/GuestCompilerQuestion";
import ViewGuestCompilerQuestion from "./pages/ViewGuestCompilerQuestion";
import Exams from "./pages/Exams";
import ViewExam from "./pages/ViewExam";
import CompilerQuestions from "./pages/CompilerQuestions";
import CompilerQuestion from "./pages/CompilerQuestion";
import ViewCompilerQuestion from "./pages/ViewCompilerQuestion";
import InstructorQuizzes from "./pages/InstructorQuizzes";
import Results from "./pages/Results";


import Guest from "./pages/Guest";
import GuestQuestions from "./pages/GuestQuestions";
import NotFound from "./pages/NotFound";
import QuestionBank from "./pages/Questions";
import Profile1 from "./pages/profile1";
import RegisteredUsers from "./pages/RegisteredUsers";
import StudentList from "./pages/StudentList";
import StudentForm from "./pages/StudentForm";
import StudentEdit from "./pages/StudentEdit";
import Categories from "./pages/Categories";
import CategoryForm from "./pages/CategoryForm";
import Courses from "./pages/Courses";
import CourseForm from "./pages/CourseForm";
import Certificates from "./pages/Certificates";
import ResumesList from "./pages/ResumesList";
import LiveClasses from "./pages/LiveClasses";
import RecordedVideos from "./pages/RecordedVideos";
import ViewStreak from "./pages/ViewStreak";
import StudentResult from "./pages/StudentResult";
import InstructorPage from "./pages/InstructorPage";
import InstructorForm from "./pages/InstructorForm";
import Attendance from "./pages/Attendance";
import AttendanceForm from "./pages/AttendanceForm";
import AttendanceDetails from "./pages/AttendanceDetails";
import AssignCourse from "./pages/AssignCourse";
import AssignInstructor from "./pages/AssignInstructor";
import AssignCourseToStudent from "./pages/AssignCourseToStudent";
import AssignCourseToStudentForm from "./pages/AssignCourseToStudentForm";
import EnrollmentAdminView from "./pages/EnrollmentAdminView";
import ReviewsCardUI from "./pages/ReviewsCardUI";
import Reviews from "./pages/Reviews";
import AllUsers from "./pages/AllUsers";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="dashboard/students" element={<StudentList />} />
              <Route path="dashboard/students/add" element={<StudentForm />} />
              <Route path="dashboard/students/edit/:id" element={<StudentEdit />} />
              <Route path="dashboard/students/view-streak/:id" element={<ViewStreak />} />
              <Route path="dashboard/student-results" element={<StudentResult />} />
              <Route path="dashboard/categories" element={<Categories />} />
              <Route path="dashboard/categories/add" element={<CategoryForm />} />
              <Route path="dashboard/categories/edit/:id" element={<CategoryForm />} />
              <Route path="dashboard/courses" element={<Courses />} />
              <Route path="dashboard/courses/add" element={<CourseForm />} />
              <Route path="dashboard/courses/edit/:id" element={<CourseForm />} />
              <Route path="dashboard/certificates" element={<Certificates />} />
              <Route path="dashboard/resumes" element={<ResumesList />} />
              <Route path="dashboard/live-classes" element={<LiveClasses />} />
              <Route path="dashboard/recorded-videos" element={<RecordedVideos />} />
              <Route path="dashboard/instructors" element={<InstructorPage />} />
              <Route path="dashboard/instructors/add" element={<InstructorForm />} />
              <Route path="dashboard/instructors/edit/:id" element={<InstructorForm />} />
              <Route path="dashboard/attendance" element={<Attendance />} />
              <Route path="dashboard/attendance/add" element={<AttendanceForm />} />
              <Route path="dashboard/attendance/edit/:id" element={<AttendanceForm />} />
              <Route path="dashboard/attendance/details/:studentId" element={<AttendanceDetails />} />
              <Route path="dashboard/assign-course" element={<AssignCourse />} />
              <Route path="dashboard/assign-instructor" element={<AssignInstructor />} />
              <Route path="dashboard/assign-course-student" element={<AssignCourseToStudent />} />
              <Route path="dashboard/assign-course-student/add" element={<AssignCourseToStudentForm />} />
              <Route path="dashboard/enrollments" element={<EnrollmentAdminView />} />
              <Route path="dashboard/reviews" element={<ReviewsCardUI />} />
              <Route path="dashboard/student-reviews" element={<Reviews />} />
              <Route path="dashboard/users" element={<AllUsers />} />
              <Route path="Questions" element={<Questions />} />

              <Route path="quizzes" element={<Quizzes />} />
              <Route path="GuestQuiz" element={<GuestQuiz />} />
              <Route path="dashboard/guest-exams" element={<GuestExams />} />
              <Route path="dashboard/guest-exams/view/:id" element={<ViewGuestExam />} />
              <Route path="dashboard/guest-compiler-questions" element={<GuestCompilerQuestions />} />
              <Route path="dashboard/guest-compiler-questions/add" element={<GuestCompilerQuestion />} />
              <Route path="dashboard/guest-compiler-questions/edit/:id" element={<GuestCompilerQuestion />} />
              <Route path="dashboard/guest-compiler-questions/view/:id" element={<ViewGuestCompilerQuestion />} />
              
              <Route path="dashboard/exams" element={<Exams />} />
              <Route path="dashboard/exams/view/:id" element={<ViewExam />} />
              <Route path="dashboard/compiler-questions" element={<CompilerQuestions />} />
              <Route path="dashboard/compiler-questions/add" element={<CompilerQuestion />} />
              <Route path="dashboard/compiler-questions/edit/:id" element={<CompilerQuestion />} />
              <Route path="dashboard/compiler-questions/view/:id" element={<ViewCompilerQuestion />} />
              <Route path="dashboard/instructor-quizzes" element={<InstructorQuizzes />} />
              <Route path="/" element={<Quizzes />} />
              <Route path="/question-bank" element={<QuestionBank />} />
              <Route path="profile1" element={<Profile1 />} />


              <Route path="Guest" element={<Guest />} />
              <Route path="GuestQuestions" element={<GuestQuestions />} />
              <Route path="RegisteredUsers" element={<RegisteredUsers />} />
              <Route path="Results" element={<Results />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
