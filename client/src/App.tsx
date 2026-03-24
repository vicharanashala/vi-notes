// App.tsx - sets up our page routes

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Register from './pages/Register'
import Login from './pages/Login'
import Editor from './pages/Editor'

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* default route goes to register */}
                <Route path="/" element={<Navigate to="/register" />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />
                <Route path="/editor" element={<Editor />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App