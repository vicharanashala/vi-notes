import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import Editor from './components/Editor';
import SessionList from './components/SessionList';
import Profile from './components/Profile';
import './App.css';

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { token, loading } = useAuth();
  const location = useLocation();
  
  if (loading) return <div className="loading-screen">Loading...</div>;
  
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} />;
  }
  
  return children;
};

const AppRoutes = () => {
  const { token } = useAuth();
  
  return (
    <Routes>
      <Route path="/login" element={!token ? <Login /> : <Navigate to="/editor" />} />
      <Route path="/register" element={!token ? <Register /> : <Navigate to="/editor" />} />
      <Route 
        path="/editor" 
        element={
          <PrivateRoute>
            <Editor />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/sessions" 
        element={
          <PrivateRoute>
            <SessionList />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/profile" 
        element={
          <PrivateRoute>
            <Profile />
          </PrivateRoute>
        } 
      />
      <Route path="*" element={<Navigate to="/editor" />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
