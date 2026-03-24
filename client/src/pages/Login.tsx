// Login.tsx - simple login form

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'

function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleLogin = async () => {
        if (!email || !password) {
            setError('Please fill in all fields')
            return
        }

        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', {
                email,
                password
            })

            // save the token in localStorage so user stays logged in
            localStorage.setItem('token', res.data.token)

            // go to the editor page
            navigate('/editor')

        } catch (err: any) {
            setError(err.response?.data?.message || 'Something went wrong')
        }
    }

    return (
        <div className="form-container">
            <h2>Welcome Back</h2>

            <div className="form-group">
                <label>Email</label>
                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </div>

            <div className="form-group">
                <label>Password</label>
                <input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
            </div>

            {error && <p className="error-msg">{error}</p>}

            <button className="btn" onClick={handleLogin}>
                Login
            </button>

            <p className="link-text">
                Don't have an account? <Link to="/register">Register</Link>
            </p>
        </div>
    )
}

export default Login