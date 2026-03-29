import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Editor from './components/Editor'

function App() {
  // check if user is logged in by looking for token in localStorage
  const isLoggedIn = !!localStorage.getItem('token')

  return (
    <BrowserRouter>
      <Routes>
        {/* if logged in, go to editor, else go to login */}
        <Route path="/" element={isLoggedIn ? <Navigate to="/editor" /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/editor" element={<Editor />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App