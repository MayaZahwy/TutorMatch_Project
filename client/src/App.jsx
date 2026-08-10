import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import TutorSearchPage from './pages/TutorSearchPage.jsx';
import TutorDetailPage from './pages/TutorDetailPage.jsx';
import BookLessonPage from './pages/BookLessonPage.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import StudentBookingsPage from './pages/StudentBookingsPage.jsx';
import SubmitReviewPage from './pages/SubmitReviewPage.jsx';
import TutorDashboard from './pages/TutorDashboard.jsx';
import TutorProfileEditPage from './pages/TutorProfileEditPage.jsx';
import TutorAvailabilityPage from './pages/TutorAvailabilityPage.jsx';
import TutorBookingsPage from './pages/TutorBookingsPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/tutors" element={<TutorSearchPage />} />
        <Route path="/tutors/:id" element={<TutorDetailPage />} />
        <Route
          path="/tutors/:id/book"
          element={
            <ProtectedRoute roles={['student']}>
              <BookLessonPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student"
          element={
            <ProtectedRoute roles={['student']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/bookings"
          element={
            <ProtectedRoute roles={['student']}>
              <StudentBookingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/bookings/:id/review"
          element={
            <ProtectedRoute roles={['student']}>
              <SubmitReviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tutor"
          element={
            <ProtectedRoute roles={['tutor']}>
              <TutorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tutor/profile"
          element={
            <ProtectedRoute roles={['tutor']}>
              <TutorProfileEditPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tutor/availability"
          element={
            <ProtectedRoute roles={['tutor']}>
              <TutorAvailabilityPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tutor/bookings"
          element={
            <ProtectedRoute roles={['tutor']}>
              <TutorBookingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </AuthProvider>
  );
}
