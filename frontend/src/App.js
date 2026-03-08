import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SubmitFeedback from './pages/SubmitFeedback';
import MyFeedback from './pages/MyFeedback';
import Community from './pages/Community';
import Analytics from './pages/Analytics';
import AdminDashboard from './pages/AdminDashboard';
import VerifyDepartment from './pages/VerifyDepartment';
import AuthCallback from './pages/AuthCallback';
import Profile from './pages/Profile';
import './styles/design-system.css';
import './styles/buttons.css';
import './App.css';

function AppContent() {
  const { user } = useAuth();
  const location = useLocation();
  
  // Show sidebar only when user is logged in and not on auth pages
  const showSidebar = user && !['/login', '/register', '/'].includes(location.pathname);
  
  // Show navbar only when user is NOT logged in or on public pages
  const showNavbar = !user || ['/login', '/register', '/'].includes(location.pathname);

  return (
    <ErrorBoundary>
      <div className={`App ${!showNavbar ? 'no-navbar' : ''}`}>
        {showNavbar && <Navbar />}
        {showSidebar && <Sidebar />}
        <main 
          id="main-content" 
          className={`main-content ${showSidebar ? 'with-sidebar' : ''} ${!showNavbar ? 'no-navbar' : ''}`}
          role="main"
        >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          
          <Route path="/dashboard" element={
            <PrivateRoute><Dashboard /></PrivateRoute>
          } />
          
          <Route path="/verify-department" element={
            <PrivateRoute><VerifyDepartment /></PrivateRoute>
          } />
          
          <Route path="/submit-feedback" element={
            <PrivateRoute requireDepartment><SubmitFeedback /></PrivateRoute>
          } />
          
          <Route path="/my-feedback" element={
            <PrivateRoute requireDepartment><MyFeedback /></PrivateRoute>
          } />
          
          <Route path="/profile" element={
            <PrivateRoute><Profile /></PrivateRoute>
          } />
          
          <Route path="/community" element={
            <PrivateRoute requireDepartment><Community /></PrivateRoute>
          } />
          
          <Route path="/analytics" element={
            <PrivateRoute requireDepartment><Analytics /></PrivateRoute>
          } />
          
          <Route path="/admin" element={
            <PrivateRoute requireAdmin><AdminDashboard /></PrivateRoute>
          } />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
        </main>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </div>
    </ErrorBoundary>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
